"""`EMAIL_PROVIDER=disabled`: demo chạy không có sender; các luồng cần email phải nói thật."""
from unittest.mock import AsyncMock

import pytest
from sqlalchemy import func, insert, select
from sqlalchemy.ext.asyncio import async_sessionmaker

from app.core.config import settings
from app.core.job_runner import JobRunner
from app.models.associations import project_members
from app.models.job import Job
from app.models.project import Project
from app.models.user import User
from app.services.ai.durable_jobs import mirror_ai_status
from app.services.auth_service import AuthService
from app.services.durable_handlers import HANDLERS

DISABLED_DETAIL = "Email delivery is disabled on this server"


@pytest.fixture
def email_disabled(monkeypatch):
    monkeypatch.setattr(settings, "EMAIL_PROVIDER", "disabled")


async def job_count(session) -> int:
    return await session.scalar(select(func.count()).select_from(Job))


@pytest.mark.asyncio
async def test_registration_creates_an_unverified_account_without_an_email_job(
    client, session, email_disabled
):
    response = await client.post(
        "/api/v1/auth/register",
        json={
            "email": "demo@example.com",
            "username": "demo",
            "full_name": "Demo",
            "password": "StrongPassword123",
        },
    )
    assert response.status_code == 201
    user = await session.scalar(select(User).where(User.email == "demo@example.com"))
    # Không được tự xác minh: ai đó có thể đăng ký bằng email của người khác.
    assert user.email_verified is False
    assert user.email_verification_token_hash is None
    assert await job_count(session) == 0


@pytest.mark.asyncio
async def test_forgot_password_answers_the_same_for_known_and_unknown_addresses(
    client, session, make_user, email_disabled
):
    user = await make_user()
    known = await client.post("/api/v1/auth/forgot-password", json={"email": user.email})
    unknown = await client.post(
        "/api/v1/auth/forgot-password", json={"email": "nobody@example.com"}
    )
    assert known.status_code == unknown.status_code == 503
    assert known.json() == unknown.json() == {"detail": DISABLED_DETAIL}
    assert user.password_reset_token_hash is None
    assert await job_count(session) == 0


@pytest.mark.asyncio
async def test_resend_verification_reports_that_email_is_disabled(
    as_user, session, make_user, email_disabled
):
    user = await make_user(verified=False)
    async with as_user(user) as client:
        response = await client.post("/api/v1/auth/resend-verification")
    assert response.status_code == 503
    assert response.json() == {"detail": DISABLED_DETAIL}
    assert user.email_verification_token_hash is None
    assert await job_count(session) == 0


@pytest.mark.asyncio
async def test_resend_verification_still_answers_an_already_verified_user(
    as_user, make_user, email_disabled
):
    user = await make_user(verified=True)
    async with as_user(user) as client:
        response = await client.post("/api/v1/auth/resend-verification")
    assert response.status_code == 200


@pytest.mark.asyncio
async def test_adding_a_member_works_without_an_invitation_email(
    as_user, session, make_user, seed_roles, email_disabled
):
    manager = await make_user()
    member = await make_user()
    project = Project(name="Alpha", pm_id=manager.id)
    session.add(project)
    await session.flush()
    await session.execute(
        insert(project_members).values(
            project_id=project.id, user_id=manager.id, role_id=seed_roles["PM"].id
        )
    )
    async with as_user(manager) as client:
        response = await client.post(
            f"/api/v1/projects/{project.id}/members",
            json={"user_id": member.id, "role_id": seed_roles["Member"].id},
        )
    assert response.status_code == 201
    assert await job_count(session) == 0


@pytest.mark.asyncio
async def test_email_job_queued_before_disabling_fails_without_sending(
    session, make_user, monkeypatch
):
    user = await make_user()
    await AuthService(session).request_password_reset(user.email)
    await session.commit()
    monkeypatch.setattr(settings, "EMAIL_PROVIDER", "disabled")
    send = AsyncMock()
    monkeypatch.setattr("app.utils.email.send_password_reset_email", send)

    # Giống main.py: on_transition xóa liên kết chứa token khỏi job email đã kết thúc.
    runner = JobRunner(
        async_sessionmaker(session.bind, expire_on_commit=False),
        HANDLERS,
        on_transition=mirror_ai_status,
    )
    await runner.poll_once()
    await runner.stop()

    job = await session.scalar(select(Job))
    await session.refresh(job)
    assert (job.status, job.error_code) == ("failed", "email_unconfigured")
    assert "link" not in job.payload
    send.assert_not_awaited()
