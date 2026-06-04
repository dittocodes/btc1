import io

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.security import create_access_token, hash_password
from app.models import User
from app.database import get_db
from app.deps import get_current_user


class _FakeScalars:
    def __init__(self, rows):
        self._rows = rows

    def all(self):
        return self._rows


class _FakeResult:
    def __init__(self, row=None, rows=None):
        self._row = row
        self._rows = rows or []

    def scalar_one_or_none(self):
        return self._row

    def scalars(self):
        return _FakeScalars(self._rows)


class FakeSession:
    def __init__(self, user: User):
        self.user = user
        self.added = []
        self.committed = False

    async def execute(self, query):
        if "user_profiles" in str(query):
            return _FakeResult(row=None)
        return _FakeResult(row=self.user)

    def add(self, obj):
        self.added.append(obj)

    async def commit(self):
        self.committed = True

    async def refresh(self, obj):
        return None


@pytest.fixture
def api_user():
    return User(
        id="u-test",
        slug="test-user",
        email="test@example.com",
        name="Test User",
        role="founder",
        status="approved",
        password_hash=hash_password("secret"),
        payload={
            "id": "u-test",
            "slug": "test-user",
            "name": "Test User",
            "role": "founder",
            "title": "Founder",
            "avatarUrl": "https://i.pravatar.cc/150?u=test",
            "coverGradient": "var(--gradient-cover)",
            "bio": "A long enough bio for validation rules here.",
            "location": "Bengaluru",
            "openTo": ["Hiring"],
            "skills": [],
            "links": {},
            "stats": {"followers": 0, "following": 0, "posts": 0},
        },
    )


@pytest.mark.asyncio
async def test_patch_me_updates_payload(api_user: User) -> None:
    session = FakeSession(api_user)

    async def override_db():
        yield session

    async def override_me():
        return api_user

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = override_me
    token = create_access_token(api_user.id, api_user.role)
    transport = ASGITransport(app=app)
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.patch(
                "/api/users/me",
                json={
                    "name": "Updated Name",
                    "bio": "Updated bio that is still long enough for the validator.",
                    "links": {"linkedin": "https://linkedin.com/in/test"},
                },
                headers={"Authorization": f"Bearer {token}"},
            )
        assert res.status_code == 200
        assert res.json()["name"] == "Updated Name"
        assert res.json()["links"]["linkedin"] == "https://linkedin.com/in/test"
    finally:
        app.dependency_overrides.clear()


@pytest.mark.asyncio
async def test_upload_avatar(api_user: User, tmp_path, monkeypatch) -> None:
    from app.config import settings
    from app.routers import users as users_router

    monkeypatch.setattr(settings, "UPLOAD_DIR", str(tmp_path))

    def _test_avatar_dir():
        d = tmp_path / "avatars"
        d.mkdir(parents=True, exist_ok=True)
        return d

    monkeypatch.setattr(users_router, "_avatar_dir", _test_avatar_dir)

    session = FakeSession(api_user)

    async def override_db():
        yield session

    async def override_me():
        return api_user

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = override_me
    token = create_access_token(api_user.id, api_user.role)
    transport = ASGITransport(app=app)
    png = (
        b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
        b"\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x01"
        b"\x00\x00\x05\x00\x01\r\n-\xdb\x00\x00\x00\x00IEND\xaeB`\x82"
    )
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            res = await client.post(
                "/api/users/me/avatar",
                files={"file": ("avatar.png", io.BytesIO(png), "image/png")},
                headers={"Authorization": f"Bearer {token}"},
            )
        assert res.status_code == 200
        assert "/uploads/avatars/" in res.json()["avatarUrl"]
    finally:
        app.dependency_overrides.clear()
