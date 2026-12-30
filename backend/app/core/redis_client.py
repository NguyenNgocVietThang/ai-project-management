"""Redis client async, khởi tạo lazy, dùng chung toàn tiến trình — được chia sẻ bởi cầu nối
pub/sub của ws_manager.py."""
from redis.asyncio import Redis

from app.core.config import settings

# Mọi nơi gọi Redis đều soft-fail (thu hồi token, khoá đăng nhập, vé WebSocket, pub/sub) nên
# cần timeout ngắn; nếu không một Redis treo sẽ làm treo mọi lần đăng nhập.
CONNECT_TIMEOUT_SECONDS = 2
OPERATION_TIMEOUT_SECONDS = 2

_redis: Redis | None = None
_redis_pubsub: Redis | None = None


def get_redis() -> Redis:
    global _redis
    if _redis is None:
        _redis = Redis.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            socket_connect_timeout=CONNECT_TIMEOUT_SECONDS,
            socket_timeout=OPERATION_TIMEOUT_SECONDS,
        )
    return _redis


def get_redis_pubsub() -> Redis:
    """Client riêng cho `pubsub.listen()`: socket này block vô thời hạn nên không dùng chung
    timeout 2s của get_redis()."""
    global _redis_pubsub
    if _redis_pubsub is None:
        _redis_pubsub = Redis.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            socket_connect_timeout=CONNECT_TIMEOUT_SECONDS,
        )
    return _redis_pubsub


async def close_redis() -> None:
    global _redis, _redis_pubsub
    if _redis is not None:
        await _redis.aclose()
        _redis = None
    if _redis_pubsub is not None:
        await _redis_pubsub.aclose()
        _redis_pubsub = None
