import json

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.config import settings
from app.registration_otp import _otp_key, create_and_send_otp, verify_otp
from app.redis_store import redis_get
from app.setup_tokens import consume_setup_token, resolve_setup_token
from app.schemas import LoginRequest, RegisterRequest, SetPasswordRequest, TokenResponse
from app.security import create_access_token, hash_password, verify_password
from app.tasks import send_email

router = APIRouter(prefix="/auth", tags=["auth"])

LOGIN_OTP_PURPOSE = "login"


class SendLoginOtpRequest(BaseModel):
    email: EmailStr


class SendLoginOtpResponse(BaseModel):
    ok: bool = True
    message: str = "Code sent"
    dev_code: str | None = None


class VerifyLoginOtpRequest(BaseModel):
    email: EmailStr
    code: str = Field(..., min_length=4, max_length=12)


def _login_otp_html(code: str) -> str:
    return f"""<!DOCTYPE html>
<html><body style="margin:0;padding:24px;font-family:system-ui,sans-serif;background:#0f0a18;color:#e8e4f0;">
  <table width="100%" style="max-width:480px;margin:0 auto;background:linear-gradient(145deg,#1e1040,#130a28);border-radius:16px;padding:28px;border:1px solid rgba(168,85,247,0.25);">
    <tr><td>
      <div style="font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#c4b5fd;">BengaluruTech</div>
      <h1 style="font-size:20px;margin:12px 0 8px;color:#fff;">Your sign-in code</h1>
      <p style="font-size:14px;line-height:1.5;color:rgba(255,255,255,0.72);">Enter this code on the login page to access your account:</p>
      <div style="margin:24px 0;padding:16px 24px;background:rgba(168,85,247,0.15);border-radius:12px;text-align:center;font-size:28px;font-weight:700;letter-spacing:0.35em;color:#e9d5ff;">
        {code}
      </div>
      <p style="font-size:12px;color:rgba(255,255,255,0.45);">Expires in 10 minutes. If you didn&apos;t request this, ignore this email.</p>
    </td></tr>
  </table>
</body></html>"""


def _user_response(user: User) -> dict:
    data = dict(user.payload)
    data["id"] = user.id
    data["slug"] = user.slug
    data["role"] = user.role
    data["name"] = data.get("name") or user.name
    return data


async def _send_login_otp_mail(to_email: str, code: str) -> None:
    await send_email(
        to_email=to_email,
        subject="Your BengaluruTech sign-in code",
        text_body=f"Your sign-in code is {code}. It expires in 10 minutes.",
        html_body=_login_otp_html(code),
    )


@router.post("/register", response_model=TokenResponse)
async def register(payload: RegisterRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    exists = (await db.execute(select(User).where(User.email == payload.email))).scalar_one_or_none()
    if exists:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")

    slug = payload.name.lower().strip().replace(" ", "-")
    user = User(
        slug=slug,
        email=payload.email,
        name=payload.name,
        role=payload.role,
        password_hash=hash_password(payload.password),
        payload={
            "id": "",
            "slug": slug,
            "name": payload.name,
            "role": payload.role,
            "title": "New Member",
            "avatarUrl": f"https://i.pravatar.cc/150?u={slug}",
            "coverGradient": "var(--gradient-cover)",
            "bio": "",
            "location": "Bengaluru",
            "reputation": 0,
            "verified": False,
            "openTo": [],
            "skills": [],
            "links": {},
            "stats": {"followers": 0, "following": 0, "posts": 0},
        },
    )
    db.add(user)
    await db.flush()
    user.payload["id"] = user.id
    token = create_access_token(user.id, user.role)
    await db.commit()
    return TokenResponse(access_token=token, user=_user_response(user))


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    user = (await db.execute(select(User).where(User.email == payload.email))).scalar_one_or_none()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if user.status != "approved":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not active yet. Check your email for an approval link.",
        )
    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=_user_response(user))


@router.post("/send-login-otp", response_model=SendLoginOtpResponse)
async def send_login_otp(payload: SendLoginOtpRequest, db: AsyncSession = Depends(get_db)) -> SendLoginOtpResponse:
    if not settings.LOGIN_EMAIL_OTP_ENABLED:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Email code login is not enabled.")
    email = str(payload.email).strip().lower()
    user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No account found for this email.")
    if user.status != "approved":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not active yet. Check your email for an approval link.",
        )

    ok, err = await create_and_send_otp(email, _send_login_otp_mail, purpose=LOGIN_OTP_PURPOSE)
    if not ok:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=err or "Too many requests")

    dev_code: str | None = None
    if settings.DEBUG:
        raw = await redis_get(_otp_key(email, LOGIN_OTP_PURPOSE))
        if raw:
            try:
                dev_code = str(json.loads(raw).get("code", "")) or None
            except json.JSONDecodeError:
                dev_code = None

    return SendLoginOtpResponse(
        message="We sent a 6-digit code to your inbox.",
        dev_code=dev_code,
    )


@router.post("/verify-login-otp", response_model=TokenResponse)
async def verify_login_otp(payload: VerifyLoginOtpRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    if not settings.LOGIN_EMAIL_OTP_ENABLED:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Email code login is not enabled.")
    email = str(payload.email).strip().lower()
    ok, err = await verify_otp(email, payload.code, purpose=LOGIN_OTP_PURPOSE)
    if not ok:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err or "Verification failed")

    user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No account found for this email.")
    if user.status != "approved":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is not active yet. Check your email for an approval link.",
        )
    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=_user_response(user))


@router.get("/me")
async def me(user: User = Depends(get_current_user)) -> dict:
    data = dict(user.payload)
    data["id"] = user.id
    data["slug"] = user.slug
    data["role"] = user.role
    data["name"] = data.get("name") or user.name
    return data


@router.post("/refresh")
async def refresh(user: User = Depends(get_current_user)) -> dict:
    return {"access_token": create_access_token(user.id, user.role), "token_type": "bearer"}


@router.post("/logout", status_code=204)
async def logout(_: User = Depends(get_current_user)) -> None:
    return None


@router.post("/set-password", response_model=TokenResponse)
async def set_password(payload: SetPasswordRequest, db: AsyncSession = Depends(get_db)) -> TokenResponse:
    data = await resolve_setup_token(db, payload.token.strip())
    if not data or not data.get("user_id"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired setup link. Ask an admin to resend your invite email.",
        )

    user = (await db.execute(select(User).where(User.id == data["user_id"]))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    user.password_hash = hash_password(payload.password)
    user.status = "approved"
    await consume_setup_token(db, payload.token.strip())
    await db.commit()
    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=_user_response(user))
