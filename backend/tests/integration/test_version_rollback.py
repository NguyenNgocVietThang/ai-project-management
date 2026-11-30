import asyncio
import importlib.util
import os
from datetime import UTC, date, datetime
from pathlib import Path
from uuid import uuid4

import pytest
import pytest_asyncio
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient
from sqlalchemy import delete, func, insert, inspect, select, text, update
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

import app.db.base  # noqa: F401 - đăng ký các quan hệ SQLAlchemy
from alembic.migration import MigrationContext
from alembic.operations import Operations
from app.api.v1.endpoints import project_versions as versions_endpoint
from app.core.config import settings
from app.core.dependencies import get_current_user
from app.core.exceptions import ConflictException, UnprocessableException
from app.db.session import get_db
from app.models.associations import project_members
from app.models.audit_log import AuditLog
from app.models.base import Base
from app.models.dependency import Dependency, DependencyType
from app.models.phase import Phase
from app.models.project import Project
from app.models.project_version import ProjectVersion
from app.models.role import Role
from app.models.task import Task, TaskStatus
from app.models.user import User
from app.models.worklog import Worklog
from app.services.scheduling_service import SchedulingService
from app.services.task_service import TaskService
from app.services.versioning_service import (
    KIND_PRE_RESTORE,
    VersioningService,
    create_snapshot,
)


@pytest.fixture(autouse=True)
def _no_ws_publish(monkeypatch):
    async def noop(messages):
        return None

    monkeypatch.setattr("app.core.ws_manager.publish_many", noop)


# ─── Kịch bản dùng chung cho SQLite và PostgreSQL ───────────────────────────


async def _seed(db, roles: dict[str, Role]) -> dict:
    """Tạo dự án, PM, Member, phase P1, task A (P1, assignee Member) -> B; trả về các ID."""
    users = {}
    for key in ("PM", "Member"):
        users[key] = User(
            email=f"{key.lower()}-{uuid4().hex[:6]}@example.com",
            username=f"{key.lower()}-{uuid4().hex[:6]}", full_name=key,
            hashed_password="x", is_active=True, is_superuser=False,
            email_verified=True, auth_version=0,
        )
        users[key].roles = []
    db.add_all(users.values())
    await db.flush()
    project = Project(name="Rollback", pm_id=users["PM"].id)
    db.add(project)
    await db.flush()
    for key in ("PM", "Member"):
        await db.execute(insert(project_members).values(
            project_id=project.id, user_id=users[key].id, role_id=roles[key].id,
        ))
    phase = Phase(name="P1", project_id=project.id)
    db.add(phase)
    await db.flush()
    a = Task(name="A", project_id=project.id, phase_id=phase.id, assignee_id=users["Member"].id,
             start_date=date(2026, 1, 5), estimated_hours=8)
    b = Task(name="B", project_id=project.id)
    db.add_all([a, b])
    await db.flush()
    db.add(Dependency(predecessor_id=a.id, successor_id=b.id, dependency_type=DependencyType.FS, lag_days=1))
    await db.flush()
    return {
        "project": project.id, "pm": users["PM"].id, "member": users["Member"].id,
        "phase": phase.id, "a": a.id, "b": b.id,
    }


async def _mutate(db, ids: dict) -> dict:
    """Thay đổi sau v1: sửa A, xóa B, thêm C (có worklog) và D (không phụ thuộc), thêm P2."""
    a = await db.get(Task, ids["a"])
    a.name = "A2"
    a.status = TaskStatus.DONE
    p2 = Phase(name="P2", project_id=ids["project"])
    db.add(p2)
    await db.flush()
    a.phase_id = p2.id
    # Tạo C, D trước khi xóa B: SQLite (không AUTOINCREMENT) dùng lại ID lớn nhất vừa xóa.
    c = Task(name="C", project_id=ids["project"])
    d = Task(name="D", project_id=ids["project"])
    db.add_all([c, d])
    await db.flush()
    await db.execute(delete(Dependency).where(Dependency.successor_id == ids["b"]))
    await db.execute(delete(Task).where(Task.id == ids["b"]))
    db.add(Worklog(task_id=c.id, user_id=ids["member"], hours=2, log_date=date(2026, 1, 6)))
    db.add(Dependency(predecessor_id=c.id, successor_id=d.id))
    db.add(Dependency(predecessor_id=a.id, successor_id=c.id))
    await db.flush()
    return {"c": c.id, "d": d.id, "p2": p2.id}


