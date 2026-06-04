"""Integration: every demo role can log in via API."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from seeds.seed_data import SEED_USERS, seed_password_for


@pytest.mark.asyncio
async def test_all_demo_roles_login() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        for u in SEED_USERS:
            res = await client.post(
                "/api/auth/login",
                json={"email": u["email"], "password": seed_password_for(u["email"], u["role"])},
            )
            assert res.status_code == 200, f"{u['email']}: {res.text}"
            token = res.json()["access_token"]
            me = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
            assert me.status_code == 200
            assert me.json()["role"] == u["role"]
            assert me.json()["id"] == u["id"]
