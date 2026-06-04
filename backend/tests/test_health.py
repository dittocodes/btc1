import pytest
from httpx import ASGITransport, AsyncClient

from app.database import get_db
from app.main import app


class _FakeResult:
    def scalar_one(self) -> int:
        return 1


class _FakeSession:
    async def execute(self, _stmt) -> _FakeResult:
        return _FakeResult()


async def _fake_db():
    yield _FakeSession()


@pytest.mark.asyncio
async def test_health_endpoint() -> None:
    app.dependency_overrides[get_db] = _fake_db
    try:
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/health")
        assert response.status_code == 200
        assert response.json()["status"] == "ok"
    finally:
        app.dependency_overrides.clear()
