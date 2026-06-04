from pathlib import Path
import re

from sqlalchemy import func, select

from app.database import AsyncSessionLocal, engine
from app.models import (
    ApprovalItem,
    Channel,
    CofounderMatch,
    Event,
    FundPanel,
    JsonRecord,
    Listing,
    Mentor,
    Notification,
    Product,
    User,
)


MOCKS_DIR = Path(__file__).resolve().parents[2] / "src" / "mocks"


def rough_count_objects(ts_text: str) -> int:
    return len(re.findall(r"\{\s*id:\s*\"[^\"]+\"", ts_text))


async def run() -> None:
    async with AsyncSessionLocal() as db:
        users_db = (await db.execute(select(func.count()).select_from(User))).scalar_one()
        json_db = (await db.execute(select(func.count()).select_from(JsonRecord))).scalar_one()
        normalized_counts = {
            "listings": (await db.execute(select(func.count()).select_from(Listing))).scalar_one(),
            "events": (await db.execute(select(func.count()).select_from(Event))).scalar_one(),
            "channels": (await db.execute(select(func.count()).select_from(Channel))).scalar_one(),
            "fund_panels": (await db.execute(select(func.count()).select_from(FundPanel))).scalar_one(),
            "mentors": (await db.execute(select(func.count()).select_from(Mentor))).scalar_one(),
            "cofounder_matches": (await db.execute(select(func.count()).select_from(CofounderMatch))).scalar_one(),
            "products": (await db.execute(select(func.count()).select_from(Product))).scalar_one(),
            "notifications": (await db.execute(select(func.count()).select_from(Notification))).scalar_one(),
            "approval_items": (await db.execute(select(func.count()).select_from(ApprovalItem))).scalar_one(),
        }

    mock_counts = {}
    for file in MOCKS_DIR.glob("*.ts"):
        text = file.read_text(encoding="utf-8")
        mock_counts[file.name] = rough_count_objects(text)

    print("=== Parity Snapshot ===")
    print(f"db.users={users_db}")
    print(f"db.json_records={json_db}")
    for table_name, count in sorted(normalized_counts.items()):
        print(f"db.{table_name}={count}")
    for k, v in sorted(mock_counts.items()):
        print(f"mock.{k}~{v}")
    await engine.dispose()


if __name__ == "__main__":
    import asyncio

    asyncio.run(run())
