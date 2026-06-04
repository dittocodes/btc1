from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.routers._generic import build_generic_router

router = build_generic_router("/marketplace", "marketplace_products", ["marketplace"])


@router.post("/{external_id}/purchase")
async def purchase(external_id: str, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> dict:
    order = JsonRecord(
        domain="marketplace_orders",
        external_id=f"{external_id}:{me.id}",
        owner_id=me.id,
        payload={"productId": external_id, "buyerId": me.id, "status": "completed"},
    )
    db.merge(order)
    await db.commit()
    return order.payload
