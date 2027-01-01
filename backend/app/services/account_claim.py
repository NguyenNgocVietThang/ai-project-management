"""Chủ thật của địa chỉ email nhận một tài khoản chưa xác minh."""
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog
from app.models.user import User
from app.services.device_service import DeviceService


async def evict_prior_holder(db: AsyncSession, user: User) -> None:
    """Gọi khi người đang thao tác chứng minh sở hữu email (Google đã xác minh, hoặc link đặt lại
    tới hộp thư) mà tài khoản chưa xác minh: người tạo tài khoản chưa chứng minh được gì, nên hủy
    mọi đường vào họ còn giữ. Nơi gọi phải khóa dòng user trước."""
    user.hashed_password = None
    user.google_id = None
    user.auth_version = (user.auth_version or 0) + 1
    user.password_reset_token_hash = None
    user.password_reset_expires_at = None
    user.email_verification_token_hash = None
    user.email_verification_expires_at = None
    user.email_verified = True
    await DeviceService(db).revoke_all(user.id)
    db.add(
        AuditLog(
            user_id=user.id,
            action="EVICT_PRIOR_HOLDER",
            entity_type="User",
            entity_id=user.id,
            description="Email ownership proven; access held by the account creator revoked",
        )
    )
