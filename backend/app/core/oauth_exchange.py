"""Mã hand-off dùng một lần cho redirect OAuth, để token không lộ qua URL, Referer hay access
log. Chỉ SHA-256 của mã được dùng làm key."""
import hashlib
import json
import secrets

from app.core.redis_client import get_redis
from app.services import security_state_service as durable_state

EXCHANGE_KEY_PREFIX = "auth:oauth_exchange:"
# Đủ dài cho một redirect và một lần tải trang, đủ ngắn để một mã bị lấy từ
# log gần như chắc chắn đã hết hiệu lực.
EXCHANGE_TTL_SECONDS = 120


def _key(code: str) -> str:
    return f"{EXCHANGE_KEY_PREFIX}{hashlib.sha256(code.encode()).hexdigest()}"


async def issue(access_token: str, refresh_token: str) -> str:
    """Lưu một cặp token và trả về mã đổi. Ném lỗi nếu không kết nối được store; không được đặt
    token vào URL thay thế."""
    code = secrets.token_urlsafe(32)
    if durable_state.database_enabled():
        await durable_state.put("oauth-exchange", _key(code),
                                {"access_token": access_token, "refresh_token": refresh_token},
                                EXCHANGE_TTL_SECONDS)
        return code
    await get_redis().set(
        _key(code),
        json.dumps({"access_token": access_token, "refresh_token": refresh_token}),
        ex=EXCHANGE_TTL_SECONDS,
    )
    return code


async def redeem(code: str) -> tuple[str, str] | None:
    """Đổi `code` lấy (access_token, refresh_token), hoặc None nếu không hợp lệ. Đọc-và-xoá là
    atomic."""
    if not code:
        return None
    if durable_state.database_enabled():
        payload = await durable_state.take("oauth-exchange", _key(code))
        if (not isinstance(payload, dict) or not isinstance(payload.get("access_token"), str)
                or not isinstance(payload.get("refresh_token"), str)):
            return None
        return payload["access_token"], payload["refresh_token"]
    raw = await get_redis().getdel(_key(code))
    if not raw:
        return None
    try:
        payload = json.loads(raw)
        return payload["access_token"], payload["refresh_token"]
    except (TypeError, ValueError, KeyError):
        return None
