"""Danh sách thu hồi token theo `jti`. Database mode fail closed khi DB lỗi; nhánh Redis
development fail open."""
import logging
import math
import time

from app.core.redis_client import get_redis
from app.services import security_state_service as durable_state

logger = logging.getLogger(__name__)

REVOKED_KEY_PREFIX = "auth:revoked_jti:"


def _key(jti: str) -> str:
    return f"{REVOKED_KEY_PREFIX}{jti}"


def _ttl_seconds(expires_at: int | None) -> int:
    """Số giây mà tombstone phải tồn tại lâu hơn, suy ra từ chính `exp` của token."""
    if not expires_at:
        return 86_400
    # Làm tròn lên để tombstone không hết hạn trước `exp` của JWT.
    remaining = math.ceil(expires_at - time.time())
    return remaining if remaining > 0 else 86_400


async def revoke(jti: str, expires_at: int | None = None) -> bool:
    """Thu hồi token (idempotent). DB lỗi ném 503; nhánh Redis cũ trả False."""
    if not jti:
        return False
    if durable_state.database_enabled():
        await durable_state.put("revocation", _key(jti), {}, _ttl_seconds(expires_at))
        return True
    try:
        await get_redis().set(_key(jti), "1", ex=_ttl_seconds(expires_at))
        return True
    except Exception:
        logger.warning("token revocation failed for jti=%s (redis unavailable?)", jti, exc_info=True)
        return False


async def is_revoked(jti: str | None) -> bool:
    """Tra cứu token đã thu hồi. DB lỗi thì từ chối; nhánh Redis cũ trả False."""
    if not jti:
        return durable_state.database_enabled()
    if durable_state.database_enabled():
        return await durable_state.contains("revocation", _key(jti))
    try:
        return await get_redis().exists(_key(jti)) == 1
    except Exception:
        logger.warning(
            "token revocation lookup failed for jti=%s (redis unavailable?) — "
            "treating the token as valid",
            jti,
            exc_info=True,
        )
        return False


async def claim_revocation(jti: str | None, expires_at: int | None = None) -> bool:
    """Xoay refresh token atomic, đúng một lần; False nếu thiếu hoặc đã dùng. DB lỗi ném 503,
    không được cấp credential mới."""
    if not jti:
        return False
    if durable_state.database_enabled():
        return await durable_state.claim("revocation", _key(jti), _ttl_seconds(expires_at))
    try:
        return bool(await get_redis().set(_key(jti), "1", ex=_ttl_seconds(expires_at), nx=True))
    except Exception:
        logger.warning("Token rotation claim unavailable")
        return False
