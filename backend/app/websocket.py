from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self.clients: dict[str, list[WebSocket]] = {}

    async def connect(self, channel: str, ws: WebSocket) -> None:
        await ws.accept()
        self.clients.setdefault(channel, []).append(ws)

    def disconnect(self, channel: str, ws: WebSocket) -> None:
        if channel in self.clients:
            self.clients[channel] = [c for c in self.clients[channel] if c != ws]

    async def send(self, channel: str, payload: dict) -> None:
        for ws in self.clients.get(channel, []):
            await ws.send_json(payload)


manager = ConnectionManager()
