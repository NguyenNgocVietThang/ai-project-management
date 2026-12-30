"""Rate limit phải thực sự kích hoạt."""
from unittest.mock import AsyncMock, patch

import pytest

from app.core.rate_limit import limiter


@pytest.fixture
def _rate_limiting_on():
    """Bật limiter cho riêng test này, đếm trong bộ nhớ để không cần Redis."""
    from limits.storage import MemoryStorage
    from limits.strategies import FixedWindowRateLimiter

    previous_enabled = limiter.enabled
    previous_storage = limiter._storage
    previous_limiter = limiter._limiter

    storage = MemoryStorage()
    limiter._storage = storage
    limiter._limiter = FixedWindowRateLimiter(storage)
    limiter.enabled = True
    # Khóa tài khoản cũng dùng Redis; bỏ qua vì ở đây chỉ kiểm tra rate limit theo IP.
    with patch(
        "app.services.auth_service.seconds_until_unlocked", AsyncMock(return_value=None)
    ), patch("app.services.auth_service.record_login_failure", AsyncMock()):
        yield
    limiter.enabled = previous_enabled
    limiter._storage = previous_storage
    limiter._limiter = previous_limiter


@pytest.mark.asyncio
async def test_repeated_sign_in_attempts_are_throttled(client, _rate_limiting_on):
    statuses = []
    for _ in range(12):
        response = await client.post(
            "/api/v1/auth/login",
            data={"username": "nobody@example.com", "password": "wrong-password"},
        )
        statuses.append(response.status_code)

    assert 429 in statuses, (
        "khong lan thu nao bi chan; LOGIN_LIMIT khong con hieu luc "
        f"(cac ma tra ve: {sorted(set(statuses))})"
    )


@pytest.mark.asyncio
async def test_the_throttle_response_tells_the_caller_when_to_retry(client, _rate_limiting_on):
    last = None
    for _ in range(12):
        last = await client.post(
            "/api/v1/auth/login",
            data={"username": "nobody@example.com", "password": "wrong-password"},
        )
        if last.status_code == 429:
            break

    assert last is not None and last.status_code == 429
    # Không có header này, SPA nhận 429 mà không biết phải chờ bao lâu.
    assert "retry-after" in {key.lower() for key in last.headers}


def test_rate_limiting_is_restored_after_each_test():
    """Nếu fixture không khôi phục, mọi test sau đây đều chạy với limiter đã tắt."""
    assert limiter.enabled is False, "conftest tat no cho tung test, khong vinh vien"
