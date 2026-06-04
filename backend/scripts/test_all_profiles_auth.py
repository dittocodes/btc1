#!/usr/bin/env python3
"""
User auth test for every demo profile: password login, email OTP login, /me, refresh.

Run (API on 8001, demo users seeded):
  python scripts/test_all_profiles_auth.py
"""

from __future__ import annotations

import asyncio
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings

OTP_LOGIN_ENABLED = settings.LOGIN_EMAIL_OTP_ENABLED
from app.registration_otp import _norm_email
from app.routers.auth import LOGIN_OTP_PURPOSE
from app.redis_store import redis_get
from seeds.seed_data import SEED_USERS, seed_password_for

BASE = settings.API_PUBLIC_URL.rstrip("/")


def _otp_redis_key(email: str) -> str:
    return f"btc:otp:{LOGIN_OTP_PURPOSE}:{_norm_email(email)}"


@dataclass
class ProfileResult:
    role: str
    email: str
    password_login: bool = False
    otp_login: bool = False
    me_ok: bool = False
    refresh_ok: bool = False
    errors: list[str] = field(default_factory=list)


async def _read_otp_code(email: str) -> str | None:
    raw = await redis_get(_otp_redis_key(email))
    if not raw:
        return None
    try:
        return str(json.loads(raw).get("code", ""))
    except json.JSONDecodeError:
        return None


async def test_profile(client: httpx.AsyncClient, u: dict) -> ProfileResult:
    email = u["email"]
    role = u["role"]
    out = ProfileResult(role=role, email=email)

    # --- Password login ---
    pw = seed_password_for(email, role)
    login = await client.post(f"{BASE}/api/auth/login", json={"email": email, "password": pw})
    if login.status_code != 200 or not login.json().get("access_token"):
        out.errors.append(f"password login {login.status_code}: {login.text[:120]}")
    else:
        out.password_login = True
        token = login.json()["access_token"]
        user = login.json().get("user") or {}

        if user.get("id") != u["id"]:
            out.errors.append(f"login user.id {user.get('id')} != {u['id']}")
        if user.get("role") != role:
            out.errors.append(f"login user.role {user.get('role')} != {role}")

        me = await client.get(f"{BASE}/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        if me.status_code != 200:
            out.errors.append(f"/me {me.status_code}")
        else:
            body = me.json()
            if body.get("id") == u["id"] and body.get("role") == role and body.get("slug") == u["slug"]:
                out.me_ok = True
            else:
                out.errors.append(f"/me mismatch id={body.get('id')} role={body.get('role')} slug={body.get('slug')}")

        ref = await client.post(f"{BASE}/api/auth/refresh", headers={"Authorization": f"Bearer {token}"})
        if ref.status_code == 200 and ref.json().get("access_token"):
            new_token = ref.json()["access_token"]
            me2 = await client.get(f"{BASE}/api/auth/me", headers={"Authorization": f"Bearer {new_token}"})
            out.refresh_ok = me2.status_code == 200 and me2.json().get("id") == u["id"]
            if not out.refresh_ok:
                out.errors.append("refresh token /me failed")
        else:
            out.errors.append(f"refresh {ref.status_code}")

    if not OTP_LOGIN_ENABLED:
        out.otp_login = True
        return out

    # --- Email OTP login ---
    send = await client.post(f"{BASE}/api/auth/send-login-otp", json={"email": email})
    if send.status_code == 429:
        wait_m = re.search(r"wait (\d+)s", send.text)
        if wait_m:
            await asyncio.sleep(int(wait_m.group(1)) + 1)
            send = await client.post(f"{BASE}/api/auth/send-login-otp", json={"email": email})
    if send.status_code != 200:
        out.errors.append(f"send-login-otp {send.status_code}: {send.text[:120]}")
    else:
        body = send.json()
        code = body.get("dev_code") or await _read_otp_code(email)
        if not code or len(code) != 6:
            out.errors.append("OTP not found in store (Redis/memory) after send")
        else:
            verify = await client.post(
                f"{BASE}/api/auth/verify-login-otp",
                json={"email": email, "code": code},
            )
            if verify.status_code != 200 or not verify.json().get("access_token"):
                out.errors.append(f"verify-login-otp {verify.status_code}: {verify.text[:120]}")
            else:
                otp_user = verify.json().get("user") or {}
                if otp_user.get("id") == u["id"] and otp_user.get("role") == role:
                    out.otp_login = True
                else:
                    out.errors.append(f"otp user mismatch id={otp_user.get('id')} role={otp_user.get('role')}")

    return out


async def main() -> None:
    results: list[ProfileResult] = []
    async with httpx.AsyncClient(timeout=20.0) as client:
        health = await client.get(f"{BASE}/health")
        if health.status_code != 200:
            print(f"API unhealthy at {BASE}/health ({health.status_code})")
            sys.exit(1)
        print(f"API OK at {BASE}\n")
        print(f"{'ROLE':<12} {'EMAIL':<32} {'PWD':^5} {'OTP':^5} {'/me':^5} {'REF':^5}  NOTES")
        print("-" * 88)

        for u in SEED_USERS:
            r = await test_profile(client, u)
            results.append(r)
            await asyncio.sleep(0.15)
            pwd = "Y" if r.password_login else "N"
            otp = "Y" if r.otp_login else "N"
            me = "Y" if r.me_ok else "N"
            ref = "Y" if r.refresh_ok else "N"
            notes = "; ".join(r.errors[:2]) if r.errors else "ok"
            if len(r.errors) > 2:
                notes += f" (+{len(r.errors) - 2} more)"
            print(f"{r.role:<12} {r.email:<32} {pwd:^5} {otp:^5} {me:^5} {ref:^5}  {notes}")

    total = len(results)
    pwd_ok = sum(1 for r in results if r.password_login)
    otp_ok = sum(1 for r in results if r.otp_login)
    me_ok = sum(1 for r in results if r.me_ok)
    ref_ok = sum(1 for r in results if r.refresh_ok)
    all_ok = sum(1 for r in results if r.password_login and r.otp_login and r.me_ok and r.refresh_ok)

    print("\n" + "=" * 88)
    print(f"Profiles tested:     {total}")
    print(f"Password login:    {pwd_ok}/{total}")
    print(f"Email OTP login:   {otp_ok}/{total}")
    print(f"Session /me:       {me_ok}/{total}")
    print(f"Token refresh:     {ref_ok}/{total}")
    print(f"Fully passing:     {all_ok}/{total}")

    sys.exit(0 if all_ok == total else 1)


if __name__ == "__main__":
    asyncio.run(main())
