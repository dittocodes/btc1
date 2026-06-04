"""Sync user JSON payload with normalized user_profiles row."""

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import User, UserProfile
from app.schemas import ProfileUpdateRequest


def apply_profile_update(user: User, body: ProfileUpdateRequest) -> dict:
    data = body.model_dump(exclude_unset=True)
    links = data.pop("links", None)
    payload = {**user.payload, **data}
    if links is not None:
        link_data = links if isinstance(links, dict) else links.model_dump(exclude_unset=True)
        existing_links = dict(payload.get("links") or {})
        for key, value in link_data.items():
            if value is None or value == "":
                existing_links.pop(key, None)
            else:
                existing_links[key] = value
        payload["links"] = existing_links
    if "openTo" in data:
        payload["openTo"] = data["openTo"]
    user.payload = payload
    if body.name is not None:
        user.name = body.name
    return payload


async def sync_user_profile_row(db: AsyncSession, user: User, payload: dict) -> None:
    profile = (
        await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    ).scalar_one_or_none()
    if not profile:
        profile = UserProfile(user_id=user.id)
        db.add(profile)
    profile.title = payload.get("title")
    profile.company = payload.get("company")
    profile.bio = payload.get("bio")
    profile.location = payload.get("location")
    profile.avatar_url = payload.get("avatarUrl")
    profile.cover_gradient = payload.get("coverGradient")
