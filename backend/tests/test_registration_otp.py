"""Registration OTP flow — unit + HTTP integration (mocked email)."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.config import settings
from app.main import app
from app import registration_otp as otp_mod


@pytest.mark.asyncio
async def test_otp_create_verify_roundtrip() -> None:
    captured: list[str] = []

    async def mock_send(to_email: str, code: str) -> None:
        captured.append(code)

    ok, err = await otp_mod.create_and_send_otp("test@example.com", mock_send)
    assert ok is True
    assert err is None
    assert len(captured) == 1
    assert len(captured[0]) == 6

    ok, err = await otp_mod.verify_otp("test@example.com", captured[0])
    assert ok is True
    assert err is None

    ok, err = await otp_mod.verify_otp("test@example.com", captured[0])
    assert ok is False
    assert err is not None


@pytest.mark.asyncio
async def test_registration_api_send_and_verify(monkeypatch: pytest.MonkeyPatch) -> None:
    sent_codes: list[str] = []

    async def capture_send(_to_email: str, code: str) -> None:
        sent_codes.append(code)

    async def patched_create(email: str, _send_mail) -> tuple[bool, str | None]:
        return await otp_mod.create_and_send_otp(email, capture_send)

    monkeypatch.setattr("app.routers.registration.create_and_send_otp", patched_create)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        send = await client.post("/api/registration/send-otp", json={"email": "e2e@example.com"})
        assert send.status_code == 200
        assert send.json()["ok"] is True

        cooldown = await client.post("/api/registration/send-otp", json={"email": "e2e@example.com"})
        assert cooldown.status_code == 429

        bad = await client.post(
            "/api/registration/verify-otp",
            json={"email": "e2e@example.com", "code": "000000"},
        )
        assert bad.status_code == 400

        assert len(sent_codes) == 1
        good = await client.post(
            "/api/registration/verify-otp",
            json={"email": "e2e@example.com", "code": sent_codes[0]},
        )
        assert good.status_code == 200
        assert good.json()["verified"] is True


class _FakeScalars:
    def __init__(self, rows: list) -> None:
        self._rows = rows

    def all(self) -> list:
        return self._rows


class _FakeResult:
    def __init__(self, row=None, rows=None) -> None:
        self._row = row
        self._rows = rows or []

    def scalar_one_or_none(self):
        return self._row

    def scalars(self) -> _FakeScalars:
        return _FakeScalars(self._rows)


class FakeSession:
    def __init__(self) -> None:
        self.added: list = []
        self.pending_records: list = []

    async def execute(self, _query):
        if self.pending_records:
            return _FakeResult(rows=self.pending_records)
        return _FakeResult(row=None)

    def add(self, obj) -> None:
        self.added.append(obj)

    async def commit(self) -> None:
        return None


async def _fake_db():
    yield FakeSession()


@pytest.mark.asyncio
async def test_registration_submit_after_verify(monkeypatch: pytest.MonkeyPatch) -> None:
    from app.database import get_db

    sent_codes: list[str] = []

    async def capture_send(_to_email: str, code: str) -> None:
        sent_codes.append(code)

    async def patched_create(email: str, _send_mail) -> tuple[bool, str | None]:
        return await otp_mod.create_and_send_otp(email, capture_send)

    monkeypatch.setattr("app.routers.registration.create_and_send_otp", patched_create)
    app.dependency_overrides[get_db] = _fake_db

    transport = ASGITransport(app=app)
    try:
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            await client.post("/api/registration/send-otp", json={"email": "submit@example.com"})
            code = sent_codes[0]
            await client.post("/api/registration/verify-otp", json={"email": "submit@example.com", "code": code})

            submit = await client.post(
                "/api/registration/submit",
                json={
                    "email": "submit@example.com",
                    "name": "Test User",
                    "role": "founder",
                    "location": "Bengaluru",
                    "bio": "Building something meaningful in fintech.",
                    "prof_detail": "CEO at TestCo",
                    "interests": ["Fintech", "SaaS"],
                    "linkedin": True,
                    "github": False,
                },
            )
            assert submit.status_code == 200
            assert submit.json()["application_id"]

            unverified = await client.post(
                "/api/registration/submit",
                json={
                    "email": "other@example.com",
                    "name": "Other User",
                    "role": "founder",
                    "location": "Bengaluru",
                    "bio": "Another bio that is long enough.",
                    "prof_detail": "",
                    "interests": ["AI/ML", "SaaS"],
                    "linkedin": False,
                    "github": False,
                },
            )
            if settings.REGISTRATION_EMAIL_OTP_REQUIRED:
                assert unverified.status_code == 400
            else:
                assert unverified.status_code == 200
                assert unverified.json()["application_id"]
    finally:
        app.dependency_overrides.clear()
