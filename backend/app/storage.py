"""Optional S3 upload helper. Falls back to local disk when S3 is not configured."""

from __future__ import annotations

from pathlib import Path

from app.config import settings


def s3_enabled() -> bool:
    return bool(settings.S3_BUCKET and settings.S3_ACCESS_KEY and settings.S3_SECRET_KEY)


async def upload_bytes(key: str, data: bytes, content_type: str) -> str | None:
    """Upload to S3 when configured; returns public URL or None."""
    if not s3_enabled():
        return None
    try:
        import boto3

        client = boto3.client(
            "s3",
            endpoint_url=settings.S3_ENDPOINT,
            aws_access_key_id=settings.S3_ACCESS_KEY,
            aws_secret_access_key=settings.S3_SECRET_KEY,
        )
        client.put_object(Bucket=settings.S3_BUCKET, Key=key, Body=data, ContentType=content_type)
        base = (settings.S3_PUBLIC_BASE_URL or settings.S3_ENDPOINT or "").rstrip("/")
        return f"{base}/{settings.S3_BUCKET}/{key}"
    except Exception:
        return None


def local_path(subdir: str, filename: str) -> Path:
    root = Path(settings.UPLOAD_DIR) / subdir
    root.mkdir(parents=True, exist_ok=True)
    return root / filename
