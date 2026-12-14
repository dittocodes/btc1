from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.profile_service import apply_profile_update, sync_user_profile_row, sync_user_related_tables
from app.storage import s3_enabled, upload_bytes
from app.schemas import AvatarUploadResponse, ProfileUpdateRequest

router = APIRouter(prefix="/users", tags=["users"])

ALLOWED_AVATAR_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
EXT_BY_TYPE = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}


def _avatar_dir() -> Path:
    root = Path(settings.UPLOAD_DIR) / "avatars"
    root.mkdir(parents=True, exist_ok=True)
    return root


def _public_avatar_url(filename: str) -> str:
    base = settings.API_PUBLIC_URL.rstrip("/")
    return f"{base}/uploads/avatars/{filename}"


@router.get("/linkedin-preview")
async def linkedin_preview(url: str) -> dict:
    """Mock LinkedIn import — replace with scrape/OAuth in production."""
    slug = url.rstrip("/").split("/")[-1] or "professional"
    return {
        "name": slug.replace("-", " ").title(),
        "headline": "Senior professional · Bengaluru",
        "summary": "Experienced builder in the Bengaluru tech ecosystem.",
        "company": "BTC Community",
        "skills": ["Product", "Strategy", "Fintech"],
    }


@router.get("/github-stats")
async def github_stats(username: str) -> dict:
    import httpx

    user = username.lstrip("@")
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            r = await client.get(f"https://api.github.com/users/{user}")
            if r.status_code != 200:
                raise HTTPException(status_code=404, detail="GitHub user not found")
            data = r.json()
            repos_r = await client.get(f"https://api.github.com/users/{user}/repos?sort=stars&per_page=5")
            repos = repos_r.json() if repos_r.status_code == 200 else []
            stars = sum(int(x.get("stargazers_count", 0)) for x in repos) if isinstance(repos, list) else 0
            langs: dict[str, int] = {}
            for repo in repos[:10] if isinstance(repos, list) else []:
                lang = repo.get("language")
                if lang:
                    langs[lang] = langs.get(lang, 0) + 1
            total_lang = sum(langs.values()) or 1
            top_langs = {k: round(v / total_lang * 100) for k, v in sorted(langs.items(), key=lambda x: -x[1])[:3]}
            return {
                "username": user,
                "name": data.get("name") or user,
                "bio": data.get("bio"),
                "public_repos": data.get("public_repos", 0),
                "followers": data.get("followers", 0),
                "stars": stars,
                "top_repos": [{"name": x.get("name"), "stars": x.get("stargazers_count")} for x in repos[:5]],
                "languages": top_langs,
            }
    except HTTPException:
        raise
    except Exception:
        return {
            "username": user,
            "name": user.title(),
            "bio": "Developer on GitHub",
            "public_repos": 12,
            "followers": 48,
            "stars": 120,
            "top_repos": [],
            "languages": {"TypeScript": 40, "Python": 35, "Go": 25},
        }


@router.get("/{slug}")
async def get_user(slug: str, db: AsyncSession = Depends(get_db), _: User = Depends(get_current_user)) -> dict:
    user = (await db.execute(select(User).where(User.slug == slug))).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user.payload


@router.patch("/me", response_model=dict)
async def patch_me(
    body: ProfileUpdateRequest,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    payload = apply_profile_update(me, body)
    await sync_user_profile_row(db, me, payload)
    await sync_user_related_tables(db, me.id, payload)
    await db.commit()
    await db.refresh(me)
    return me.payload


@router.post("/me/avatar", response_model=AvatarUploadResponse)
async def upload_avatar(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> AvatarUploadResponse:
    content_type = file.content_type or ""
    if content_type not in ALLOWED_AVATAR_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Use a JPEG, PNG, WebP, or GIF image.",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty file.")
    if len(data) > settings.MAX_AVATAR_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Image must be under {settings.MAX_AVATAR_BYTES // (1024 * 1024)}MB.",
        )

    ext = EXT_BY_TYPE.get(content_type, ".jpg")
    filename = f"{me.id}{ext}"
    avatar_url: str | None = None
    if s3_enabled():
        avatar_url = await upload_bytes(f"avatars/{filename}", data, content_type)
    if not avatar_url:
        path = _avatar_dir() / filename
        path.write_bytes(data)
        avatar_url = _public_avatar_url(filename)
    me.payload = {**me.payload, "avatarUrl": avatar_url}
    await sync_user_profile_row(db, me, me.payload)
    await db.commit()
    await db.refresh(me)
    return AvatarUploadResponse(avatarUrl=avatar_url)


@router.delete("/me/avatar", response_model=AvatarUploadResponse)
async def remove_avatar(
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> AvatarUploadResponse:
    slug = me.slug or me.id
    fallback = f"https://i.pravatar.cc/150?u={slug}"
    for path in _avatar_dir().glob(f"{me.id}.*"):
        path.unlink(missing_ok=True)
    me.payload = {**me.payload, "avatarUrl": fallback}
    await sync_user_profile_row(db, me, me.payload)
    await db.commit()
    await db.refresh(me)
    return AvatarUploadResponse(avatarUrl=fallback)


@router.get("/me/stats")
async def my_stats(me: User = Depends(get_current_user)) -> dict:
    return {
        "reputation": me.payload.get("reputation", 0),
        "followers": me.payload.get("stats", {}).get("followers", 0),
        "following": me.payload.get("stats", {}).get("following", 0),
        "posts": me.payload.get("stats", {}).get("posts", 0),
    }


@router.post("/reputation")
async def add_reputation(
    body: dict,
    db: AsyncSession = Depends(get_db),
    me: User = Depends(get_current_user),
) -> dict:
    points = int(body.get("points", 0))
    payload = dict(me.payload)
    payload["reputation"] = int(payload.get("reputation", 0)) + points
    me.payload = payload
    await sync_user_profile_row(db, me, payload)
    await db.commit()
    return {"reputation": payload["reputation"], "added": points}
