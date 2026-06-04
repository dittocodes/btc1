from fastapi import APIRouter, Depends, Query
from sqlalchemy import or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
async def search(
    q: str = Query(min_length=1),
    db: AsyncSession = Depends(get_db),
    _: User = Depends(get_current_user),
) -> dict:
    stmt = select(JsonRecord).where(
        JsonRecord.is_deleted.is_(False),
        or_(JsonRecord.title.ilike(f"%{q}%"), JsonRecord.content.ilike(f"%{q}%")),
    )
    rows = (await db.execute(stmt.limit(200))).scalars().all()
    grouped = {
        "users": [],
        "events": [],
        "listings": [],
        "threads": [],
        "products": [],
        "mentors": [],
    }
    user_rows = (
        await db.execute(
            select(User).where(
                or_(User.name.ilike(f"%{q}%"), User.slug.ilike(f"%{q}%"), User.email.ilike(f"%{q}%"))
            ).limit(20)
        )
    ).scalars().all()
    grouped["users"] = [u.payload for u in user_rows]

    for row in rows:
        if row.domain == "events":
            grouped["events"].append(row.payload)
        elif row.domain == "talent":
            grouped["listings"].append(row.payload)
        elif row.domain == "forum_threads":
            grouped["threads"].append(row.payload)
        elif row.domain == "marketplace_products":
            grouped["products"].append(row.payload)
        elif row.domain == "mentors":
            grouped["mentors"].append(row.payload)
    return grouped
