from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.routers._generic import build_generic_router

router = build_generic_router("/events", "events", ["events"])


@router.post("/{external_id}/rsvp")
async def rsvp_event(external_id: str, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> dict:
    row = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "event_rsvps", JsonRecord.external_id == f"{external_id}:{me.id}")
        )
    ).scalar_one_or_none()
    if row:
        return row.payload
    rsvp = JsonRecord(
        domain="event_rsvps",
        external_id=f"{external_id}:{me.id}",
        owner_id=me.id,
        payload={"eventId": external_id, "userId": me.id, "status": "going"},
    )
    db.add(rsvp)
    await db.commit()
    return rsvp.payload


@router.delete("/{external_id}/rsvp", status_code=204)
async def cancel_rsvp(external_id: str, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> None:
    row = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "event_rsvps", JsonRecord.external_id == f"{external_id}:{me.id}")
        )
    ).scalar_one_or_none()
    if row:
        row.is_deleted = True
        await db.commit()
    return None
