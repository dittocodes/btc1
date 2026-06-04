from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.routers._generic import build_generic_router

router = APIRouter(prefix="/forum", tags=["forum"])
_channels = build_generic_router("/channels", "forum_channels", ["forum"])
_threads = build_generic_router("/threads", "forum_threads", ["forum"])
router.include_router(_channels)
router.include_router(_threads)


@router.post("/threads/{thread_id}/reply")
async def reply_thread(
    thread_id: str, payload: dict, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)
) -> dict:
    row = JsonRecord(
        domain="forum_replies",
        external_id=payload.get("id") or f"reply-{thread_id}-{me.id}",
        owner_id=me.id,
        content=payload.get("body"),
        payload={**payload, "threadId": thread_id, "authorId": me.id},
    )
    db.add(row)
    await db.commit()
    return row.payload


@router.post("/vote")
async def vote(payload: dict, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> dict:
    row = JsonRecord(
        domain="forum_votes",
        external_id=f"{me.id}:{payload.get('targetType')}:{payload.get('targetId')}",
        owner_id=me.id,
        payload=payload,
    )
    db.merge(row)
    await db.commit()
    return {"ok": True}
