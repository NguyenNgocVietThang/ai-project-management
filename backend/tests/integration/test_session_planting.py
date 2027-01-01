"""Trang lạ không được đẩy trình duyệt người khác vào một phiên đăng nhập do nó chọn."""
from unittest.mock import AsyncMock, patch
from urllib.parse import parse_qs, urlsplit

import pytest

from app.core.config import settings
from app.core.oauth_state_store import STATE_COOKIE_NAME
from app.core.security import hash_password
from app.services.oauth_service import OAuthService

PASSWORD = "OwnerPassword123"
ATTACKER_SITE = "https://evil.example"


class FakeRedis:
    def __init__(self):
        self.store: dict[str, str] = {}

    async def set(self, key, value, ex=None):
        self.store[key] = value

    async def getdel(self, key):
        return self.store.pop(key, None)


async def _user(make_user):
    user = await make_user(email="owner@example.com")
    user.hashed_password = hash_password(PASSWORD)
    return user


def _login(client, origin: str | None):
    return client.post(
        "/api/v1/auth/login",
        data={"username": "owner@example.com", "password": PASSWORD},
        headers={"Origin": origin} if origin is not None else {},
    )


@pytest.mark.parametrize("origin", [ATTACKER_SITE, "null"])
@pytest.mark.asyncio
async def test_a_foreign_page_cannot_sign_a_browser_in(client, make_user, origin):
    await _user(make_user)

    response = await _login(client, origin)

    assert response.status_code == 403
    assert "set-cookie" not in response.headers


@pytest.mark.parametrize("origin", ["http://localhost:3000", "http://test", None])
@pytest.mark.asyncio
async def test_the_web_app_the_api_itself_and_the_mobile_app_can_sign_in(client, make_user, origin):
    await _user(make_user)

    response = await _login(client, origin)

    assert response.status_code == 200


@pytest.mark.parametrize(
    "path, body",
    [
        ("/api/v1/auth/refresh", {"refresh_token": "anything"}),
        ("/api/v1/auth/logout", None),
        ("/api/v1/auth/oauth/exchange", {"code": "anything"}),
    ],
)
@pytest.mark.asyncio
async def test_a_foreign_page_cannot_change_the_session(client, path, body):
    response = await client.post(path, json=body, headers={"Origin": ATTACKER_SITE})

    assert response.status_code == 403
    assert "set-cookie" not in response.headers


async def _finish_google_sign_in(client) -> tuple[str, str | None]:
    """Đi hết luồng Google ở một trình duyệt, trả về (mã đổi, cookie gắn với trình duyệt đó)."""
    started = await client.get("/api/v1/oauth/google/login")
    state = parse_qs(urlsplit(started.headers["location"]).query)["state"][0]
    secret = started.cookies[STATE_COOKIE_NAME]
    finished = await client.get(
        "/api/v1/oauth/google/callback",
        params={"code": "google-code", "state": state},
        headers={"Cookie": f"{STATE_COOKIE_NAME}={secret}"},
    )
    code = parse_qs(urlsplit(finished.headers["location"]).query)["code"][0]
    return code, finished.cookies.get("oauth-exchange")


@pytest.mark.asyncio
async def test_a_google_sign_in_code_only_works_in_the_browser_that_signed_in(
    client, make_user, monkeypatch
):
    await _user(make_user)
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "test-client")
    monkeypatch.setattr(
        OAuthService,
        "fetch_provider_user",
        AsyncMock(
            return_value={
                "id": "google-owner",
                "email": "owner@example.com",
                "email_verified": True,
                "full_name": "Owner",
            }
        ),
    )
    redis = FakeRedis()
    with patch("app.core.oauth_state_store.get_redis", return_value=redis), patch(
        "app.core.oauth_exchange.get_redis", return_value=redis
    ):
        # Kẻ gửi link: lấy mã của họ rồi đưa cho một trình duyệt khác, vốn không có cookie.
        sent_code, _ = await _finish_google_sign_in(client)
        client.cookies.clear()
        elsewhere = await client.post("/api/v1/auth/oauth/exchange", json={"code": sent_code})

        own_code, own_cookie = await _finish_google_sign_in(client)
        client.cookies.clear()
        here = await client.post(
            "/api/v1/auth/oauth/exchange",
            json={"code": own_code},
            headers={"Cookie": f"oauth-exchange={own_cookie}"},
        )

    assert elsewhere.status_code == 401
    assert "refresh-token" not in elsewhere.cookies
    assert own_cookie
    assert here.status_code == 200
    assert "refresh-token" in here.cookies
