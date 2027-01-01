from typing import Annotated
from urllib.parse import urlsplit

from fastapi import Depends, Request
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.auth_cookies import MEDIA_COOKIE_NAME
from app.core.config import settings
from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import decode_token
from app.core.token_revocation import is_revoked
from app.db.session import get_db
from app.models.user import User

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")


async def _user_from_token(token: str, db: AsyncSession) -> User:
    """Phân giải và xác thực một bearer token thành một User đang tồn tại và active."""
    credentials_exception = UnauthorizedException("Could not validate credentials")

    payload = decode_token(token)
    if payload is None or payload.get("type") != "access":
        raise credentials_exception

    # Tra danh sách thu hồi theo `jti`; nếu không, logout không kết thúc phiên cho tới khi
    # token hết hạn.
    if await is_revoked(payload.get("jti")):
        raise credentials_exception

    user_id: str | None = payload.get("sub")
    if user_id is None:
        raise credentials_exception

    try:
        user_id_int = int(user_id)
    except (TypeError, ValueError):
        raise credentials_exception

    # Import tại đây để tránh circular import
    from app.repositories.user_repository import UserRepository
    repo = UserRepository(db)
    user = await repo.get_by_id(user_id_int)
    if user is None:
        raise credentials_exception
    if payload.get("ver", 0) != (user.auth_version or 0):
        raise credentials_exception
    if not user.is_active:
        raise ForbiddenException("Inactive user")
    return user


async def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    """Dependency: Lấy user đã xác thực hiện tại từ Authorization header."""
    return await _user_from_token(token, db)


async def get_current_user_media(
    request: Request,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User:
    """Xác thực cho các route mà trình duyệt tự fetch (<img src>, <a href>), chấp nhận thêm
    cookie media. Chỉ dùng cho GET chỉ đọc để tránh CSRF."""
    token: str | None = None
    authorization = request.headers.get("authorization", "")
    if authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not token:
        token = request.cookies.get(MEDIA_COOKIE_NAME)
    if not token:
        raise UnauthorizedException("Could not validate credentials")
    return await _user_from_token(token, db)


async def get_current_verified_user(current_user: "CurrentUser") -> User:
    """Yêu cầu địa chỉ email đã được xác nhận."""
    if not current_user.email_verified:
        raise ForbiddenException(
            "Please verify your email address before performing this action"
        )
    return current_user


_optional_bearer = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)


async def get_current_user_if_any(
    token: Annotated[str | None, Depends(_optional_bearer)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> User | None:
    """Người đang đăng nhập nếu access token còn dùng được; None thay vì 401 khi không."""
    if not token:
        return None
    try:
        return await _user_from_token(token, db)
    except (UnauthorizedException, ForbiddenException):
        return None


def require_trusted_origin(request: Request) -> None:
    """Chặn trang lạ tạo, đổi hay hủy phiên trong trình duyệt người khác (CSRF đăng nhập). Trình
    duyệt luôn gửi `Origin` ở POST; app di động và công cụ dòng lệnh không gửi."""
    origin = request.headers.get("origin")
    if origin is None or origin == settings.FRONTEND_URL.rstrip("/") or origin in settings.CORS_ORIGINS:
        return
    # Trang do chính máy chủ này phục vụ, ví dụ Swagger UI khi phát triển.
    if urlsplit(origin).netloc == request.headers.get("host"):
        return
    raise ForbiddenException("Cross-site request refused")


CurrentUser = Annotated[User, Depends(get_current_user)]
OptionalCurrentUser = Annotated[User | None, Depends(get_current_user_if_any)]
CurrentMediaUser = Annotated[User, Depends(get_current_user_media)]
CurrentVerifiedUser = Annotated[User, Depends(get_current_verified_user)]


async def get_current_active_superuser(current_user: CurrentUser) -> User:
    """Dependency: Yêu cầu user hiện tại phải là superuser (bỏ qua mọi kiểm tra RBAC)."""
    if not current_user.is_superuser:
        raise ForbiddenException("Superuser privileges required")
    return current_user


def require_roles(*roles: str):
    """Dependency factory: Yêu cầu user có một trong các role được chỉ định."""
    async def role_checker(current_user: CurrentUser) -> User:
        if current_user.is_superuser:
            return current_user
        user_roles = {r.name for r in current_user.roles}
        if not user_roles.intersection(roles):
            raise ForbiddenException(f"Required roles: {list(roles)}")
        return current_user
    return role_checker


def require_permissions(*permissions: str):
    """Dependency factory: Yêu cầu user nắm giữ một trong các permission "resource:action" đã cho
    (qua bất kỳ role nào của họ)."""
    async def permission_checker(current_user: CurrentUser) -> User:
        if current_user.is_superuser:
            return current_user
        user_permissions = {
            f"{p.resource}:{p.action}"
            for role in current_user.roles
            for p in role.permissions
        }
        if not user_permissions.intersection(permissions):
            raise ForbiddenException(f"Required permissions: {list(permissions)}")
        return current_user
    return permission_checker
