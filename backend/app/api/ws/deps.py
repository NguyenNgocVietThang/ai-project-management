"""Xác thực và giám sát vòng đời WebSocket: vé dùng một lần, kiểm tra lại token và tư cách thành
viên định kỳ."""
import asyncio
import logging
from collections.abc import Awaitable, Callable

from app.core.ws_tickets import redeem as redeem_ticket
from app.db.session import AsyncSessionLocal
from app.models.user import User
from app.services.security_state_service import database_enabled

logger = logging.getLogger(__name__)

# Tần suất một socket đang mở kiểm tra lại xem nó còn được phép mở hay không.
REAUTH_INTERVAL_SECONDS = 60


class WSAuthError(Exception):
    """Ném ra khi một kết nối WebSocket không qua được kiểm tra hợp lệ.
    Bên gọi nên bắt lỗi này và đóng socket với code 4401."""


async def authenticate_ws(ticket: str) -> User:
    """Phân giải vé handshake thành User đang active. Dùng session DB ngắn hạn để socket không
    giữ connection trong pool."""
    payload = await _redeem(ticket)
    if payload is None:
        raise WSAuthError("Invalid or expired connection ticket")

    user_id = payload.get("user_id")
    if not isinstance(user_id, int):
        raise WSAuthError("Invalid connection ticket")

    from app.repositories.user_repository import UserRepository  # tránh circular import

    async with AsyncSessionLocal() as db:
        user = await UserRepository(db).get_by_id(user_id)
        if user is None:
            raise WSAuthError("User not found")
        if payload.get("auth_version") != (user.auth_version or 0):
            raise WSAuthError("Ticket has been invalidated")
        if not user.is_active:
            raise WSAuthError("Inactive user")
        # Tách khỏi session trước khi nó đóng: nơi gọi chỉ đọc các thuộc tính vô
        # hướng, và giữ nó gắn với session đã đóng sẽ gây lỗi lazy-load.
        db.expunge(user)
        return user


async def _redeem(ticket: str) -> dict | None:
    try:
        return await redeem_ticket(ticket)
    except Exception:
        # Fail closed: không có store thì không có cách nào chứng minh bên gọi là ai.
        logger.warning("ws ticket redemption failed (redis unavailable?)", exc_info=True)
        return None


async def enforce_connection_validity(
    websocket,
    user_id: int,
    auth_version: int,
    *,
    still_allowed: Callable[[], Awaitable[bool]] | None = None,
    interval: int = REAUTH_INTERVAL_SECONDS,
) -> None:
    """Watchdog: đóng `websocket` khi nó không còn được phép mở. `still_allowed` là kiểm tra bổ
    sung theo kênh."""
    from app.repositories.user_repository import UserRepository

    while True:
        await asyncio.sleep(interval)
        try:
            async with AsyncSessionLocal() as db:
                user = await UserRepository(db).get_by_id(user_id)
                if user is None or not user.is_active:
                    await _close_unauthorized(websocket, "account is no longer active")
                    return
                if (user.auth_version or 0) != auth_version:
                    await _close_unauthorized(websocket, "session was invalidated")
                    return
            if still_allowed is not None and not await still_allowed():
                await _close_unauthorized(websocket, "access to this channel was revoked")
                return
        except Exception:
            if database_enabled():
                await _close_unauthorized(websocket, "authorization is temporarily unavailable")
                return
            # Một sự cố DB tạm thời không được đăng xuất người dùng; thử lại ở tick kế tiếp.
            logger.warning("ws re-authorisation check failed, will retry", exc_info=True)


async def _close_unauthorized(websocket, reason: str) -> None:
    logger.info("closing websocket: %s", reason)
    try:
        await websocket.close(code=4401)
    except Exception:
        pass  # đã bị phía bên kia đóng
