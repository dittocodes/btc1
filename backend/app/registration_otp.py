"""OTP store backed by Redis with in-memory fallback."""

from __future__ import annotations

import json
import logging
import secrets
import time

from app.config import settings
from app.redis_store import redis_delete, redis_get, redis_set

logger = logging.getLogger(__name__)

OTP_TTL_SEC = 600
MAX_VERIFY_ATTEMPTS = 5
RESEND_COOLDOWN_SEC = 60
VERIFIED_TTL_SEC = 1800


def _norm_email(email: str) -> str:
    return email.strip().lower()


def _otp_key(email: str, purpose: str = "registration") -> str:
    return f"btc:otp:{purpose}:{_norm_email(email)}"


def _verified_key(email: str, purpose: str = "registration") -> str:
    return f"btc:verified:{purpose}:{_norm_email(email)}"


def _generate_code() -> str:
    return f"{secrets.randbelow(900_000) + 100_000:06d}"


async def create_and_send_otp(
    email: str,
    send_mail,
    *,
    purpose: str = "registration",
) -> tuple[bool, str | None]:
    key = _norm_email(email)
    now = time.time()
    raw = await redis_get(_otp_key(key, purpose))
    if raw:
        try:
            existing = json.loads(raw)
            if now - existing.get("last_sent_at", 0) < RESEND_COOLDOWN_SEC:
                wait = int(RESEND_COOLDOWN_SEC - (now - existing["last_sent_at"]))
                return False, f"Please wait {wait}s before requesting another code."
        except json.JSONDecodeError:
            pass

    code = _generate_code()
    entry = {
        "code": code,
        "expires_at": now + OTP_TTL_SEC,
        "attempts": 0,
        "last_sent_at": now,
    }
    await redis_set(_otp_key(key, purpose), json.dumps(entry), OTP_TTL_SEC)

    try:
        await send_mail(key, code)
    except Exception:
        if settings.DEBUG:
            logger.warning("SMTP unavailable — OTP for %s: %s (stored for verify in dev)", key, code)
            return True, None
        await redis_delete(_otp_key(key, purpose))
        return False, "Could not send email. Check SMTP settings or try again later."

    return True, None


async def verify_otp(email: str, code: str, *, purpose: str = "registration") -> tuple[bool, str | None]:
    key = _norm_email(email)
    digits = "".join(c for c in code.strip() if c.isdigit())
    if len(digits) != 6:
        return False, "Enter the 6-digit code."

    raw = await redis_get(_otp_key(key, purpose))
    if not raw:
        return False, "No code sent for this email. Request a new code."

    try:
        entry = json.loads(raw)
    except json.JSONDecodeError:
        return False, "Invalid session. Request a new code."

    now = time.time()
    if now > entry.get("expires_at", 0):
        await redis_delete(_otp_key(key, purpose))
        return False, "Code expired. Request a new one."

    attempts = int(entry.get("attempts", 0))
    if attempts >= MAX_VERIFY_ATTEMPTS:
        await redis_delete(_otp_key(key, purpose))
        return False, "Too many attempts. Request a new code."

    entry["attempts"] = attempts + 1
    if not secrets.compare_digest(digits, str(entry.get("code", ""))):
        await redis_set(_otp_key(key, purpose), json.dumps(entry), max(1, int(entry["expires_at"] - now)))
        return False, "Invalid code. Try again."

    await redis_delete(_otp_key(key, purpose))
    await redis_set(_verified_key(key, purpose), "1", VERIFIED_TTL_SEC)
    return True, None


async def mark_email_verified(email: str, *, purpose: str = "registration") -> None:
    await redis_set(_verified_key(_norm_email(email), purpose), "1", VERIFIED_TTL_SEC)


async def consume_verified_email(email: str, *, purpose: str = "registration") -> bool:
    key = _norm_email(email)
    val = await redis_get(_verified_key(key, purpose))
    if not val:
        return False
    await redis_delete(_verified_key(key, purpose))
    return True


async def peek_cooldown_seconds(email: str, *, purpose: str = "registration") -> int:
    key = _norm_email(email)
    raw = await redis_get(_otp_key(key, purpose))
    if not raw:
        return 0
    try:
        entry = json.loads(raw)
    except json.JSONDecodeError:
        return 0
    elapsed = time.time() - entry.get("last_sent_at", 0)
    if elapsed >= RESEND_COOLDOWN_SEC:
        return 0
    return int(RESEND_COOLDOWN_SEC - elapsed) + 1
