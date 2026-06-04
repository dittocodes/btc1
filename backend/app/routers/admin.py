from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import require_role
from app.models import JsonRecord, User
from app.services.provisioning import provision_user_from_approval, send_rejection_email

router = APIRouter(prefix="/admin", tags=["admin"])


def _is_pending(row: JsonRecord) -> bool:
    if row.status == "pending":
        return True
    return row.payload.get("status") == "pending"


def _normalize_approval(row: JsonRecord) -> dict:
    payload = dict(row.payload or {})
    kind = payload.get("kind") or "member"
    if kind == "registration":
        kind = "member"

    name = payload.get("name") or (payload.get("applicant") or {}).get("name") or "Applicant"
    title = payload.get("title") or f"{name} · Community application"
    submitted_at = payload.get("submittedAt")
    if not submitted_at and row.created_at:
        submitted_at = row.created_at.replace(tzinfo=timezone.utc).isoformat()

    return {
        "id": payload.get("id") or row.external_id,
        "kind": kind,
        "title": title,
        "submittedBy": payload.get("submittedBy") or "applicant",
        "submittedAt": submitted_at or datetime.now(timezone.utc).isoformat(),
        "preview": payload.get("preview") or "",
        "flagged": payload.get("flagged"),
        "status": payload.get("status") or row.status,
        "email": payload.get("email"),
        "applicant": payload.get("applicant"),
        "application": payload.get("application"),
        "contact": payload.get("contact"),
    }


@router.get("/stats", dependencies=[Depends(require_role("admin"))])
async def stats(db: AsyncSession = Depends(get_db)) -> dict:
    members = (await db.execute(select(func.count()).select_from(User))).scalar_one()
    rows = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.is_deleted.is_(False))
        )
    ).scalars().all()
    pending = sum(1 for r in rows if _is_pending(r))
    return {"members": members, "pending": pending, "active": members, "revenue": 0}


@router.get("/approvals", dependencies=[Depends(require_role("admin"))])
async def approvals(db: AsyncSession = Depends(get_db)) -> list[dict]:
    rows = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.is_deleted.is_(False)))
    ).scalars().all()
    return [_normalize_approval(r) for r in rows if _is_pending(r)]


class RejectBody(BaseModel):
    reason: str | None = None


@router.post("/approvals/{external_id}/approve", dependencies=[Depends(require_role("admin"))], status_code=204)
async def approve(external_id: str, db: AsyncSession = Depends(get_db)) -> None:
    row = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.external_id == external_id))
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    if row.status == "approved":
        return None
    if (row.payload or {}).get("kind") == "contact":
        row.status = "approved"
        row.payload = {**row.payload, "status": "approved"}
        await db.commit()
        return None
    user, err = await provision_user_from_approval(db, row)
    if err:
        raise HTTPException(status_code=400, detail=err)
    row.status = "approved"
    row.payload = {**row.payload, "status": "approved", "provisionedUserId": user.id if user else None}
    await db.commit()
    return None


@router.post("/approvals/{external_id}/reject", dependencies=[Depends(require_role("admin"))], status_code=204)
async def reject(
    external_id: str,
    body: RejectBody | None = None,
    db: AsyncSession = Depends(get_db),
) -> None:
    row = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.external_id == external_id))
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    reason = body.reason if body else None
    if (row.payload or {}).get("kind") == "contact":
        row.status = "rejected"
        row.payload = {**row.payload, "status": "rejected", "rejectReason": reason}
        await db.commit()
        return None
    row.status = "rejected"
    row.payload = {**row.payload, "status": "rejected", "rejectReason": reason}
    await db.commit()
    await send_rejection_email(row, reason)
    return None