async def _sqlite_scenario(session, seed_roles):
    ids = await _seed(session, seed_roles)
    pm = await session.get(User, ids["pm"])
    v1 = await create_snapshot(session, ids["project"], pm, label="v1")
    await session.commit()
    extra = await _mutate(session, ids)
    await session.commit()
    return ids, extra, pm, v1


@pytest.mark.asyncio
async def test_archived_tasks_hidden_from_list_cpm_and_snapshot(session, seed_roles):
    ids, extra, pm, v1 = await _sqlite_scenario(session, seed_roles)
    for key in ("c", "d"):
        (await session.get(Task, extra[key])).archived_at = datetime.now(UTC)
    await session.flush()
    listed = await TaskService(session).list(ids["project"], pm)
    assert {item.name for item in listed.items} == {"A2"} and listed.total == 1
    cpm = await SchedulingService(session).critical_path(ids["project"], pm)
    assert {task.name for task in cpm.tasks} == {"A2"}
    snapshot = (await create_snapshot(session, ids["project"], pm, label="after")).snapshot
    assert extra["c"] not in {task["id"] for task in snapshot["tasks"]}


@pytest_asyncio.fixture
async def http_as(session):
    test_app = FastAPI()
    test_app.include_router(versions_endpoint.router, prefix="/api/v1")

    async def override_db():
        yield session

    test_app.dependency_overrides[get_db] = override_db

    def factory(user):
        test_app.dependency_overrides[get_current_user] = lambda: user
        return AsyncClient(transport=ASGITransport(app=test_app), base_url="http://test")

    yield factory
    test_app.dependency_overrides.clear()


def _load_migration():
    path = Path(__file__).parents[2] / "alembic/versions/20261013_task_archived_at.py"
    spec = importlib.util.spec_from_file_location("task_archived_at_migration", path)
    migration = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration)
    return migration


@pytest.mark.asyncio
async def test_migration_matches_model_and_downgrades(engine):
    migration = _load_migration()
    assert migration.revision == "20261013_task_archived_at"

    def migrate(connection, upgrade):
        with Operations.context(MigrationContext.configure(connection)):
            (migration.upgrade if upgrade else migration.downgrade)()

    def shape(connection):
        inspector = inspect(connection)
        columns = {c["name"]: c["nullable"] for c in inspector.get_columns("tasks")}
        indexes = {i["name"]: tuple(i["column_names"]) for i in inspector.get_indexes("tasks")}
        return columns, indexes

    async with engine.begin() as db:
        model_shape = await db.run_sync(shape)
        assert model_shape[0]["archived_at"] is True
        assert model_shape[1]["ix_tasks_project_archived"] == ("project_id", "archived_at")
        await db.run_sync(lambda connection: migrate(connection, False))
        columns, indexes = await db.run_sync(shape)
        assert "archived_at" not in columns and "ix_tasks_project_archived" not in indexes
        await db.run_sync(lambda connection: migrate(connection, True))
        assert await db.run_sync(shape) == model_shape


# ─── PostgreSQL ──────────────────────────────────────────────────────────────


@pytest_asyncio.fixture
async def pg_factory():
    url = os.getenv("TEST_POSTGRES_URL")
    if not url:
        pytest.skip("Set TEST_POSTGRES_URL to a disposable PostgreSQL server")
    admin = create_async_engine(url)
    schema = f"rollback_test_{uuid4().hex}"
    async with admin.begin() as db:
        await db.execute(text(f'CREATE SCHEMA "{schema}"'))
    engine = create_async_engine(url, connect_args={"server_settings": {"search_path": schema}})
    async with engine.begin() as db:
        await db.run_sync(Base.metadata.create_all)
    try:
        yield async_sessionmaker(engine, expire_on_commit=False, autoflush=False)
    finally:
        await engine.dispose()
        async with admin.begin() as db:
            await db.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))
        await admin.dispose()


async def _pg_scenario(factory):
    async with factory() as db, db.begin():
        roles = {name: Role(name=name, description=name) for name in ("PM", "Member")}
        db.add_all(roles.values())
        await db.flush()
        ids = await _seed(db, roles)
        pm = await db.get(User, ids["pm"])
        v1 = await create_snapshot(db, ids["project"], pm, label="v1")
        v1_id, v1_snapshot = v1.id, v1.snapshot
    async with factory() as db, db.begin():
        extra = await _mutate(db, ids)
    return ids, extra, v1_id, v1_snapshot


