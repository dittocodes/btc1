#!/usr/bin/env python3
"""Verify all demo accounts can log in. Requires API on API_PUBLIC_URL (default 8001)."""

import asyncio
import sys
from pathlib import Path

import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings
from seeds.seed_data import SEED_USERS, seed_password_for


async def main() -> None:
    base = settings.API_PUBLIC_URL.rstrip("/")
    ok = 0
    fail = 0
    async with httpx.AsyncClient(timeout=15.0) as client:
        health = await client.get(f"{base}/health")
        if health.status_code != 200:
            print(f"API not healthy at {base}/health ({health.status_code})")
            sys.exit(1)

        for u in SEED_USERS:
            res = await client.post(
                f"{base}/api/auth/login",
                json={"email": u["email"], "password": seed_password_for(u["email"], u["role"])},
            )
            if res.status_code == 200 and res.json().get("access_token"):
                me = await client.get(
                    f"{base}/api/auth/me",
                    headers={"Authorization": f"Bearer {res.json()['access_token']}"},
                )
                role = me.json().get("role") if me.status_code == 200 else "?"
                print(f"OK  {u['role']:<12} {u['email']:<30} role={role}")
                ok += 1
            else:
                print(f"FAIL {u['role']:<12} {u['email']:<30} {res.status_code} {res.text[:80]}")
                fail += 1

    print(f"\n{ok}/{len(SEED_USERS)} logins succeeded.")
    sys.exit(0 if fail == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
