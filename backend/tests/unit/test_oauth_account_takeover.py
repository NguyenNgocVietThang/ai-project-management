"""Gộp tài khoản qua OAuth phải dựa vào khẳng định của provider, không phải chuỗi email."""
from datetime import UTC, datetime, timedelta
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch
from urllib.parse import parse_qs, urlsplit

import pytest
from sqlalchemy import select, update

import app.db.base  # noqa: F401 - đăng ký các quan hệ SQLAlchemy
from app.core.config import settings
from app.core.exceptions import BadRequestException, ConflictException, UnauthorizedException
from app.core.oauth_state_store import STATE_COOKIE_NAME
from app.core.security import hash_password
from app.models.device_token import DeviceToken
from app.models.user import User
from app.schemas.auth import ResetPasswordRequest
from app.schemas.device import DeviceRegisterRequest
from app.schemas.user import ChangePasswordRequest, DeleteAccountRequest
from app.services.auth_service import AuthService
from app.services.device_service import DeviceService
from app.services.oauth_service import OAuthService
from app.services.user_service import UserService


def _service_with_existing(existing: User | None) -> OAuthService:
    service = OAuthService(AsyncMock())

    async def create_user(user):
        user.id = 99
        return user

    service.users = SimpleNamespace(
        get_by_google_id=AsyncMock(return_value=None),
        get_by_email=AsyncMock(return_value=existing),
        get_by_username=AsyncMock(return_value=None),
        create=AsyncMock(side_effect=create_user),
    )
    return service


def _victim() -> User:
    return User(
        email="admin@company.com",
        username="admin",
        full_name="Admin",
        hashed_password="hashed",
        email_verified=True,
    )


@pytest.mark.asyncio
async def test_unverified_provider_email_cannot_take_over_a_local_account():
    victim = _victim()
    service = _service_with_existing(victim)

    with pytest.raises(ConflictException):
        await service._get_or_create_social_user(
            email="admin@company.com",
            full_name="Attacker",
            avatar_url=None,
            provider="google",
            provider_id="attacker-identity",
            email_provider_verified=False,
        )

    assert victim.google_id is None, "identity của kẻ tấn công không được gắn vào tài khoản nạn nhân"


@pytest.mark.asyncio
async def test_new_account_from_unverified_email_is_not_marked_verified():
    service = _service_with_existing(None)

    user = await service._get_or_create_social_user(
        email="someone@example.com",
        full_name="Someone",
        avatar_url=None,
        provider="google",
        provider_id="g-1",
        email_provider_verified=False,
    )

    assert user.email_verified is False


@pytest.mark.asyncio
async def test_identity_without_email_is_never_treated_as_verified():
    service = _service_with_existing(None)

    user = await service._get_or_create_social_user(
        email=None,
        full_name="No Email",
        avatar_url=None,
        provider="google",
        provider_id="g-2",
        email_provider_verified=True,
    )

    assert user.email_verified is False
    # .invalid là TLD được dành riêng, không bao giờ phân giải được — khác với một
    # tên miền trông như thật mà người khác có thể đăng ký.
    assert user.email.endswith("@social.invalid")


@pytest.mark.asyncio
async def test_google_profile_carries_the_verified_flag_through():
    """Cờ này bị bỏ qua trước đây; kiểm tra nó thực sự được đọc từ userinfo."""
    import httpx

    service = OAuthService(AsyncMock())
    captured = {}

    class FakeResponse:
        def __init__(self, payload):
            self.status_code = 200
            self._payload = payload

        def json(self):
            return self._payload

    class FakeClient:
        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def post(self, *args, **kwargs):
            return FakeResponse({"access_token": "tok"})

        async def get(self, *args, **kwargs):
            return FakeResponse(captured["profile"])

    captured["profile"] = {"id": "g1", "email": "a@b.com", "verified_email": True, "name": "A"}
    original = httpx.AsyncClient
    httpx.AsyncClient = lambda *a, **k: FakeClient()
    try:
        info = await service.fetch_google_user("code")
        assert info["email_verified"] is True

        captured["profile"] = {"id": "g1", "email": "a@b.com", "verified_email": False, "name": "A"}
        info = await service.fetch_google_user("code")
        assert info["email_verified"] is False

        # Cờ vắng mặt phải được hiểu là chưa xác minh, không phải đã xác minh.
        captured["profile"] = {"id": "g1", "email": "a@b.com", "name": "A"}
        info = await service.fetch_google_user("code")
        assert info["email_verified"] is False
    finally:
        httpx.AsyncClient = original


