from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from mangum import Mangum
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.routers import api_router
from app.websocket import manager

app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
)

# Create upload directories
_upload_root = Path(settings.UPLOAD_DIR)
_upload_root.mkdir(parents=True, exist_ok=True)
(_upload_root / "avatars").mkdir(parents=True, exist_ok=True)

# Serve uploaded files
app.mount(
    "/uploads",
    StaticFiles(directory=str(_upload_root)),
    name="uploads",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        settings.PUBLIC_SITE_URL,
        "https://bengalurutechcommunity.com",
        "https://www.bengalurutechcommunity.com",
        "https://bengalurutechcommunity.in",
        "https://www.bengalurutechcommunity.in",
        "https://byc.bengaluruhealthcommunity.com",
        "http://localhost:5173",
        "http://localhost:8080",
        "http://localhost:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all API routes
app.include_router(api_router)


@app.get("/")
async def root():
    return {
        "message": "BTC Backend API",
        "status": "running",
    }


def _frontend_redirect(path: str) -> RedirectResponse:
    """Send browser-only SPA paths to the Vercel/static frontend (not this API host)."""
    api_base = settings.API_PUBLIC_URL.rstrip("/")
    front_base = settings.FRONTEND_URL.rstrip("/")
    if not front_base or front_base == api_base:
        raise HTTPException(
            status_code=404,
            detail=(
                "This URL is the API server only. Open admin login on your Vercel frontend, "
                "e.g. https://<your-vercel-app>.vercel.app/admin/login — and set FRONTEND_URL "
                "in backend .env to that host (not the API URL)."
            ),
        )
    return RedirectResponse(f"{front_base}{path}")


@app.get("/admin/login", include_in_schema=False)
async def redirect_admin_login():
    return _frontend_redirect("/admin/login")


@app.get("/login", include_in_schema=False)
async def redirect_public_login():
    return _frontend_redirect("/login")


@app.get("/health")
async def health(db: AsyncSession = Depends(get_db)):
    await db.execute(text("SELECT 1"))
    return {
        "status": "ok",
        "database": "connected",
    }


# -------------------------
# WebSocket Endpoints
# -------------------------

@app.websocket("/ws/notifications")
async def ws_notifications(
    websocket: WebSocket,
    user_id: str = "anonymous",
):
    channel = f"notifications:{user_id}"

    await manager.connect(channel, websocket)

    try:
        while True:
            message = await websocket.receive_text()
            await manager.send(
                channel,
                {"echo": message},
            )
    except WebSocketDisconnect:
        manager.disconnect(channel, websocket)


@app.websocket("/ws/messages")
async def ws_messages(
    websocket: WebSocket,
    conversation_id: str = "general",
):
    channel = f"messages:{conversation_id}"

    await manager.connect(channel, websocket)

    try:
        while True:
            message = await websocket.receive_text()
            await manager.send(
                channel,
                {"echo": message},
            )
    except WebSocketDisconnect:
        manager.disconnect(channel, websocket)


# Lambda Handler
handler = Mangum(app)