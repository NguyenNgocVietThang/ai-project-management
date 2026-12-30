"""Vé dùng một lần (60 giây) cho WebSocket handshake, để JWT không nằm trên query string và
access log."""
import hashlib
import json
import secrets
from typing import Any

from app.core.redis_client import get_redis
from app.services import security_state_service as durable_state

TICKET_KEY_PREFIX = "auth:ws_ticket:"
# Đủ cho một lần điều hướng và bắt tay, đủ ngắn để vé lọt vào log gần như chắc
# chắn đã chết trước khi ai đó đọc được log.
TICKET_TTL_SECONDS = 60


def _key(ticket: str) -> str:
    return f"{TICKET_KEY_PREFIX}{hashlib.sha256(ticket.encode()).hexdigest()}"


async def issue(user_id: int, auth_version: int) -> str:
    """Cấp một vé cho `user_id`."""
    ticket = secrets.token_urlsafe(32)
    if durable_state.database_enabled():
        await durable_state.put("ws-ticket", _key(ticket),
                                {"user_id": user_id, "auth_version": auth_version},
                                TICKET_TTL_SECONDS)
        return ticket
    await get_redis().set(
        _key(ticket),
        json.dumps({"user_id": user_id, "auth_version": auth_version}),
        ex=TICKET_TTL_SECONDS,
    )
    return ticket


async def redeem(ticket: str) -> dict[str, Any] | None:
    """Trả về payload của vé rồi vô hiệu hoá nó, hoặc None nếu không dùng được. Đọc-và-xoá là
    atomic; fail CLOSED khi store lỗi."""
    if not ticket:
        return None
    if durable_state.database_enabled():
        payload = await durable_state.take("ws-ticket", _key(ticket))
        return payload if isinstance(payload, dict) else None
    raw = await get_redis().getdel(_key(ticket))
    if not raw:
        return None
    try:
        return json.loads(raw)
    except (TypeError, ValueError):
        return None
