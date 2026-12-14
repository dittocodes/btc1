"""Sync user JSON payload with normalized user_profiles row."""

from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import (
    User,
    UserEndorsement,
    UserLink,
    UserOpenTo,
    UserProfile,
    UserProject,
    UserSkill,
)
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
    if "skills" in data:
        payload["skills"] = [{"name": s["name"], "level": s.get("level", 70)} for s in data["skills"]]
    if payload.get("role") == "founder" or user.role == "founder":
        company = payload.get("company") or ""
        startup = dict(payload.get("startup") or {})
        if company:
            startup["name"] = company
        if not startup.get("stage"):
            startup["stage"] = "Pre-seed"
        if startup:
            payload["startup"] = startup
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
    profile.reputation = int(payload.get("reputation") or 0)
    profile.verified = bool(payload.get("verified"))
    profile.stats = payload.get("stats") or {}


def _link_url(platform: str, value: str) -> str:
    if value.startswith("http://") or value.startswith("https://"):
        return value
    if platform == "linkedin":
        return f"https://linkedin.com/in/{value}"
    if platform == "github":
        return f"https://github.com/{value}"
    if platform == "twitter":
        return f"https://twitter.com/{value}"
    return value


async def sync_user_related_tables(db: AsyncSession, user_id: str, payload: dict) -> None:
    await db.execute(delete(UserSkill).where(UserSkill.user_id == user_id))
    await db.execute(delete(UserLink).where(UserLink.user_id == user_id))
    await db.execute(delete(UserOpenTo).where(UserOpenTo.user_id == user_id))
    await db.execute(delete(UserProject).where(UserProject.user_id == user_id))
    await db.execute(delete(UserEndorsement).where(UserEndorsement.user_id == user_id))
    await db.flush()

    for i, skill in enumerate(payload.get("skills") or []):
        if not isinstance(skill, dict) or not skill.get("name"):
            continue
        db.add(
            UserSkill(
                id=f"usk-{user_id}-{i}",
                user_id=user_id,
                name=skill["name"],
                level=int(skill.get("level") or 0),
            )
        )

    links = payload.get("links") or {}
    if isinstance(links, dict):
        for i, (platform, value) in enumerate(links.items()):
            if not value:
                continue
            db.add(
                UserLink(
                    id=f"ulink-{user_id}-{i}",
                    user_id=user_id,
                    platform=platform,
                    url=_link_url(platform, str(value)),
                )
            )

    for i, value in enumerate(payload.get("openTo") or []):
        if not value:
            continue
        db.add(UserOpenTo(id=f"uot-{user_id}-{i}", user_id=user_id, value=str(value)))

    for i, project in enumerate(payload.get("projects") or []):
        if not isinstance(project, dict) or not project.get("name"):
            continue
        db.add(
            UserProject(
                id=f"uprj-{user_id}-{i}",
                user_id=user_id,
                name=project["name"],
                description=project.get("desc"),
                tag=project.get("tag"),
            )
        )

    for i, endorsement in enumerate(payload.get("endorsements") or []):
        if not isinstance(endorsement, dict) or not endorsement.get("text"):
            continue
        db.add(
            UserEndorsement(
                id=f"uend-{user_id}-{i}",
                user_id=user_id,
                from_name=endorsement.get("from") or endorsement.get("from_name") or "Community member",
                from_role=endorsement.get("role") or endorsement.get("from_role"),
                text=endorsement["text"],
            )
        )
