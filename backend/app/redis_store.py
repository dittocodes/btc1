"""Async Redis helpers with in-memory fallback when Redis is unavailable."""

from __future__ import annotations

import json
from typing import Any

from app.config import settings

_redis = None
_memory: dict[str, tuple[str, float]] = {}
_USE_MEMORY = False


async def get_redis():
    global _redis, _USE_MEMORY
    if _USE_MEMORY:
        return None
    if _redis is not None:
        return _redis
    try:
        from redis.asyncio import Redis

        client = Redis.from_url(settings.REDIS_URL, decode_responses=True)
        await client.ping()
        _redis = client
        return _redis
    except Exception:
        _USE_MEMORY = True
        return None


async def redis_set(key: str, value: str, ttl_sec: int) -> None:
    import time

    client = await get_redis()
    if client:
        await client.setex(key, ttl_sec, value)
        return
    _memory[key] = (value, time.time() + ttl_sec)


async def redis_get(key: str) -> str | None:
    import time

    client = await get_redis()
    if client:
        val = await client.get(key)
        return val if val else None
    entry = _memory.get(key)
    if not entry:
        return None
    value, expires = entry
    if time.time() > expires:
        _memory.pop(key, None)
        return None
    return value


async def redis_delete(key: str) -> None:
    client = await get_redis()
    if client:
        await client.delete(key)
        return
    _memory.pop(key, None)


async def redis_set_json(key: str, data: dict[str, Any], ttl_sec: int) -> None:
    await redis_set(key, json.dumps(data), ttl_sec)


async def redis_get_json(key: str) -> dict[str, Any] | None:
    raw = await redis_get(key)
    if not raw:
        return None
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return None
