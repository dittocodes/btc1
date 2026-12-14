#!/usr/bin/env python3
"""Upsert demo users (u1–u18 sample profiles). Run from backend/: python scripts/seed_demo_users.py"""

import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select

from app.database import AsyncSessionLocal, engine
from app.models import User
from app.profile_service import sync_user_profile_row, sync_user_related_tables
from app.security import hash_password
from seeds.seed_data import ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_PASSWORD, SEED_USERS, USER_EMAIL, USER_PASSWORD, seed_password_for


async def upsert_demo_users() -> None:
    async with AsyncSessionLocal() as db:
        for u in SEED_USERS:
            payload = dict(u)
            user_id = payload.pop("id")
            slug = payload.pop("slug")
            email = payload.pop("email")
            name = payload.pop("name")
            role = payload.pop("role")
            payload["id"] = user_id
            payload["role"] = role
            pwd_hash = hash_password(seed_password_for(email, role))

            row = (await db.execute(select(User).where(User.id == user_id))).scalar_one_or_none()
            if not row:
                row = (await db.execute(select(User).where(User.email == email))).scalar_one_or_none()

            if row:
                row.slug = slug
                row.email = email
                row.name = name
                row.role = role
                row.status = "approved"
                row.password_hash = pwd_hash
                row.payload = payload
            else:
                row = User(
                    id=user_id,
                    slug=slug,
                    email=email,
                    name=name,
                    role=role,
                    status="approved",
                    password_hash=pwd_hash,
                    payload=payload,
                )
                db.add(row)
                await db.flush()

            await sync_user_profile_row(db, row, row.payload)
            await sync_user_related_tables(db, row.id, row.payload)

        await db.commit()

    await engine.dispose()


def print_credentials() -> None:
    print("\n=== BTC Demo accounts (all roles) ===\n")
    print(f"Password (most demo roles): {DEMO_PASSWORD}\n")
    print(f"Admin login:  {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
    print(f"User login:   {USER_EMAIL} / {USER_PASSWORD}\n")
    print(f"{'Role':<12} {'Email':<28} {'Name':<20} {'ID'}")
    print("-" * 72)
    for u in SEED_USERS:
        print(f"{u['role']:<12} {u['email']:<28} {u['name']:<20} {u['id']}")
    print("\nLegacy logins (same password as role peers if seeded previously):")
    print("  priya@btc.local, rahul@btc.local")
    print("\nAPI: http://127.0.0.1:8001  |  Frontend: http://localhost:8080")
    print("Set VITE_DEMO_MODE=false and sign in with any row above.\n")


async def main() -> None:
    await upsert_demo_users()
    print_credentials()
    print("Demo users upserted successfully.")


if __name__ == "__main__":
    asyncio.run(main())