# Liên kết theo email vào tài khoản CHƯA xác minh: người tạo tài khoản chưa chứng minh được gì,
# người vừa đăng nhập Google thì đã chứng minh. Người tạo trước không được giữ lại đường vào nào.

PRIOR_PASSWORD = "PriorPassword123"


class FakeRedis:
    def __init__(self):
        self.store: dict[str, str] = {}

    async def set(self, key, value, ex=None):
        self.store[key] = value

    async def getdel(self, key):
        return self.store.pop(key, None)


async def _account(session, make_user, *, verified: bool, password: str | None):
    """Tài khoản có sẵn cùng phiên đăng nhập và điện thoại nhận push của người tạo nó."""
    user = await make_user(email="owner@example.com", verified=verified)
    user.hashed_password = hash_password(password) if password else None
    user.password_reset_token_hash = "pending-reset-hash"
    user.password_reset_expires_at = datetime.now(UTC) + timedelta(hours=1)
    device = DeviceToken(token="prior-phone", user_id=user.id, last_seen_at=datetime.now(UTC))
    session.add(device)
    if password is None:
        # Người tạo chỉ dùng Google của họ, provider chưa xác minh địa chỉ này.
        user.google_id, user.auth_provider = "prior-google", "google"
    await session.flush()
    return user, device, AuthService(session).issue_tokens(user)


async def _sign_in_with_google(session) -> User:
    return await OAuthService(session)._get_or_create_social_user(
        email="owner@example.com",
        full_name="Owner",
        avatar_url=None,
        provider="google",
        provider_id="owner-google",
        email_provider_verified=True,
    )


@pytest.mark.parametrize("password", [PRIOR_PASSWORD, None], ids=["password", "social-only"])
@pytest.mark.asyncio
async def test_google_sign_in_evicts_whoever_created_an_unverified_account(
    client, session, make_user, password
):
    user, device, prior = await _account(session, make_user, verified=False, password=password)

    linked = await _sign_in_with_google(session)

    assert linked.id == user.id
    assert (linked.google_id, linked.email_verified) == ("owner-google", True)
    assert linked.hashed_password is None
    assert linked.password_reset_token_hash is None
    me = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {prior.access_token}"}
    )
    assert me.status_code == 401
    with pytest.raises(UnauthorizedException):
        await AuthService(session).refresh(prior.refresh_token)
    if password:
        with pytest.raises((BadRequestException, UnauthorizedException)):
            await AuthService(session).authenticate("owner@example.com", password)
    await session.refresh(device)
    assert device.revoked_at is not None


@pytest.mark.asyncio
async def test_google_sign_in_leaves_a_verified_account_and_its_sessions_alone(
    client, session, make_user
):
    _, device, prior = await _account(session, make_user, verified=True, password=PRIOR_PASSWORD)

    linked = await _sign_in_with_google(session)

    assert linked.google_id == "owner-google"
    me = await client.get(
        "/api/v1/auth/me", headers={"Authorization": f"Bearer {prior.access_token}"}
    )
    assert me.status_code == 200
    assert (await AuthService(session).authenticate("owner@example.com", PRIOR_PASSWORD)).id == linked.id
    await session.refresh(device)
    assert device.revoked_at is None


@pytest.mark.asyncio
async def test_link_flow_started_before_the_eviction_cannot_attach_another_google(
    as_user, session, make_user, monkeypatch
):
    user, _, _ = await _account(session, make_user, verified=False, password=PRIOR_PASSWORD)
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "test-client")
    monkeypatch.setattr(
        OAuthService,
        "fetch_provider_user",
        AsyncMock(
            return_value={"id": "prior-google", "email": "prior@example.com", "email_verified": True}
        ),
    )
    with patch("app.core.oauth_state_store.get_redis", return_value=FakeRedis()):
        async with as_user(user) as client:
            # Người tạo tài khoản mở luồng liên kết nhưng chưa bấm đồng ý ở Google.
            started = await client.post("/api/v1/users/me/linked-accounts/google/connect")
            assert started.status_code == 200
            url = started.json()["authorization_url"]
            state = parse_qs(urlsplit(url).query)["state"][0]
            secret = started.cookies[STATE_COOKIE_NAME]

            await _sign_in_with_google(session)

            finished = await client.get(
                "/api/v1/oauth/google/callback",
                params={"code": "prior-code", "state": state},
                headers={"Cookie": f"{STATE_COOKIE_NAME}={secret}"},
            )

    assert "error=" in finished.headers["location"]
    await session.refresh(user)
    assert user.google_id == "owner-google"


