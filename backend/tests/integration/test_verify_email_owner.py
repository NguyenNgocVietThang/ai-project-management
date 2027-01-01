"""Chỉ người giữ tài khoản mới xác minh được email: có phiên của đúng tài khoản đó, hoặc biết mật khẩu."""
from urllib.parse import parse_qs, urlsplit

import pytest
from sqlalchemy import select

from app.core.login_throttle import seconds_until_unlocked
from app.models.audit_log import AuditLog
from app.models.job import Job
from app.schemas.auth import RegisterRequest
from app.services.auth_service import AuthService

URL = "/api/v1/auth/verify-email"
PASSWORD = "OwnerPassword123"


class FakeRedis:
    """Đủ cho bộ đếm lần sai và danh sách token thu hồi."""

    def __init__(self):
        self.store: dict[str, int | str] = {}

    async def incr(self, key):
        self.store[key] = int(self.store.get(key, 0)) + 1
        return self.store[key]

    async def expire(self, key, seconds):
        return True

    async def set(self, key, value, ex=None):
        self.store[key] = value

    async def ttl(self, key):
        return 60 if key in self.store else -2

    async def delete(self, *keys):
        for key in keys:
            self.store.pop(key, None)

    async def exists(self, key):
        return int(key in self.store)


@pytest.fixture(autouse=True)
def redis(monkeypatch):
    fake = FakeRedis()
    monkeypatch.setattr("app.core.login_throttle.get_redis", lambda: fake)
    monkeypatch.setattr("app.core.token_revocation.get_redis", lambda: fake)
    return fake


@pytest.fixture
async def registered(session):
    """Tài khoản vừa đăng ký cùng token trong thư xác minh."""
    user = await AuthService(session).register(
        RegisterRequest(
            email="owner@example.com", username="owner", full_name="Owner", password=PASSWORD
        )
    )
    job = await session.scalar(select(Job).where(Job.kind == "email.verify"))
    token = parse_qs(urlsplit(job.payload["link"]).query)["token"][0]
    await session.commit()
    return user, token


def _bearer(session, user) -> dict[str, str]:
    return {"Authorization": f"Bearer {AuthService(session).issue_tokens(user).access_token}"}


@pytest.mark.asyncio
async def test_opening_the_link_alone_no_longer_verifies(client, registered):
    user, token = registered

    response = await client.post(URL, json={"token": token})
    old_link_style = await client.get(URL, params={"token": token})

    assert response.status_code == 403
    assert response.json()["detail"] == "Enter your account password to verify this email"
    assert old_link_style.status_code == 405
    assert user.email_verified is False
    assert user.email_verification_token_hash is not None


@pytest.mark.asyncio
async def test_a_wrong_password_does_not_verify_and_keeps_the_link(client, registered):
    user, token = registered

    response = await client.post(URL, json={"token": token, "password": "NotTheirPassword1"})

    assert response.status_code == 403
    assert response.json()["detail"] == "Incorrect password"
    assert user.email_verified is False
    assert user.email_verification_token_hash is not None


@pytest.mark.asyncio
async def test_the_account_password_verifies_from_any_device_once(client, session, registered):
    user, token = registered

    first = await client.post(URL, json={"token": token, "password": PASSWORD})
    again = await client.post(URL, json={"token": token, "password": PASSWORD})

    assert first.status_code == 200
    assert user.email_verified is True
    assert again.status_code == 400
    assert await session.scalar(select(AuditLog).where(AuditLog.action == "EMAIL_VERIFIED"))


@pytest.mark.asyncio
async def test_a_session_of_the_same_account_verifies_without_a_password(
    client, session, registered
):
    user, token = registered

    response = await client.post(URL, json={"token": token}, headers=_bearer(session, user))

    assert response.status_code == 200
    assert user.email_verified is True


@pytest.mark.parametrize("session_of", ["another account", "a revoked session"])
@pytest.mark.asyncio
async def test_other_sessions_still_need_the_password(
    client, session, make_user, registered, session_of
):
    user, token = registered
    if session_of == "another account":
        headers = _bearer(session, await make_user())
    else:
        headers = _bearer(session, user)
        user.auth_version += 1
        await session.commit()

    response = await client.post(URL, json={"token": token}, headers=headers)

    assert response.status_code == 403
    assert user.email_verified is False


@pytest.mark.asyncio
async def test_repeated_wrong_passwords_pause_verification_but_not_sign_in(client, registered):
    user, token = registered
    for attempt in range(5):
        await client.post(URL, json={"token": token, "password": f"WrongPassword{attempt}"})

    response = await client.post(URL, json={"token": token, "password": PASSWORD})

    assert response.status_code == 429
    assert user.email_verified is False
    # Người ngoài không được khóa đăng nhập của ai bằng cách gõ sai ở đây.
    assert await seconds_until_unlocked(user.email) is None
