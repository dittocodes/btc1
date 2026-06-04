from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.routers._generic import build_generic_router

router = build_generic_router("/fund/panels", "fund_panels", ["fund"])


@router.post("/{external_id}/nda")
async def sign_nda(external_id: str, db: AsyncSession = Depends(get_db), me: User = Depends(get_current_user)) -> dict:
    rec = JsonRecord(
        domain="fund_ndas",
        external_id=f"{external_id}:{me.id}",
        owner_id=me.id,
        payload={"panelId": external_id, "investorId": me.id, "status": "signed"},
    )
    db.merge(rec)
    await db.commit()
    return rec.payload


@router.get("/{external_id}/deck")
async def get_deck(external_id: str, _: User = Depends(get_current_user)) -> dict:
    return {"panelId": external_id, "deck_url": f"/protected/decks/{external_id}.pdf"}