@pytest.mark.asyncio
async def test_password_change_is_refused_when_the_session_was_revoked_meanwhile(
    session, make_user
):
    """Request đã qua xác thực rồi phiên mới bị thu hồi: không được đặt mật khẩu nữa."""
    user, _, _ = await _account(session, make_user, verified=False, password=None)
    # synchronize_session=False giữ nguyên đối tượng cũ, như một request song song đang cầm nó.
    await session.execute(
        update(User)
        .where(User.id == user.id)
        .values(auth_version=1)
        .execution_options(synchronize_session=False)
    )

    with pytest.raises(UnauthorizedException):
        await UserService(session, AsyncMock()).change_password(
            user, ChangePasswordRequest(new_password="LaterPassword456")
        )


async def _reset_password(session, user, new_password: str) -> None:
    """Đi đúng đường người dùng đi: token lấy từ hộp thư, rồi đặt mật khẩu mới."""
    raw_token = "token-from-the-mailbox"
    user.password_reset_token_hash = AuthService._hash_reset_token(raw_token)
    user.password_reset_expires_at = datetime.now(UTC) + timedelta(hours=1)
    await session.flush()
    await AuthService(session).reset_password(
        ResetPasswordRequest(token=raw_token, new_password=new_password)
    )


@pytest.mark.asyncio
async def test_password_reset_on_an_unverified_account_evicts_whoever_created_it(
    session, make_user
):
    user, device, prior = await _account(session, make_user, verified=False, password=PRIOR_PASSWORD)
    user.google_id = "prior-google"
    await session.flush()

    await _reset_password(session, user, "OwnerPassword456")

    assert (user.google_id, user.email_verified) == (None, True)
    with pytest.raises(UnauthorizedException):
        await AuthService(session).refresh(prior.refresh_token)
    await session.refresh(device)
    assert device.revoked_at is not None
    # Mật khẩu chủ thật vừa đặt phải còn nguyên sau khi họ đăng nhập Google.
    await _sign_in_with_google(session)
    assert (await AuthService(session).authenticate("owner@example.com", "OwnerPassword456")).id == user.id


@pytest.mark.asyncio
async def test_password_reset_on_a_verified_account_keeps_google_and_devices(session, make_user):
    user, device, _ = await _account(session, make_user, verified=True, password=PRIOR_PASSWORD)
    user.google_id = "owner-google"
    await session.flush()

    await _reset_password(session, user, "OwnerPassword456")

    assert user.google_id == "owner-google"
    await session.refresh(device)
    assert device.revoked_at is None


@pytest.mark.asyncio
async def test_device_registration_is_refused_when_the_session_was_revoked_meanwhile(
    session, make_user
):
    user, _, _ = await _account(session, make_user, verified=False, password=PRIOR_PASSWORD)
    await session.execute(
        update(User)
        .where(User.id == user.id)
        .values(auth_version=1)
        .execution_options(synchronize_session=False)
    )

    with pytest.raises(UnauthorizedException):
        await DeviceService(session).register(
            user.id, DeviceRegisterRequest(token="late-phone-token-000001"), session_version=0
        )

    assert await session.scalar(select(DeviceToken).where(DeviceToken.token == "late-phone-token-000001")) is None


async def _change_behind_the_request(session, user, **values) -> None:
    """Một giao dịch khác đổi dòng này; đối tượng request đang cầm vẫn là bản cũ."""
    await session.execute(
        update(User)
        .where(User.id == user.id)
        .values(**values)
        .execution_options(synchronize_session=False)
    )


@pytest.mark.asyncio
async def test_account_deactivation_is_refused_when_the_session_was_revoked_meanwhile(
    session, make_user
):
    user, _, _ = await _account(session, make_user, verified=False, password=PRIOR_PASSWORD)
    await _change_behind_the_request(session, user, auth_version=1)

    with pytest.raises(UnauthorizedException):
        await UserService(session, AsyncMock()).deactivate_account(
            user, DeleteAccountRequest(username=user.username)
        )
    await session.refresh(user)
    assert user.is_active is True


@pytest.mark.asyncio
async def test_google_sign_in_stops_if_the_account_was_deactivated_meanwhile(session, make_user):
    user, _, _ = await _account(session, make_user, verified=False, password=PRIOR_PASSWORD)
    await _change_behind_the_request(session, user, is_active=False)

    with pytest.raises(UnauthorizedException):
        await _sign_in_with_google(session)
    await session.refresh(user)
    assert user.google_id is None
