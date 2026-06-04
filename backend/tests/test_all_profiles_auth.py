"""Auth for every demo profile: password + email OTP login, /me, refresh (single session)."""

import pytest
from httpx import ASGITransport, AsyncClient

from app.config import settings
from app.main import app
from app.registration_otp import _norm_email
from seeds.seed_data import SEED_USERS, seed_password_for


@pytest.mark.asyncio
async def test_all_profiles_auth(monkeypatch: pytest.MonkeyPatch) -> None:
    codes_by_email: dict[str, str] = {}

    async def capture_send(to_email: str, code: str) -> None:
        codes_by_email[_norm_email(to_email)] = code

    if settings.LOGIN_EMAIL_OTP_ENABLED:
        monkeypatch.setattr("app.routers.auth._send_login_otp_mail", capture_send)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        for u in SEED_USERS:
            email = u["email"]
            pw = seed_password_for(email, u["role"])

            res = await client.post("/api/auth/login", json={"email": email, "password": pw})
            assert res.status_code == 200, f"{email} password: {res.text}"
            token = res.json()["access_token"]
            assert res.json()["user"]["id"] == u["id"]
            assert res.json()["user"]["role"] == u["role"]

            me = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
            assert me.status_code == 200, f"{email} /me: {me.text}"
            assert me.json()["id"] == u["id"]
            assert me.json()["role"] == u["role"]
            assert me.json()["slug"] == u["slug"]

            ref = await client.post("/api/auth/refresh", headers={"Authorization": f"Bearer {token}"})
            assert ref.status_code == 200, email
            new_token = ref.json()["access_token"]
            me2 = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {new_token}"})
            assert me2.status_code == 200 and me2.json()["id"] == u["id"]

            if settings.LOGIN_EMAIL_OTP_ENABLED:
                send = await client.post("/api/auth/send-login-otp", json={"email": email})
                assert send.status_code == 200, f"{email} otp send: {send.text}"
                code = send.json().get("dev_code") or codes_by_email.get(_norm_email(email))
                assert code and len(code) == 6, f"no OTP for {email}"

                verify = await client.post(
                    "/api/auth/verify-login-otp",
                    json={"email": email, "code": code},
                )
                assert verify.status_code == 200, f"{email} otp verify: {verify.text}"
                assert verify.json()["user"]["id"] == u["id"]
                assert verify.json()["user"]["role"] == u["role"]

                otp_token = verify.json()["access_token"]
                me3 = await client.get("/api/auth/me", headers={"Authorization": f"Bearer {otp_token}"})
                assert me3.status_code == 200
                assert me3.json()["slug"] == u["slug"]
