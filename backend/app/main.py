from pathlib import Path

from fastapi import Depends, FastAPI, WebSocket, WebSocketDisconnect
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