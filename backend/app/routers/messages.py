from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User

router = APIRouter(prefix="/messages", tags=["messages"])


@router.get("/conversations")
async def conversations(db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> list[dict]:
    rows = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "conversations", JsonRecord.is_deleted.is_(False))
        )
    ).scalars().all()
    data = [r.payload for r in rows]
    return [c for c in data if me.id in c.get("participants", [])]


@router.get("/{conv_id}")
async def thread(conv_id: str, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)) -> list[dict]:
    rows = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "messages", JsonRecord.owner_id == conv_id))
    ).scalars().all()
    return [r.payload for r in rows]


@router.post("/{conv_id}")
async def send(conv_id: str, payload: dict, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> dict:
    msg = JsonRecord(
        domain="messages",
        external_id=payload.get("id") or f"msg-{conv_id}-{me.id}",
        owner_id=conv_id,
        payload={**payload, "conversationId": conv_id, "senderId": me.id},
    )
    db.add(msg)
    await db.commit()
    from app.websocket import manager

    await manager.send(f"messages:{conv_id}", msg.payload)
    return msg.payload
