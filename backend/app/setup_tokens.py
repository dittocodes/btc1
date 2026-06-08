"""Persist set-password invite tokens in MySQL (shared) with Redis cache."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import JsonRecord
from app.redis_store import redis_delete, redis_get_json, redis_set_json

SETUP_TOKEN_DOMAIN = "setup_tokens"
SETUP_TOKEN_TTL_SEC = 72 * 3600


def _expires_at() -> datetime:
    return datetime.now(timezone.utc) + timedelta(seconds=SETUP_TOKEN_TTL_SEC)


async def store_setup_token(db: AsyncSession, *, token: str, user_id: str, email: str) -> None:
    expires = _expires_at()
    payload = {
        "user_id": user_id,
        "email": email,
        "expiresAt": expires.isoformat(),
    }

    old_rows = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == SETUP_TOKEN_DOMAIN,
                JsonRecord.owner_id == user_id,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalars().all()
    for row in old_rows:
        row.is_deleted = True
        await redis_delete(f"btc:setup:{row.external_id}")

    db.add(
        JsonRecord(
            domain=SETUP_TOKEN_DOMAIN,
            external_id=token,
            owner_id=user_id,
            title=f"Setup invite · {email}",
            status="active",
            payload=payload,
        )
    )

    await redis_set_json(f"btc:setup:{token}", {"user_id": user_id, "email": email}, SETUP_TOKEN_TTL_SEC)


async def resolve_setup_token(db: AsyncSession, token: str) -> dict | None:
    cached = await redis_get_json(f"btc:setup:{token}")
    if cached and cached.get("user_id"):
        return cached

    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == SETUP_TOKEN_DOMAIN,
                JsonRecord.external_id == token,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    if not row:
        return None

    payload = row.payload or {}
    expires_raw = payload.get("expiresAt")
    if expires_raw:
        try:
            expires = datetime.fromisoformat(str(expires_raw).replace("Z", "+00:00"))
            if expires.tzinfo is None:
                expires = expires.replace(tzinfo=timezone.utc)
            if datetime.now(timezone.utc) > expires:
                row.is_deleted = True
                await db.flush()
                return None
        except ValueError:
            pass

    user_id = payload.get("user_id")
    if not user_id:
        return None
    return {"user_id": user_id, "email": payload.get("email")}


async def consume_setup_token(db: AsyncSession, token: str) -> None:
    await redis_delete(f"btc:setup:{token}")
    row = (
        await db.execute(
            select(JsonRecord).where(
                JsonRecord.domain == SETUP_TOKEN_DOMAIN,
                JsonRecord.external_id == token,
                JsonRecord.is_deleted.is_(False),
            )
        )
    ).scalar_one_or_none()
    if row:
        row.is_deleted = True
