from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.mentor_availability import availability_day_labels
from app.models import JsonRecord, User
from app.routers.mentor_availability import _recurring_slots
from app.schemas import GenericUpsertRequest

router = APIRouter(prefix="/mentors", tags=["mentorship"])
DOMAIN = "mentors"


async def _enrich_mentor_payload(db: AsyncSession, payload: dict) -> dict:
    user_id = payload.get("userId") or payload.get("user_id")
    if not user_id:
        return payload
    slots = await _recurring_slots(db, str(user_id))
    days = availability_day_labels(slots) if slots else payload.get("availability") or []
    return {**payload, "availability": days}


@router.get("")
async def list_records(
    q: str | None = Query(default=None),
    status: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
) -> list[dict]:
    stmt = select(JsonRecord).where(JsonRecord.domain == DOMAIN, JsonRecord.is_deleted.is_(False))
    if status:
        stmt = stmt.where(JsonRecord.status == status)
    if q:
        stmt = stmt.where(or_(JsonRecord.title.ilike(f"%{q}%"), JsonRecord.content.ilike(f"%{q}%")))
    rows = (await db.execute(stmt.order_by(JsonRecord.created_at.desc()))).scalars().all()
    out: list[dict] = []
    for row in rows:
        payload = row.payload or {}
        out.append(await _enrich_mentor_payload(db, payload))
    return out


@router.post("")
async def create_record(
    req: GenericUpsertRequest,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    row = JsonRecord(
        domain=DOMAIN,
        external_id=req.external_id,
        title=req.title,
        owner_id=req.owner_id or me.id,
        role_gate=req.role_gate,
        status=req.status or "active",
        payload=req.payload,
        meta=req.meta,
        score=req.score or 0,
        content=req.content,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row.payload or {}


@router.get("/{external_id}")
async def get_record(
    external_id: str,
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
) -> dict:
    from fastapi import HTTPException

    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == DOMAIN,
                JsonRecord.external_id == external_id,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail=f"{DOMAIN} record not found")
    return await _enrich_mentor_payload(db, row.payload or {})
