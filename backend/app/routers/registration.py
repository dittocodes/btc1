import json
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.models import JsonRecord, User
from app.registration_otp import _otp_key, consume_verified_email, create_and_send_otp, verify_otp
from app.redis_store import redis_get
from app.tasks import send_email

router = APIRouter(prefix="/registration", tags=["registration"])


class SendOtpRequest(BaseModel):
    email: EmailStr


class SendOtpResponse(BaseModel):
    ok: bool = True
    message: str = "Code sent"
    dev_code: str | None = None


class VerifyOtpRequest(BaseModel):
    email: EmailStr
    code: str = Field(..., min_length=4, max_length=12)


class VerifyOtpResponse(BaseModel):
    verified: bool = True


class SubmitApplicationRequest(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=150)
    role: str = Field(..., min_length=2, max_length=50)
    location: str = Field(default="Bengaluru", max_length=200)
    bio: str = Field(..., min_length=11, max_length=2000)
    prof_detail: str = Field(default="", max_length=200)
    interests: list[str] = Field(..., min_length=2, max_length=20)
    linkedin: bool = False
    github: bool = False


class SubmitApplicationResponse(BaseModel):
    ok: bool = True
    application_id: str
    message: str = "Application submitted for review."


def _otp_email_html(code: str) -> str:
    return f"""<!DOCTYPE html>
<html><body style="margin:0;padding:24px;font-family:system-ui,sans-serif;background:#0f0a18;color:#e8e4f0;">
  <table width="100%" style="max-width:480px;margin:0 auto;background:linear-gradient(145deg,#1e1040,#130a28);border-radius:16px;padding:28px;border:1px solid rgba(168,85,247,0.25);">
    <tr><td>
      <div style="font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#c4b5fd;">BengaluruTech</div>
      <h1 style="font-size:20px;margin:12px 0 8px;color:#fff;">Verify your email</h1>
      <p style="font-size:14px;line-height:1.5;color:rgba(255,255,255,0.72);">Use this one-time code to confirm your community application:</p>
      <div style="margin:24px 0;padding:16px 24px;background:rgba(168,85,247,0.15);border-radius:12px;text-align:center;font-size:28px;font-weight:700;letter-spacing:0.35em;color:#e9d5ff;">
        {code}
      </div>
      <p style="font-size:12px;color:rgba(255,255,255,0.45);">This code expires in 10 minutes. If you didn&apos;t request it, you can ignore this email.</p>
    </td></tr>
  </table>
</body></html>"""


async def _send_otp_mail(to_email: str, code: str) -> None:
    await send_email(
        to_email=to_email,
        subject="Your BengaluruTech verification code",
        text_body=f"Your verification code is {code}. It expires in 10 minutes.",
        html_body=_otp_email_html(code),
    )


@router.post("/send-otp", response_model=SendOtpResponse)
async def post_send_otp(payload: SendOtpRequest) -> SendOtpResponse:
    email = str(payload.email).strip().lower()
    ok, err = await create_and_send_otp(email, _send_otp_mail)
    if not ok:
        raise HTTPException(status_code=status.HTTP_429_TOO_MANY_REQUESTS, detail=err or "Too many requests")

    dev_code: str | None = None
    if settings.DEBUG:
        raw = await redis_get(_otp_key(email, "registration"))
        if raw:
            try:
                dev_code = str(json.loads(raw).get("code", "")) or None
            except json.JSONDecodeError:
                dev_code = None

    return SendOtpResponse(message="We sent a 6-digit code to your inbox.", dev_code=dev_code)


@router.post("/verify-otp", response_model=VerifyOtpResponse)
async def post_verify_otp(payload: VerifyOtpRequest) -> VerifyOtpResponse:
    ok, err = await verify_otp(payload.email, payload.code)
    if not ok:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=err or "Verification failed")
    return VerifyOtpResponse()


@router.post("/submit", response_model=SubmitApplicationResponse)
async def post_submit_application(
    payload: SubmitApplicationRequest,
    db: AsyncSession = Depends(get_db),
) -> SubmitApplicationResponse:
    email = payload.email.strip().lower()

    if settings.REGISTRATION_EMAIL_OTP_REQUIRED and not await consume_verified_email(email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Verify your email with the code we sent before submitting.",
        )

    existing_user = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="An account with this email already exists.")

    pending_rows = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "admin_approvals",
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalars().all()
    for row in pending_rows:
        row_status = row.status if row.status == "pending" else row.payload.get("status")
        if row_status != "pending":
            continue
        if (row.payload.get("email") or "").lower() == email:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already have a pending application for this email.",
            )

    application_id = str(uuid.uuid4())
    role_label = payload.role.replace("_", " ").title()
    title = f"{payload.name} · {payload.prof_detail}" if payload.prof_detail else f"{payload.name} · {role_label}"
    submitted_at = datetime.now(timezone.utc).isoformat()

    flags: list[str] = []
    if not payload.linkedin and not payload.github:
        flags.append("No linked accounts")

    approval_payload = {
        "id": application_id,
        "kind": "member",
        "title": title,
        "submittedBy": "applicant",
        "submittedAt": submitted_at,
        "preview": payload.bio[:280],
        "status": "pending",
        "email": email,
        "flagged": flags[0] if flags else None,
        "applicant": {"name": payload.name, "email": email},
        "application": {
            "name": payload.name,
            "email": email,
            "role": payload.role,
            "location": payload.location,
            "bio": payload.bio,
            "profDetail": payload.prof_detail,
            "interests": payload.interests,
            "linkedin": payload.linkedin,
            "github": payload.github,
        },
    }

    db.add(
        JsonRecord(
            domain="admin_approvals",
            external_id=application_id,
            title=title,
            status="pending",
            payload=approval_payload,
        )
    )
    await db.commit()

    return SubmitApplicationResponse(application_id=application_id)
