"""Email OTP login — unit + HTTP (mocked email)."""

import pytest
from httpx import ASGITransport, AsyncClient
from app.main import app
from app import registration_otp as otp_mod
from app.models import User
from app.routers.auth import LOGIN_OTP_PURPOSE
from app.security import hash_password


@pytest.mark.asyncio
async def test_login_otp_roundtrip() -> None:
    captured: list[str] = []

    async def mock_send(_to: str, code: str) -> None:
        captured.append(code)

    ok, err = await otp_mod.create_and_send_otp("login@example.com", mock_send, purpose=LOGIN_OTP_PURPOSE)
    assert ok is True
    assert err is None
    assert len(captured[0]) == 6

    ok, err = await otp_mod.verify_otp("login@example.com", captured[0], purpose=LOGIN_OTP_PURPOSE)
    assert ok is True


@pytest.mark.asyncio
async def test_send_login_otp_unknown_email() -> None:
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post("/api/auth/send-login-otp", json={"email": "nobody@example.com"})
        assert res.status_code == 404


class _FakeResult:
    def __init__(self, row=None) -> None:
        self._row = row

    def scalar_one_or_none(self):
        return self._row


class _LoginFakeSession:
    def __init__(self, user: User | None) -> None:
        self._user = user

    async def execute(self, _query):
        return _FakeResult(row=self._user)


@pytest.mark.asyncio
async def test_verify_login_otp_returns_token(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.database import get_db

    sent: list[str] = []
    email = "otp-login-demo@btcdemo.com"

    async def capture_send(_to: str, code: str) -> None:
        sent.append(code)

    mock_user = User(
        slug="otp-login-demo",
        email=email,
        name="OTP Login Demo",
        role="founder",
        status="approved",
        password_hash=hash_password("Demo@BTC2026"),
        payload={
            "id": "u-otp-demo",
            "slug": "otp-login-demo",
            "name": "OTP Login Demo",
            "role": "founder",
            "title": "Demo",
            "avatarUrl": "https://i.pravatar.cc/150?u=otp-login-demo",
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
    mock_user.id = "u-otp-demo"

    async def fake_db():
        yield _LoginFakeSession(mock_user)

    async def patched_create(em: str, _send_mail, *, purpose: str = LOGIN_OTP_PURPOSE) -> tuple[bool, str | None]:
        return await otp_mod.create_and_send_otp(em, capture_send, purpose=purpose)

    monkeypatch.setattr("app.routers.auth.create_and_send_otp", patched_create)
    app.dependency_overrides[get_db] = fake_db

    transport = ASGITransport(app=app)
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            send = await client.post("/api/auth/send-login-otp", json={"email": email})
            assert send.status_code == 200
            assert len(sent) == 1

            bad = await client.post("/api/auth/verify-login-otp", json={"email": email, "code": "000000"})
            assert bad.status_code == 400

            ok = await client.post("/api/auth/verify-login-otp", json={"email": email, "code": sent[0]})
            assert ok.status_code == 200
            body = ok.json()
            assert body["access_token"]
            assert body["user"]["id"] == "u-otp-demo"
    finally:
        app.dependency_overrides.clear()
