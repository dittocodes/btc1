from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import require_role
from app.models import JsonRecord, User
from app.services.provisioning import (
    provision_user_from_approval,
    resend_setup_invite,
    send_rejection_email,
    send_setup_invite_email,
)

router = APIRouter(prefix="/admin", tags=["admin"])

DEFAULT_SETTINGS: dict = {
    "platformName": "BengaluruTech Community",
    "contactEmail": "hello@btc.community",
    "featureFlags": {
        "USE_API_ADMIN": True,
        "USE_API_EVENTS": True,
        "USE_API_TALENT": True,
        "USE_API_FORUM": True,
    },
    "emailWelcomeTemplate": "Welcome to BTC, {{name}}!",
}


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
    week_ago = datetime.utcnow() - timedelta(days=7)
    active = (
        await db.execute(select(func.count()).select_from(User).where(User.updated_at >= week_ago))
    ).scalar_one()
    return {"members": members, "pending": pending, "active": active, "revenue": 0}


def _member_summary(user: User) -> dict:
    payload = user.payload or {}
    return {
        "id": user.id,
        "slug": user.slug,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "status": user.status,
        "awaitingFirstLogin": user.status == "pending",
        "reputation": int(payload.get("reputation") or 0),
        "avatarUrl": payload.get("avatarUrl") or "",
        "createdAt": user.created_at.isoformat() if user.created_at else None,
    }


@router.get("/members", dependencies=[Depends(require_role("admin"))])
async def list_members(
    q: str = "",
    status: str | None = Query(default=None),
    page: int = Query(0, ge=0),
    limit: int = Query(25, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> dict:
    filters = []
    if status and status.strip():
        filters.append(User.status == status.strip().lower())
    if q.strip():
        term = f"%{q.strip().lower()}%"
        filters.append(
            or_(func.lower(User.name).like(term), func.lower(User.email).like(term), func.lower(User.slug).like(term))
        )
    count_stmt = select(func.count()).select_from(User)
    list_stmt = select(User)
    if filters:
        count_stmt = count_stmt.where(*filters)
        list_stmt = list_stmt.where(*filters)
    total = (await db.execute(count_stmt)).scalar_one()
    rows = (
        await db.execute(list_stmt.order_by(User.created_at.desc()).offset(page * limit).limit(limit))
    ).scalars().all()
    return {"items": [_member_summary(u) for u in rows], "total": total, "page": page, "limit": limit}


@router.get("/members/{user_id}", dependencies=[Depends(require_role("admin"))])
async def get_member(user_id: str, db: AsyncSession = Depends(get_db)) -> dict:
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Member not found")
    return {"member": _member_summary(user), "payload": user.payload or {}}


class MemberPatchBody(BaseModel):
    role: str | None = None
    status: str | None = None


class ResendInviteResponse(BaseModel):
    ok: bool = True
    message: str = "Invite email sent."


@router.post(
    "/members/{user_id}/resend-invite",
    dependencies=[Depends(require_role("admin"))],
    response_model=ResendInviteResponse,
)
async def resend_member_invite(user_id: str, db: AsyncSession = Depends(get_db)) -> ResendInviteResponse:
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Member not found")
    try:
        token = await resend_setup_invite(db, user)
        await db.commit()
        await send_setup_invite_email(name=user.name or "there", email=user.email, token=token)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ResendInviteResponse(message=f"Set-password email resent to {user.email}.")


@router.post(
    "/approvals/{external_id}/resend-invite",
    dependencies=[Depends(require_role("admin"))],
    response_model=ResendInviteResponse,
)
async def resend_approval_invite(external_id: str, db: AsyncSession = Depends(get_db)) -> ResendInviteResponse:
    row = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.external_id == external_id)
        )
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Approval not found")
    payload = row.payload or {}
    if payload.get("status") != "approved" and row.status != "approved":
        raise HTTPException(status_code=400, detail="Only approved applications can receive a resend.")
    user_id = payload.get("provisionedUserId")
    if not user_id:
        raise HTTPException(status_code=400, detail="No provisioned member linked to this approval.")
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Provisioned member not found.")
    try:
        token = await resend_setup_invite(db, user)
        await db.commit()
        await send_setup_invite_email(name=user.name or "there", email=user.email, token=token)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return ResendInviteResponse(message=f"Set-password email resent to {user.email}.")


@router.patch("/members/{user_id}", dependencies=[Depends(require_role("admin"))])
async def patch_member(user_id: str, body: MemberPatchBody, db: AsyncSession = Depends(get_db)) -> dict:
    user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Member not found")
    if body.role is not None:
        user.role = body.role
    if body.status is not None:
        user.status = body.status
    user.updated_at = datetime.utcnow()
    await db.commit()
    return _member_summary(user)


def _normalize_report(row: JsonRecord) -> dict:
    payload = dict(row.payload or {})
    return {
        "id": payload.get("id") or row.external_id,
        "preview": payload.get("preview") or "",
        "reason": payload.get("reason") or "Report",
        "author": payload.get("author") or "unknown",
        "count": int(payload.get("count") or 1),
        "status": payload.get("status") or row.status,
        "targetUserId": payload.get("targetUserId"),
    }


@router.get("/reports", dependencies=[Depends(require_role("admin"))])
async def list_reports(db: AsyncSession = Depends(get_db)) -> list[dict]:
    rows = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "moderation_reports", JsonRecord.is_deleted.is_(False))
        )
    ).scalars().all()
    return [_normalize_report(r) for r in rows if (r.payload or {}).get("status", r.status) == "pending"]


class ResolveReportBody(BaseModel):
    action: str
    note: str | None = None


