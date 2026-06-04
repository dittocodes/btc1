"""Set-password and approve provisioning."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.redis_store import redis_set_json


@pytest.mark.asyncio
async def test_set_password_with_token(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.database import get_db
    from app.models import User
    from app.security import hash_password

    user = User(
        slug="setup-user",
        email="setup@example.com",
        name="Setup User",
        role="founder",
        status="pending",
        password_hash=hash_password("temporary-only"),
        payload={
            "id": "",
            "slug": "setup-user",
            "name": "Setup User",
            "role": "founder",
            "title": "Founder",
            "avatarUrl": "https://i.pravatar.cc/150?u=setup-user",
            "coverGradient": "var(--gradient-cover)",
            "bio": "",
            "location": "Bengaluru",
            "reputation": 0,
            "verified": False,
            "openTo": [],
            "skills": [],
            "links": {},
            "stats": {"followers": 0, "following": 0, "posts": 0},
        },
    )

    class Sess:
        async def execute(self, _q):
            class R:
                def scalar_one_or_none(self_inner):
                    return user

            return R()

        async def commit(self):
            return None

    async def fake_db():
        yield Sess()

    await redis_set_json("btc:setup:tok1234567890", {"user_id": "uid-1", "email": "setup@example.com"}, 3600)
    user.id = "uid-1"
    user.payload["id"] = "uid-1"

    async def fake_get(_k):
        return {"user_id": "uid-1", "email": "setup@example.com"}

    async def fake_del(_k):
        return None

    monkeypatch.setattr("app.routers.auth.redis_get_json", fake_get)
    monkeypatch.setattr("app.routers.auth.redis_delete", fake_del)
    app.dependency_overrides[get_db] = fake_db

    transport = ASGITransport(app=app)
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.post(
                "/api/auth/set-password",
                json={"token": "tok1234567890", "password": "NewPass123!"},
            )
            assert res.status_code == 200
            assert res.json()["access_token"]
            assert user.status == "approved"
    finally:
        app.dependency_overrides.clear()
