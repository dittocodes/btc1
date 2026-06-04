"""Community routes: in-app join and public landing contact."""

import logging
import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, BackgroundTasks, Depends
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.tasks import send_email

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/community", tags=["community"])


class CommunityJoinRequest(BaseModel):
    why: str = Field(min_length=100)
    referrer: str | None = None


class ContactRequest(BaseModel):
    type: str  # booking | message
    name: str
    email: EmailStr
    scheduled_date: str | None = None
    scheduled_time: str | None = None
    notes: str | None = None
    guests: str | None = None
    role: str | None = None
    subject: str | None = None
    message: str | None = None


async def _send_contact_admin_notification(
    contact_name: str,
    contact_email: str,
    contact_type: str,
    preview: str,
) -> None:
    try:
        await send_email(
            to_email=settings.SMTP_FROM_EMAIL,
            subject=f"[BTC] New {contact_type}: {contact_name}",
            text_body=(
                f"New landing page {contact_type} from {contact_name} ({contact_email}).\n\n"
                f"Preview: {preview}\n\n"
                "Review in Admin → Approvals."
            ),
        )
    except Exception as exc:
        logger.warning("Contact admin notification failed: %s", exc)


async def _send_contact_confirmation(
    to_email: str,
    to_name: str,
    contact_type: str,
    scheduled_date: str | None = None,
    scheduled_time: str | None = None,
) -> None:
    try:
        if contact_type == "booking":
            subject = f"Your call with BTC is confirmed"
            when = f"{scheduled_date or 'TBD'} at {scheduled_time or 'TBD'}"
            text_body = (
                f"Hi {to_name},\n\n"
                f"Your intro call with BengaluruTech Community is scheduled for {when}.\n"
                "A Google Meet link will be sent before the call.\n\n"
                "— BTC Team"
            )
        else:
            subject = "We received your message — BengaluruTech Community"
            text_body = (
                f"Hi {to_name},\n\n"
                "Thanks for reaching out. We've received your message and will reply within 24 hours.\n\n"
                "— BTC Team"
            )
        await send_email(to_email=to_email, subject=subject, text_body=text_body)
    except Exception as exc:
        logger.warning("Contact confirmation email failed: %s", exc)


@router.post("/join")
async def join_community(
    body: CommunityJoinRequest,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    external_id = f"member-{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    payload = {
        "id": external_id,
        "kind": "member",
        "status": "pending",
        "title": f"{me.name} · Community upgrade",
        "submittedBy": me.slug,
        "submittedAt": now,
        "preview": body.why[:200],
        "email": me.email,
        "applicant": {"name": me.name, "email": me.email},
        "application": {
            "name": me.name,
            "email": me.email,
            "role": me.role,
            "bio": body.why,
            "referrer": body.referrer,
            "source": "community_join",
        },
    }
    row = JsonRecord(
        domain="admin_approvals",
        external_id=external_id,
        title=payload["title"],
        owner_id=me.id,
        status="pending",
        payload=payload,
        content=body.why,
    )
    db.add(row)
    await db.commit()
    return {"application_id": external_id, "status": "pending"}


@router.post("/contact")
async def submit_contact(
    data: ContactRequest,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
) -> dict:
    external_id = f"contact-{uuid.uuid4().hex[:12]}"
    now = datetime.now(timezone.utc).isoformat()
    contact_type = data.type if data.type in ("booking", "message") else "message"
    label = "Booking" if contact_type == "booking" else "Message"
    preview = (
        data.subject
        or data.notes
        or (f"{data.scheduled_date or ''} {data.scheduled_time or ''}".strip())
        or f"{label} request"
    )

    contact_payload = {
        "type": contact_type,
        "name": data.name,
        "email": str(data.email),
        "scheduled_date": data.scheduled_date,
        "scheduled_time": data.scheduled_time,
        "notes": data.notes,
        "guests": data.guests,
        "role": data.role,
        "subject": data.subject,
        "message": data.message,
        "submitted_at": now,
        "status": "pending",
    }

    approval_payload = {
        "id": external_id,
        "kind": "contact",
        "title": f"{label} from {data.name}",
        "submittedBy": "landing",
        "submittedAt": now,
        "preview": preview[:280],
        "status": "pending",
        "email": str(data.email),
        "applicant": {"name": data.name, "email": str(data.email)},
        "contact": contact_payload,
    }

    row = JsonRecord(
        domain="admin_approvals",
        external_id=external_id,
        title=approval_payload["title"],
        status="pending",
        payload=approval_payload,
        content=preview,
    )
    db.add(row)
    await db.commit()

    background_tasks.add_task(
        _send_contact_admin_notification,
        data.name,
        str(data.email),
        contact_type,
        preview,
    )
    background_tasks.add_task(
        _send_contact_confirmation,
        str(data.email),
        data.name,
        contact_type,
        data.scheduled_date,
        data.scheduled_time,
    )

    return {
        "success": True,
        "message": "Contact request received. We'll be in touch within 24 hours.",
    }
