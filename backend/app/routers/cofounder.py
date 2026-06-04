from fastapi import Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import JsonRecord, User
from app.routers._generic import build_generic_router

router = build_generic_router("/cofounder/matches", "cofounder_matches", ["cofounder"])


@router.post("/{external_id}/skip", status_code=204)
async def skip_match(
    external_id: str,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> None:
    row = JsonRecord(
        domain="cofounder_actions",
        external_id=f"skip:{me.id}:{external_id}",
        owner_id=me.id,
        payload={"action": "skip", "matchId": external_id, "userId": me.id},
    )
    db.add(row)
    await db.commit()
    return None


@router.post("/{external_id}/match", status_code=204)
async def match_profile(
    external_id: str,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> None:
    row = JsonRecord(
        domain="cofounder_actions",
        external_id=f"match:{me.id}:{external_id}",
        owner_id=me.id,
        payload={"action": "match", "matchId": external_id, "userId": me.id},
    )
    db.add(row)
    await db.commit()
    return None
