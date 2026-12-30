"""Store phía server cho `state` của OAuth, ràng buộc theo trình duyệt và PKCE (chống login
CSRF). State dùng một lần; cố tình fail CLOSED khi store lỗi."""
import hashlib
import json
import secrets
from base64 import urlsafe_b64encode
from typing import Any

from app.core.config import settings
from app.core.redis_client import get_redis
from app.services import security_state_service as durable_state

STATE_KEY_PREFIX = "auth:oauth_state:"
# Đủ dài cho một vòng chuyển hướng tới provider kèm màn hình chọn tài khoản,
# đủ ngắn để một state bị rò rỉ nhanh chóng trở nên vô dụng.
STATE_TTL_SECONDS = 15 * 60
# Tên cookie mang bí mật ràng buộc luồng với trình duyệt đã khởi tạo nó.
STATE_COOKIE_NAME = "oauth_state"


def _key(state: str, browser_secret: str) -> str:
    """Key dẫn xuất từ CẢ state lẫn bí mật trong cookie, nên chỉ biết `state` thì không thể tiêu
    huỷ luồng của nạn nhân."""
    material = f"{state}:{browser_secret}".encode()
    return f"{STATE_KEY_PREFIX}{hashlib.sha256(material).hexdigest()}"


def new_code_verifier() -> str:
    """Code verifier cho PKCE (RFC 7636) — 43..128 ký tự unreserved."""
    return secrets.token_urlsafe(64)


def code_challenge_for(verifier: str) -> str:
    """Challenge S256 tương ứng với `verifier`."""
    digest = hashlib.sha256(verifier.encode("ascii")).digest()
    return urlsafe_b64encode(digest).rstrip(b"=").decode("ascii")


async def issue(payload: dict[str, Any]) -> tuple[str, str]:
    """Lưu `payload` và trả về `(state, browser_secret)`. Ném lỗi nếu không kết nối được store;
    nơi gọi không được bỏ qua."""
    state = secrets.token_urlsafe(32)
    browser_secret = secrets.token_urlsafe(32)
    if durable_state.database_enabled():
        await durable_state.put("oauth-state", _key(state, browser_secret), payload, STATE_TTL_SECONDS)
        return state, browser_secret
    await get_redis().set(
        _key(state, browser_secret),
        json.dumps(payload),
        ex=STATE_TTL_SECONDS,
    )
    return state, browser_secret


async def consume(state: str, browser_secret: str | None) -> dict[str, Any] | None:
    """Trả về payload cho `state` rồi vô hiệu hoá nó, hoặc None nếu không hợp lệ. Đọc-và-xoá là
    atomic."""
    if not state or not browser_secret:
        return None
    if durable_state.database_enabled():
        payload = await durable_state.take("oauth-state", _key(state, browser_secret))
        return payload if isinstance(payload, dict) else None
    raw = await get_redis().getdel(_key(state, browser_secret))
    if not raw:
        return None
    try:
        return json.loads(raw)
    except (TypeError, ValueError):
        return None


def state_cookie_kwargs() -> dict[str, Any]:
    """Thuộc tính cookie ràng buộc luồng OAuth. `lax` vì `strict` sẽ chặn cookie khi provider
    chuyển hướng về."""
    return {
        "httponly": True,
        "secure": settings.APP_ENV != "development",
        "samesite": "lax",
        "path": f"{settings.API_V1_PREFIX}/oauth",
        "max_age": STATE_TTL_SECONDS,
    }


def state_cookie_path() -> str:
    return f"{settings.API_V1_PREFIX}/oauth"
