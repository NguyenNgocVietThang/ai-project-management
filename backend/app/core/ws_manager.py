"""Registry kết nối WebSocket và cầu nối pub/sub Redis cho chat, notification. `publish()` chỉ
gửi qua Redis vì tự broadcast cục bộ sẽ gửi trùng; Redis lỗi thì soft-fail."""
import asyncio
import json
import logging
from typing import Any

from fastapi import WebSocket

from app.core.redis_client import get_redis, get_redis_pubsub

logger = logging.getLogger(__name__)

REDIS_CHANNEL_PREFIX = "ws:"


class ConnectionManager:
    """Registry theo từng tiến trình của các kết nối WebSocket đang hoạt động, nhóm theo một
    tên channel tùy ý (ví dụ "chat:project:7" hoặc "notif:user:42")."""

    def __init__(self) -> None:
        self._channels: dict[str, set[WebSocket]] = {}

    async def connect(self, channel: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._channels.setdefault(channel, set()).add(websocket)

    def disconnect(self, channel: str, websocket: WebSocket) -> None:
        connections = self._channels.get(channel)
        if connections is not None:
            connections.discard(websocket)
            if not connections:
                self._channels.pop(channel, None)

    async def broadcast_local(self, channel: str, payload: dict) -> None:
        """Gửi `payload` tới mọi kết nối trên `channel` CHỈ trong tiến trình NÀY."""
        for websocket in list(self._channels.get(channel, ())):
            try:
                await websocket.send_json(payload)
            except Exception:
                self.disconnect(channel, websocket)


manager = ConnectionManager()


async def publish(channel: str, payload: dict[str, Any]) -> None:
    """Broadcast xuyên tiến trình: publish tới Redis; việc phân phối tới các kết nối
    cục bộ diễn ra qua redis_listener() nhận lại message đó,
    kể cả với các publish trong cùng tiến trình (xem docstring của module)."""
    try:
        await get_redis().publish(f"{REDIS_CHANNEL_PREFIX}{channel}", json.dumps(payload, default=str))
    except Exception:
        logger.warning("ws publish failed for channel %s (redis unavailable?)", channel, exc_info=True)


async def publish_many(messages: list[tuple[str, dict[str, Any]]]) -> None:
    """Publish nhiều message trong một vòng round-trip Redis."""
    if not messages:
        return
    try:
        pipeline = get_redis().pipeline()
        for channel, payload in messages:
            pipeline.publish(
                f"{REDIS_CHANNEL_PREFIX}{channel}", json.dumps(payload, default=str)
            )
        await pipeline.execute()
    except Exception:
        logger.warning(
            "ws batch publish failed for %d channels (redis unavailable?)",
            len(messages),
            exc_info=True,
        )


async def redis_listener() -> None:
    """Task nền: nhận mọi channel ws:* và phát lại tới kết nối cục bộ. Tự retry với backoff khi
    Redis lỗi."""
    delay = 1
    while True:
        try:
            redis = get_redis_pubsub()
            pubsub = redis.pubsub()
            await pubsub.psubscribe(f"{REDIS_CHANNEL_PREFIX}*")
            delay = 1  # kết nối thành công — reset backoff
            try:
                async for message in pubsub.listen():
                    if message["type"] != "pmessage":
                        continue
                    channel = message["channel"]
                    if isinstance(channel, bytes):
                        channel = channel.decode()
                    channel = channel[len(REDIS_CHANNEL_PREFIX):]
                    try:
                        payload = json.loads(message["data"])
                    except (TypeError, ValueError):
                        continue
                    await manager.broadcast_local(channel, payload)
            finally:
                await pubsub.punsubscribe(f"{REDIS_CHANNEL_PREFIX}*")
                await pubsub.aclose()
        except asyncio.CancelledError:
            raise
        except Exception:
            logger.warning("ws redis_listener lost connection, retrying in %ss", delay, exc_info=True)
            await asyncio.sleep(delay)
            delay = min(delay * 2, 30)
