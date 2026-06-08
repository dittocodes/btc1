"""Mentor recurring availability and bookable slot discovery."""

from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user, require_role
from app.mentor_availability import (
    DAY_LABELS,
    availability_day_labels,
    available_slots_for_date,
    format_clock_24h,
    parse_clock,
)
from app.models import Booking, JsonRecord, Mentor, MentorSlot, User

router = APIRouter(prefix="/mentors", tags=["mentorship"])

DEFAULT_BUFFER_MINUTES = 15
DEFAULT_SESSION_MINUTES = 60
SETTINGS_DOMAIN = "mentor_availability_settings"


class RecurringSlotIn(BaseModel):
    day_of_week: int = Field(ge=0, le=6)
    start_time: str
    end_time: str


class MentorAvailabilityIn(BaseModel):
    buffer_minutes: int = Field(default=DEFAULT_BUFFER_MINUTES, ge=0, le=120)
    session_minutes: int = Field(default=DEFAULT_SESSION_MINUTES, ge=15, le=180)
    slots: list[RecurringSlotIn] = Field(default_factory=list)


def _slot_row_dict(row: MentorSlot) -> dict:
    return {
        "id": row.id,
        "day_of_week": row.day_of_week,
        "day": DAY_LABELS[row.day_of_week],
        "start_time": row.start_time,
        "end_time": row.end_time,
    }


async def _settings(db: AsyncSession, mentor_id: str) -> dict:
    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == SETTINGS_DOMAIN,
                JsonRecord.external_id == mentor_id,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    payload = row.payload if row else {}
    return {
        "buffer_minutes": int(payload.get("buffer_minutes", DEFAULT_BUFFER_MINUTES)),
        "session_minutes": int(payload.get("session_minutes", DEFAULT_SESSION_MINUTES)),
    }


async def _ensure_mentor_row(db: AsyncSession, user: User) -> Mentor:
    mentor = (await db.execute(select(Mentor).where(Mentor.user_id == user.id))).scalar_one_or_none()
    if mentor:
        return mentor
    mentor = Mentor(user_id=user.id, sessions=0, price_per_hour=0, response_time="< 24 hours")
    db.add(mentor)
    await db.flush()
    return mentor


async def _recurring_slots(db: AsyncSession, mentor_id: str) -> list[dict]:
    rows = (
        await db.execute(
            select(MentorSlot)
            .where(MentorSlot.mentor_id == mentor_id)
            .order_by(MentorSlot.day_of_week, MentorSlot.start_time)
        )
    ).scalars().all()
    return [_slot_row_dict(r) for r in rows]


async def _bookings_for_mentor(db: AsyncSession, mentor_id: str) -> list:
    rows = (
        await db.execute(
            select(Booking).where(
                Booking.mentor_id == mentor_id,
                Booking.status.in_(["confirmed", "pending"]),
            )
        )
    ).scalars().all()
    return [r.scheduled_at for r in rows]


@router.get("/me/availability")
async def get_my_availability(
    db: AsyncSession = Depends(get_db),
    me: User = Depends(require_role("mentor", "admin")),
) -> dict:
    settings = await _settings(db, me.id)
    slots = await _recurring_slots(db, me.id)
    return {
        **settings,
        "availability": availability_day_labels(slots),
        "slots": slots,
    }


@router.put("/me/availability")
async def save_my_availability(
    body: MentorAvailabilityIn,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(require_role("mentor", "admin")),
) -> dict:
    for slot in body.slots:
        start = parse_clock(slot.start_time)
        end = parse_clock(slot.end_time)
        if _minutes(end) <= _minutes(start):
            raise HTTPException(status_code=400, detail="end_time must be after start_time")

    await _ensure_mentor_row(db, me)

    await db.execute(delete(MentorSlot).where(MentorSlot.mentor_id == me.id))
    for slot in body.slots:
        start_t = parse_clock(slot.start_time)
        end_t = parse_clock(slot.end_time)
        db.add(
            MentorSlot(
                id=f"ms-{uuid.uuid4().hex[:10]}",
                mentor_id=me.id,
                day_of_week=slot.day_of_week,
                start_time=format_clock_24h(start_t),
                end_time=format_clock_24h(end_t),
            )
        )

    settings_row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == SETTINGS_DOMAIN,
                JsonRecord.external_id == me.id,
            )
        )
    ).scalar_one_or_none()
    settings_payload = {
        "buffer_minutes": body.buffer_minutes,
        "session_minutes": body.session_minutes,
    }
    if settings_row:
        settings_row.payload = settings_payload
        settings_row.is_deleted = False
    else:
        db.add(
            JsonRecord(
                domain=SETTINGS_DOMAIN,
                external_id=me.id,
                owner_id=me.id,
                payload=settings_payload,
            )
        )

    await db.commit()
    slots = await _recurring_slots(db, me.id)
    return {
        **settings_payload,
        "availability": availability_day_labels(slots),
        "slots": slots,
    }


def _minutes(value) -> int:
    return value.hour * 60 + value.minute


@router.get("/{mentor_user_id}/availability")
async def get_mentor_availability_summary(
    mentor_user_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
) -> dict:
    settings = await _settings(db, mentor_user_id)
    slots = await _recurring_slots(db, mentor_user_id)
    return {
        "mentor_user_id": mentor_user_id,
        "availability": availability_day_labels(slots) if slots else [],
        "buffer_minutes": settings["buffer_minutes"],
        "session_minutes": settings["session_minutes"],
        "slots": slots,
    }


@router.get("/{mentor_user_id}/available-slots")
async def get_available_slots(
    mentor_user_id: str,
    date: str = Query(..., description="ISO date YYYY-MM-DD"),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
) -> dict:
    from datetime import date as date_cls

    try:
        target = date_cls.fromisoformat(date[:10])
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid date") from exc

    settings = await _settings(db, mentor_user_id)
    recurring = await _recurring_slots(db, mentor_user_id)
    bookings = await _bookings_for_mentor(db, mentor_user_id)

    if not recurring:
        return {"date": target.isoformat(), "slots": [], "availability": []}

    slots = available_slots_for_date(
        target_date=target,
        recurring_slots=recurring,
        existing_bookings=bookings,
        session_minutes=settings["session_minutes"],
        buffer_minutes=settings["buffer_minutes"],
    )
    return {
        "date": target.isoformat(),
        "availability": availability_day_labels(recurring),
        "buffer_minutes": settings["buffer_minutes"],
        "session_minutes": settings["session_minutes"],
        "slots": slots,
    }