@router.post("/reports/{external_id}/resolve", dependencies=[Depends(require_role("admin"))])
async def resolve_report(
    external_id: str,
    body: ResolveReportBody,
    db: AsyncSession = Depends(get_db),
) -> dict:
    row = (
        await db.execute(
            select(JsonRecord).where(JsonRecord.domain == "moderation_reports", JsonRecord.external_id == external_id)
        )
    ).scalar_one_or_none()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")
    action = body.action
    if action not in {"keep", "remove", "ban"}:
        raise HTTPException(status_code=400, detail="Invalid action")
    row.status = "resolved"
    row.payload = {
        **(row.payload or {}),
        "status": "resolved",
        "resolution": action,
        "note": body.note,
        "resolvedAt": datetime.now(timezone.utc).isoformat(),
    }
    target_id = (row.payload or {}).get("targetUserId")
    if action == "ban" and target_id:
        user = (await db.execute(select(User).where(User.id == target_id))).scalar_one_or_none()
        if user:
            user.status = "suspended"
    await db.commit()
    return {"ok": True}


async def _get_settings_row(db: AsyncSession) -> JsonRecord:
    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == "platform_settings",
                JsonRecord.external_id == "platform",
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    if row:
        return row
    row = JsonRecord(
        domain="platform_settings",
        external_id="platform",
        status="active",
        payload=dict(DEFAULT_SETTINGS),
    )
    db.add(row)
    await db.flush()
    return row


@router.get("/settings", dependencies=[Depends(require_role("admin"))])
async def get_settings(db: AsyncSession = Depends(get_db)) -> dict:
    row = await _get_settings_row(db)
    await db.commit()
    return dict(row.payload or DEFAULT_SETTINGS)


class SettingsPatchBody(BaseModel):
    platformName: str | None = None
    contactEmail: str | None = None
    featureFlags: dict | None = None
    emailWelcomeTemplate: str | None = None


@router.patch("/settings", dependencies=[Depends(require_role("admin"))])
async def patch_settings(body: SettingsPatchBody, db: AsyncSession = Depends(get_db)) -> dict:
    row = await _get_settings_row(db)
    payload = dict(row.payload or DEFAULT_SETTINGS)
    data = body.model_dump(exclude_unset=True)
    payload.update(data)
    row.payload = payload
    await db.commit()
    return payload


@router.get("/activity", dependencies=[Depends(require_role("admin"))])
async def activity(db: AsyncSession = Depends(get_db), limit: int = Query(20, ge=1, le=50)) -> list[dict]:
    approval_rows = (
        await db.execute(
            select(JsonRecord)
            .where(JsonRecord.domain == "admin_approvals", JsonRecord.is_deleted.is_(False))
            .order_by(JsonRecord.updated_at.desc())
            .limit(limit)
        )
    ).scalars().all()
    report_rows = (
        await db.execute(
            select(JsonRecord)
            .where(JsonRecord.domain == "moderation_reports", JsonRecord.is_deleted.is_(False))
            .order_by(JsonRecord.updated_at.desc())
            .limit(limit)
        )
    ).scalars().all()
    events: list[dict] = []
    for row in approval_rows:
        payload = row.payload or {}
        if payload.get("status") in {"approved", "rejected"} or row.status in {"approved", "rejected"}:
            events.append(
                {
                    "id": row.external_id,
                    "type": "approval",
                    "title": payload.get("title") or "Approval",
                    "status": payload.get("status") or row.status,
                    "at": row.updated_at.isoformat() if row.updated_at else None,
                }
            )
    for row in report_rows:
        payload = row.payload or {}
        if payload.get("status") == "resolved" or row.status == "resolved":
            events.append(
                {
                    "id": row.external_id,
                    "type": "moderation",
                    "title": payload.get("preview") or "Report resolved",
                    "status": payload.get("resolution") or "resolved",
                    "at": row.updated_at.isoformat() if row.updated_at else None,
                }
            )
    events.sort(key=lambda e: e.get("at") or "", reverse=True)
    return events[:limit]


@router.get("/approvals", dependencies=[Depends(require_role("admin"))])
async def approvals(db: AsyncSession = Depends(get_db)) -> list[dict]:
    rows = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.is_deleted.is_(False)))
    ).scalars().all()
    return [_normalize_approval(r) for r in rows if _is_pending(r)]


@router.get("/approvals/awaiting-activation", dependencies=[Depends(require_role("admin"))])
async def approvals_awaiting_activation(db: AsyncSession = Depends(get_db)) -> list[dict]:
    rows = (
        await db.execute(select(JsonRecord).where(JsonRecord.domain == "admin_approvals", JsonRecord.is_deleted.is_(False)))
    ).scalars().all()
    out: list[dict] = []
    for row in rows:
        payload = row.payload or {}
        if payload.get("status") != "approved" and row.status != "approved":
            continue
        kind = payload.get("kind") or "member"
        if kind not in {"member", "registration"}:
            continue
        user_id = payload.get("provisionedUserId")
        if not user_id:
            continue
        user = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
        if not user or user.status != "pending":
            continue
        item = _normalize_approval(row)
        item["provisionedUserId"] = user.id
        item["memberEmail"] = user.email
        item["awaitingFirstLogin"] = True
        out.append(item)
    out.sort(key=lambda x: x.get("submittedAt") or "", reverse=True)
    return out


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
    user, setup_token = await provision_user_from_approval(db, row)
    if user is None:
        raise HTTPException(status_code=400, detail=setup_token or "Could not provision member account.")
    row.status = "approved"
    row.payload = {**row.payload, "status": "approved", "provisionedUserId": user.id if user else None}
    await db.commit()
    await send_setup_invite_email(name=user.name or "there", email=user.email, token=setup_token)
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
