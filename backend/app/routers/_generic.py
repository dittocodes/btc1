from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.domain_payload import enrich_domain_payload
from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.schemas import GenericUpsertRequest


def build_generic_router(prefix: str, domain: str, tags: list[str]) -> APIRouter:
    router = APIRouter(prefix=prefix, tags=tags)

    @router.get("")
    async def list_records(
        q: str | None = Query(default=None),
        status: str | None = Query(default=None),
        db: AsyncSession = Depends(get_db),
        _: User = Depends(get_current_user),
    ) -> list[dict]:
        stmt = select(JsonRecord).where(JsonRecord.domain == domain, JsonRecord.is_deleted.is_(False))
        if status:
            stmt = stmt.where(JsonRecord.status == status)
        if q:
            stmt = stmt.where(or_(JsonRecord.title.ilike(f"%{q}%"), JsonRecord.content.ilike(f"%{q}%")))
        rows = (await db.execute(stmt.order_by(JsonRecord.created_at.desc()))).scalars().all()
        return [r.payload for r in rows]

    @router.post("")
    async def create_record(
        req: GenericUpsertRequest,
        db: AsyncSession = Depends(get_db),
        me: User = Depends(get_current_user),
    ) -> dict:
        payload = enrich_domain_payload(domain, req.payload, req.external_id)
        row = JsonRecord(
            domain=domain,
            external_id=req.external_id,
            title=req.title or payload.get("title"),
            owner_id=req.owner_id or me.id,
            role_gate=req.role_gate,
            status=req.status or "active",
            payload=payload,
            meta=req.meta,
            score=req.score or 0,
            content=req.content or payload.get("description") or payload.get("body") or payload.get("desc"),
        )
        db.add(row)
        await db.commit()
        await db.refresh(row)
        return row.payload

    @router.get("/{external_id}")
    async def get_record(
        external_id: str,
        db: AsyncSession = Depends(get_db),
        _: User = Depends(get_current_user),
    ) -> dict:
        row = (
            await db.execute(
                select(JsonRecord).where(
                    JsonRecord.domain == domain,
                    JsonRecord.external_id == external_id,
                    JsonRecord.is_deleted.is_(False),
                )
            )
        ).scalar_one_or_none()
        if not row:
            raise HTTPException(status_code=404, detail=f"{domain} record not found")
        return row.payload

    @router.patch("/{external_id}")
    async def patch_record(
        external_id: str,
        payload: dict,
        db: AsyncSession = Depends(get_db),
        _: User = Depends(get_current_user),
    ) -> dict:
        row = (
            await db.execute(
                select(JsonRecord).where(
                    JsonRecord.domain == domain,
                    JsonRecord.external_id == external_id,
                    JsonRecord.is_deleted.is_(False),
                )
            )
        ).scalar_one_or_none()
        if not row:
            raise HTTPException(status_code=404, detail=f"{domain} record not found")
        row.payload = {**row.payload, **payload}
        await db.commit()
        await db.refresh(row)
        return row.payload

    @router.delete("/{external_id}", status_code=204)
    async def delete_record(
        external_id: str,
        db: AsyncSession = Depends(get_db),
        _: User = Depends(get_current_user),
    ) -> None:
        row = (
            await db.execute(
                select(JsonRecord).where(
                    JsonRecord.domain == domain,
                    JsonRecord.external_id == external_id,
                    JsonRecord.is_deleted.is_(False),
                )
            )
        ).scalar_one_or_none()
        if not row:
            raise HTTPException(status_code=404, detail=f"{domain} record not found")
        row.is_deleted = True
        await db.commit()
        return None

    return router
