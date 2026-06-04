import uuid

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.websocket import manager

router = APIRouter(prefix="/notifications", tags=["notifications"])


class NotificationCreate(BaseModel):
    type: str = "system"
    title: str = Field(min_length=1)
    body: str = Field(min_length=1)
    href: str | None = None


@router.get("")
async def list_notifications(db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> list[dict]:
    rows = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "notifications", JsonRecord.owner_id == me.id, JsonRecord.is_deleted.is_(False)
            )
        )
    ).scalars().all()
    return [r.payload for r in rows]


@router.patch("/{external_id}/read", status_code=204)
async def read_notification(external_id: str, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> None:
    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "notifications",
                JsonRecord.external_id == external_id,
                JsonRecord.owner_id == me.id,
            )
        )
    ).scalar_one_or_none()
    if row:
        row.payload = {**row.payload, "unread": False}
        await db.commit()
    return None


@router.post("")
async def create_notification(
    body: NotificationCreate,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    notif_id = f"n-{uuid.uuid4().hex[:10]}"
    payload = {
        "id": notif_id,
        "type": body.type,
        "title": body.title,
        "body": body.body,
        "time": "just now",
        "unread": True,
        "href": body.href,
    }
    row = JsonRecord(
        domain="notifications",
        external_id=notif_id,
        owner_id=me.id,
        payload=payload,
    )
    db.add(row)
    await db.commit()
    await manager.send(f"notifications:{me.id}", payload)
    return payload


@router.patch("/read-all", status_code=204)
async def read_all(db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> None:
    rows = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "notifications", JsonRecord.owner_id == me.id))
    ).scalars().all()
    for row in rows:
        row.payload = {**row.payload, "unread": False}
    await db.commit()
    return None
