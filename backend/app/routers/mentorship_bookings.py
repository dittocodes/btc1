"""Mentor session bookings."""

import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.websocket import manager

router = APIRouter(prefix="/mentors", tags=["mentorship"])


class BookMentorRequest(BaseModel):
    session_type: str = Field(default="video")
    slot: str
    date: str
    context: str = Field(min_length=10)
    amount_inr: int = Field(gt=0)


@router.post("/{mentor_user_id}/book")
async def book_mentor(
    mentor_user_id: str,
    body: BookMentorRequest,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    mentor = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "mentors",
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalars().all()
    found = any((r.payload or {}).get("userId") == mentor_user_id for r in mentor)
    if not found:
        raise HTTPException(status_code=404, detail="Mentor not found")

    booking_id = f"book-{uuid.uuid4().hex[:12]}"
    payload = {
        "id": booking_id,
        "mentorUserId": mentor_user_id,
        "bookerId": me.id,
        "sessionType": body.session_type,
        "slot": body.slot,
        "date": body.date,
        "context": body.context,
        "amountInr": body.amount_inr,
        "status": "confirmed",
        "createdAt": datetime.now(timezone.utc).isoformat(),
    }
    row = JsonRecord(
        domain="mentor_bookings",
        external_id=booking_id,
        owner_id=me.id,
        title=f"Mentor booking · {body.date}",
        status="confirmed",
        payload=payload,
    )
    db.add(row)

    notif_id = f"n-{uuid.uuid4().hex[:10]}"
    notif = JsonRecord(
        domain="notifications",
        external_id=notif_id,
        owner_id=mentor_user_id,
        payload={
            "id": notif_id,
            "type": "mentorship",
            "title": "New session booked",
            "body": f"{me.name} booked a session for {body.date} · {body.slot}",
            "time": "just now",
            "unread": True,
            "href": "/app/mentorship",
        },
    )
    db.add(notif)
    await db.commit()

    await manager.send(f"notifications:{mentor_user_id}", notif.payload)
    return payload
