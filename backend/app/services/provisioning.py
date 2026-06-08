"""Create users from approved registration applications."""

from __future__ import annotations

import logging
import secrets

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models import JsonRecord, User
from app.profile_service import sync_user_profile_row
from app.security import hash_password
from app.setup_tokens import store_setup_token
from app.tasks import send_email

logger = logging.getLogger(__name__)


def _unique_slug(base: str, existing: set[str]) -> str:
    slug = base.lower().strip().replace(" ", "-")[:80] or "member"
    candidate = slug
    n = 1
    while candidate in existing:
        candidate = f"{slug}-{n}"
        n += 1
    return candidate


async def provision_user_from_approval(
    db: AsyncSession,
    row: JsonRecord,
) -> tuple[User | None, str | None]:
    """Returns (user, setup_token) or (None, error_message)."""
    app_data = row.payload.get("application") or {}
    email = (row.payload.get("email") or app_data.get("email") or "").strip().lower()
    name = app_data.get("name") or row.payload.get("name") or "New Member"
    role = app_data.get("role") or "founder"

    if not email:
        return None, "Application has no email."

    exists = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()
    if exists:
        return None, "A user with this email already exists."

    slug_rows = (await db.execute(select(User.slug))).scalars().all()
    slug = _unique_slug(name, set(slug_rows))

    payload = {
        "id": "",
        "slug": slug,
        "name": name,
        "role": role,
        "title": app_data.get("profDetail") or f"{role.replace('_', ' ').title()}",
        "company": "",
        "avatarUrl": f"https://i.pravatar.cc/150?u={slug}",
        "coverGradient": "var(--gradient-cover)",
        "bio": app_data.get("bio") or "",
        "location": app_data.get("location") or "Bengaluru",
        "reputation": 0,
        "verified": False,
        "openTo": app_data.get("interests") or [],
        "skills": [],
        "links": {},
        "stats": {"followers": 0, "following": 0, "posts": 0},
    }
    if app_data.get("linkedin"):
        payload["links"]["linkedin"] = app_data["linkedin"]
    if app_data.get("github"):
        payload["links"]["github"] = app_data["github"]

    # Placeholder password until set-password completes
    user = User(
        slug=slug,
        email=email,
        name=name,
        role=role,
        status="pending",
        password_hash=hash_password(secrets.token_urlsafe(32)),
        payload=payload,
    )
    db.add(user)
    await db.flush()
    payload["id"] = user.id
    user.payload = payload
    await sync_user_profile_row(db, user, payload)

    token = secrets.token_urlsafe(32)
    await store_setup_token(db, token=token, user_id=user.id, email=email)

    return user, token


async def send_setup_invite_email(*, name: str, email: str, token: str) -> None:
    setup_url = f"{settings.email_site_url}/set-password?token={token}"
    try:
        await send_email(
            to_email=email,
            subject="You're approved — set your BengaluruTech password",
            text_body=f"Welcome to BengaluruTech. Set your password here: {setup_url}",
            html_body=f"""<p>Hi {name},</p>
<p>Your community application was approved. Click below to set your password and sign in.</p>
<p><a href="{setup_url}">Set your password</a></p>
<p>This link expires in 72 hours.</p>""",
        )
    except Exception:
        if settings.DEBUG:
            logger.warning(
                "Setup email not sent for %s — link (dev): %s",
                email,
                setup_url,
            )
        else:
            raise


async def resend_setup_invite(db: AsyncSession, user: User) -> str:
    """Issue a fresh set-password link for a provisioned member who has not activated yet."""
    if user.status != "pending":
        raise ValueError("This member has already signed in and set their password.")

    email = (user.email or "").strip().lower()
    if not email:
        raise ValueError("Member has no email on file.")

    token = secrets.token_urlsafe(32)
    await store_setup_token(db, token=token, user_id=user.id, email=email)
    return token


async def send_rejection_email(row: JsonRecord, reason: str | None = None) -> None:
    email = row.payload.get("email") or (row.payload.get("application") or {}).get("email")
    name = (row.payload.get("application") or {}).get("name") or "there"
    if not email:
        return
    reason_text = reason or "Your application did not meet our current membership criteria."
    await send_email(
        to_email=email,
        subject="Update on your BengaluruTech application",
        text_body=f"Hi {name},\n\nThank you for applying. {reason_text}\n\n— BengaluruTech",
        html_body=f"<p>Hi {name},</p><p>Thank you for applying to BengaluruTech.</p><p>{reason_text}</p><p>— BengaluruTech</p>",
    )