@pytest.mark.asyncio
async def test_restore_api_roundtrip_and_protected_rows(session, seed_roles, http_as):
    ids, extra, pm, v1 = await _sqlite_scenario(session, seed_roles)
    phase = await session.get(Phase, ids["phase"])
    phase.start_date = date(2026, 7, 1)
    a = await session.get(Task, ids["a"])
    a.estimated_hours = 17
    member = await session.get(User, ids["member"])
    await session.commit()
    url = f"/api/v1/projects/{ids['project']}/versions/{v1.id}"
    async with http_as(member) as client:
        assert (await client.post(url + "/restore-preview")).status_code == 403
        assert (await client.post(url + "/restore", json={"preview_token": "x"})).status_code == 403
    member.is_superuser = True
    async with http_as(member) as client:
        assert (await client.post(url + "/restore-preview")).status_code == 403
    async with http_as(pm) as client:
        assert (await client.post(url + "/rollback")).status_code == 404
        assert (await client.post(url + "/restore", json={})).status_code == 422
        preview = (await client.post(url + "/restore-preview")).json()
        assert await session.scalar(select(func.count()).select_from(ProjectVersion)) == 1
        assert preview["changes"] == [dict(entity="phases", id=phase.id, field="start_date",
                                            current="2026-07-01", restored=None)]
        assert {"task_done", "task_new", "task_deleted"} <= {s["reason"] for s in preview["skipped"]}
        body = {"preview_token": preview["preview_token"]}
        result = await client.post(url + "/restore", json=body)
        assert result.status_code == 200, result.text
        assert result.json()["changes"] == preview["changes"]
        assert (await client.post(url + "/restore", json=body)).status_code == 409
        pre_id = result.json()["pre_restore_version_id"]
        pre_url = f"/api/v1/projects/{ids['project']}/versions/{pre_id}"
        undo = (await client.post(pre_url + "/restore-preview")).json()
        assert (await client.post(pre_url + "/restore", json={"preview_token": undo["preview_token"]})).status_code == 200
    assert phase.start_date == date(2026, 7, 1)
    assert (await session.get(ProjectVersion, pre_id)).snapshot["kind"] == KIND_PRE_RESTORE
    assert a.estimated_hours == 17 and a.status == TaskStatus.DONE
    assert await session.get(Task, ids["b"]) is None
    assert await session.get(Task, extra["d"]) is not None
    assert await session.scalar(select(func.count()).select_from(Worklog)) == 1


@pytest.mark.asyncio
async def test_stale_expired_tampered_limit_and_atomicity(session, seed_roles, monkeypatch):
    ids = await _seed(session, seed_roles)
    pm = await session.get(User, ids["pm"])
    target = await create_snapshot(session, ids["project"], pm, label="v1")
    target_id = target.id
    a = await session.get(Task, ids["a"])
    a.start_date, a.estimated_hours = date(2026, 2, 1), 14
    await session.commit()
    service = VersioningService(session)
    args = ids["project"], target_id, pm
    preview = await service.controlled_restore(*args)
    token = preview["preview_token"]
    b = await session.get(Task, ids["b"])
    b.actual_start = date(2026, 2, 2)
    await session.commit()
    with pytest.raises(ConflictException, match="preview_outdated"):
        await service.controlled_restore(*args, token=token)
    preview = await service.controlled_restore(*args)
    assert any(row["reason"] == "task_started" for row in preview["skipped"])
    token = preview["preview_token"]
    with pytest.raises(ConflictException):
        await service.controlled_restore(*args, token=token + "x")
    with monkeypatch.context() as patch:
        patch.setattr("app.services.versioning_service.time.time", lambda: int(token.split(".")[0]))
        with pytest.raises(ConflictException):
            await service.controlled_restore(*args, token=token)
    with monkeypatch.context() as patch:
        patch.setattr(settings, "RESTORE_MAX_CHANGES", 1)
        with pytest.raises(UnprocessableException):
            await service.controlled_restore(*args, token=token)

    async def fail(*args, **kwargs):
        raise RuntimeError("recalc failed")

    monkeypatch.setattr("app.services.scheduling_service.recalculate_project", fail)
    with pytest.raises(RuntimeError):
        await service.controlled_restore(*args, token=token)
    await session.rollback()
    a = await session.get(Task, ids["a"])
    assert a.estimated_hours == 14 and a.start_date == date(2026, 2, 1)
    assert await session.scalar(select(func.count()).select_from(ProjectVersion)) == 1
    assert not await session.scalar(select(AuditLog).where(AuditLog.action == "RESTORE"))


