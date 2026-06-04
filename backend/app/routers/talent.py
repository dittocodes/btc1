import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.routers._generic import build_generic_router

router = build_generic_router("/talent", "talent", ["talent"])


class ApplicationCreate(BaseModel):
    listing_id: str
    message: str = Field(min_length=10)
    cover_note: str | None = None
    current_ctc: str | None = None
    expected_ctc: str | None = None
    notice_period: str | None = None
    availability: str | None = None
    portfolio_url: str | None = None
    extra_note: str | None = None
    resume_url: str | None = None


@router.get("/applications/mine")
async def my_applications(db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> list[dict]:
    rows = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "talent_applications",
                JsonRecord.owner_id == me.id,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalars().all()
    return [r.payload for r in rows]


@router.post("/applications")
async def apply_to_listing(
    body: ApplicationCreate,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    app_id = f"app-{uuid.uuid4().hex[:10]}"
    cover = body.cover_note or body.message
    payload = {
        "id": app_id,
        "listingId": body.listing_id,
        "applicantId": me.id,
        "message": body.message,
        "coverNote": cover,
        "currentCtc": body.current_ctc,
        "expectedCtc": body.expected_ctc,
        "noticePeriod": body.notice_period,
        "availability": body.availability,
        "portfolioUrl": body.portfolio_url,
        "extraNote": body.extra_note,
        "resumeUrl": body.resume_url,
        "stage": "Applied",
        "submittedAt": datetime.now(timezone.utc).isoformat(),
    }
    row = JsonRecord(
        domain="talent_applications",
        external_id=app_id,
        owner_id=me.id,
        title=f"Application · {body.listing_id}",
        status="active",
        payload=payload,
    )
    db.add(row)
    await db.commit()
    return payload


@router.post("/{listing_id}/apply")
async def apply_to_listing_by_id(
    listing_id: str,
    body: ApplicationCreate,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    data = body.model_copy(update={"listing_id": listing_id})
    return await apply_to_listing(data, db, me)


class StageUpdate(BaseModel):
    stage: str


@router.patch("/applications/{app_id}/stage")
async def update_application_stage(
    app_id: str,
    body: StageUpdate,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "talent_applications",
                JsonRecord.external_id == app_id,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    if not row:
        from fastapi import HTTPException
        raise HTTPException(404, "Application not found")
    payload = dict(row.payload)
    payload["stage"] = body.stage
    row.payload = payload
    await db.commit()
    return payload


@router.delete("/applications/{app_id}")
async def withdraw_application(
    app_id: str,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "talent_applications",
                JsonRecord.external_id == app_id,
                JsonRecord.owner_id == me.id,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    if not row:
        from fastapi import HTTPException
        raise HTTPException(404, "Application not found")
    row.is_deleted = True
    await db.commit()
    return {"ok": True}


saved_ids: set[str] = set()


@router.post("/{listing_id}/save")
async def save_listing(listing_id: str, me: User = Depends(get_current_user)) -> dict:
    saved_ids.add(f"{me.id}:{listing_id}")
    return {"saved": True, "listingId": listing_id}


@router.delete("/{listing_id}/save")
async def unsave_listing(listing_id: str, me: User = Depends(get_current_user)) -> dict:
    saved_ids.discard(f"{me.id}:{listing_id}")
    return {"saved": False, "listingId": listing_id}
