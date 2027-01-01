"""Mã hand-off dùng một lần cho redirect OAuth, để token không lộ qua URL, Referer hay access
log. Chỉ SHA-256 của mã được dùng làm key."""
import hashlib
import hmac
import json
import secrets
from typing import Any

from app.core.config import settings
from app.core.redis_client import get_redis
from app.services import security_state_service as durable_state

EXCHANGE_KEY_PREFIX = "auth:oauth_exchange:"
# Đủ dài cho một redirect và một lần tải trang, đủ ngắn để một mã bị lấy từ
# log gần như chắc chắn đã hết hiệu lực.
EXCHANGE_TTL_SECONDS = 120
# Gắn mã với trình duyệt vừa đăng nhập: link mang mã gửi cho người khác thì vô dụng.
EXCHANGE_COOKIE_NAME = "oauth-exchange"


def _digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def _key(code: str) -> str:
    return f"{EXCHANGE_KEY_PREFIX}{_digest(code)}"


def exchange_cookie_kwargs() -> dict[str, Any]:
    return {
        "httponly": True,
        "secure": settings.APP_ENV != "development",
        "samesite": "lax",
        "path": f"{settings.API_V1_PREFIX}/auth",
        "max_age": EXCHANGE_TTL_SECONDS,
    }


async def issue(access_token: str, refresh_token: str) -> tuple[str, str]:
    """Lưu một cặp token, trả về `(mã đổi, bí mật đặt vào cookie của trình duyệt)`. Ném lỗi nếu
    không kết nối được store; không được đặt token vào URL thay thế."""
    code = secrets.token_urlsafe(32)
    browser_secret = secrets.token_urlsafe(32)
    payload = {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "browser": _digest(browser_secret),
    }
    if durable_state.database_enabled():
        await durable_state.put("oauth-exchange", _key(code), payload, EXCHANGE_TTL_SECONDS)
    else:
        await get_redis().set(_key(code), json.dumps(payload), ex=EXCHANGE_TTL_SECONDS)
    return code, browser_secret


async def redeem(code: str, browser_secret: str | None) -> tuple[str, str] | None:
    """Đổi `code` lấy (access_token, refresh_token) cho đúng trình duyệt đã đăng nhập, ngược lại
    None. Đọc-và-xoá là atomic."""
    if not code or not browser_secret:
        return None
    if durable_state.database_enabled():
        payload = await durable_state.take("oauth-exchange", _key(code))
    else:
        raw = await get_redis().getdel(_key(code))
        try:
            payload = json.loads(raw) if raw else None
        except (TypeError, ValueError):
            return None
    if (
        not isinstance(payload, dict)
        or not isinstance(payload.get("access_token"), str)
        or not isinstance(payload.get("refresh_token"), str)
        or not hmac.compare_digest(str(payload.get("browser")), _digest(browser_secret))
    ):
        return None
    return payload["access_token"], payload["refresh_token"]