@pytest.mark.asyncio
async def test_cycle_skipped_and_new_edges_preserved(session, seed_roles):
    ids = await _seed(session, seed_roles)
    pm = await session.get(User, ids["pm"])
    v = await create_snapshot(session, ids["project"], pm, label="v1")
    await session.execute(delete(Dependency))
    c = Task(name="New", project_id=ids["project"])
    session.add(c)
    await session.flush()
    session.add_all([Dependency(predecessor_id=ids["b"], successor_id=c.id),
                     Dependency(predecessor_id=c.id, successor_id=ids["a"])])
    await session.commit()
    service = VersioningService(session)
    args = ids["project"], v.id, pm
    preview = await service.controlled_restore(*args)
    assert preview["changes"] == []
    assert dict(entity="dependencies", id=[ids["a"], ids["b"]], reason="would_create_cycle") in preview["skipped"]
    await service.controlled_restore(*args, token=preview["preview_token"])
    assert await session.scalar(select(func.count()).select_from(Dependency)) == 2


@pytest.mark.asyncio
async def test_pg_concurrent_restores_have_one_winner(pg_factory):
    ids, _, target_id, _ = await _pg_scenario(pg_factory)
    async with pg_factory() as db, db.begin():
        role_id = await db.scalar(select(Role.id).where(Role.name == "PM"))
        await db.execute(update(project_members).where(project_members.c.user_id == ids["member"]).values(role_id=role_id))
        phase = await db.get(Phase, ids["phase"])
        phase.start_date = date(2026, 2, 1)
    async with pg_factory() as db:
        pm = await db.get(User, ids["pm"])
        preview = await VersioningService(db).controlled_restore(ids["project"], target_id, pm)

    async def apply(user_id):
        async with pg_factory() as db:
            pm = await db.get(User, user_id)
            try:
                await VersioningService(db).controlled_restore(ids["project"], target_id, pm,
                                                               token=preview["preview_token"])
                return 200
            except ConflictException:
                return 409

    assert sorted(await asyncio.gather(apply(ids["pm"]), apply(ids["member"]))) == [200, 409]

@pytest.mark.asyncio
async def test_apply_task_fields_and_dependency_edits(session, seed_roles):
    ids = await _seed(session, seed_roles)
    project_id = ids["project"]
    pm = await session.get(User, ids["pm"])
    c = Task(name="C", project_id=project_id)
    session.add(c)
    await session.flush()
    bc = Dependency(predecessor_id=ids["b"], successor_id=c.id, lag_days=-2)
    session.add(bc)
    await session.flush()
    version = await create_snapshot(session, project_id, pm, label="baseline")
    a = await session.get(Task, ids["a"])
    a.start_date, a.due_date, a.estimated_hours = None, date(2027, 1, 5), 15
    a.name, a.progress = "edited", 23
    ab = await session.scalar(select(Dependency).where(Dependency.predecessor_id == a.id))
    ab.lag_days, ab.dependency_type = 3, DependencyType.SS
    await session.delete(bc)
    session.add(Dependency(predecessor_id=c.id, successor_id=a.id))
    await session.commit()
    service = VersioningService(session)
    args = project_id, version.id, pm
    plan = await service.controlled_restore(*args)
    assert len(plan["changes"]) == 6
    result = await service.controlled_restore(*args, token=plan["preview_token"])
    assert result["changes"] == plan["changes"] and result["skipped"] == []
    assert (a.start_date, a.due_date, a.estimated_hours) == (date(2026, 1, 5), None, 8)
    assert (a.name, a.progress) == ("edited", 23)
    rows = await session.scalars(select(Dependency).order_by(Dependency.predecessor_id))
    assert [(d.predecessor_id, d.successor_id, d.lag_days, d.dependency_type) for d in rows] == [
        (a.id, ids["b"], 1, DependencyType.SS), (ids["b"], c.id, -2, DependencyType.FS)]
