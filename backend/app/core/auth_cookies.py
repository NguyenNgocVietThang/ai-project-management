"""Cookie phiên do server đặt. refresh/media là httpOnly, path bó hẹp; session chỉ là cờ cho
middleware, không phải credential. `secure` theo APP_ENV vì sau proxy TLS ứng dụng chỉ thấy
http."""
from typing import Any

from fastapi import Request, Response

from app.core.config import settings

REFRESH_COOKIE_NAME = "refresh-token"
MEDIA_COOKIE_NAME = "media-token"
# Không mang bí mật; chỉ để middleware phía frontend biết có phiên hay không.
SESSION_FLAG_COOKIE_NAME = "has-session"

# Client không phải trình duyệt (app Android) tự khai báo bằng header này để nhận refresh
# token trong body thay vì cookie. Xem `is_mobile_client` về lý do header này KHÔNG đủ
# để lộ refresh token cho trình duyệt.
CLIENT_HEADER = "x-client"
MOBILE_CLIENTS = frozenset({"android"})


def _refresh_path() -> str:
    return f"{settings.API_V1_PREFIX}/auth"


def _media_path() -> str:
    return f"{settings.API_V1_PREFIX}/users"


def _base(path: str, max_age: int, *, http_only: bool = True) -> dict[str, Any]:
    return {
        "httponly": http_only,
        "secure": settings.APP_ENV != "development",
        # `lax` chứ không `strict`: `strict` sẽ chặn cookie ở lần điều hướng quay
        # về từ provider OAuth, làm hỏng đăng nhập mạng xã hội.
        "samesite": "lax",
        "path": path,
        "max_age": max_age,
    }


def set_session_cookies(response: Response, refresh_token: str, access_token: str) -> None:
    """Đặt cookie phiên sau khi đăng nhập, refresh, hoặc đổi mã OAuth."""
    access_ttl = settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    response.set_cookie(
        REFRESH_COOKIE_NAME,
        refresh_token,
        **_base(_refresh_path(), settings.REFRESH_TOKEN_EXPIRE_DAYS * 86_400),
    )
    response.set_cookie(
        MEDIA_COOKIE_NAME,
        access_token,
        **_base(_media_path(), access_ttl),
    )
    response.set_cookie(
        SESSION_FLAG_COOKIE_NAME,
        "1",
        **_base("/", settings.REFRESH_TOKEN_EXPIRE_DAYS * 86_400, http_only=False),
    )


def clear_session_cookies(response: Response) -> None:
    response.delete_cookie(REFRESH_COOKIE_NAME, path=_refresh_path())
    response.delete_cookie(MEDIA_COOKIE_NAME, path=_media_path())
    response.delete_cookie(SESSION_FLAG_COOKIE_NAME, path="/")


def read_refresh_token(request: Request, fallback: str | None = None) -> str | None:
    """Refresh token của người gọi: ưu tiên cookie, sau đó tới body."""
    return request.cookies.get(REFRESH_COOKIE_NAME) or fallback


def is_mobile_client(request: Request) -> bool:
    """Request có khai báo là app di động hay không. Header này KHÔNG phải ranh giới tin cậy:
    refresh token đến từ cookie không bao giờ được trả ra body."""
    return request.headers.get(CLIENT_HEADER, "").strip().lower() in MOBILE_CLIENTS
