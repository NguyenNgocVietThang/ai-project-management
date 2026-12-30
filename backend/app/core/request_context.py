"""Context theo từng request mà code ở tầng service cần nhưng không được truyền xuống cho nó."""
from contextvars import ContextVar

from fastapi import Request

# audit_logs.ip_address là String(45): đủ cho một địa chỉ IPv6 kèm scope id.
MAX_IP_LENGTH = 45

_client_ip: ContextVar[str | None] = ContextVar("client_ip", default=None)

# Dự án của request hiện tại, do get_project_context() đặt (app/services/phase2_common.py)
# và đọc khi INSERT AuditLog, để audit_logs có project_id mà không phải truyền tham số qua
# từng lời gọi.
_project_id: ContextVar[int | None] = ContextVar("project_id", default=None)


def set_client_ip(value: str | None) -> None:
    _client_ip.set(value)


def get_client_ip() -> str | None:
    return _client_ip.get()


def set_current_project_id(value: int | None) -> None:
    _project_id.set(value)


def get_current_project_id() -> int | None:
    """Dự án của request hiện tại, hoặc None với thao tác không thuộc dự án nào
    (quản trị người dùng, vai trò) và với code chạy ngoài request (Celery, seed)."""
    return _project_id.get()


def resolve_client_ip(request: Request, *, trust_proxy_headers: bool) -> str | None:
    """Địa chỉ của caller. Chỉ tin X-Forwarded-For khi bật TRUST_PROXY_HEADERS, vì client giả mạo
    được header này."""
    if trust_proxy_headers:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            # Mục ngoài cùng bên trái là client gốc; phần còn lại là các chặng proxy.
            return forwarded.split(",")[0].strip()[:MAX_IP_LENGTH] or None
    if request.client is not None:
        return request.client.host[:MAX_IP_LENGTH]
    return None
