"""Số học của dashboard_service."""
from datetime import date, timedelta
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

import app.db.base  # noqa: F401 - dang ky quan he SQLAlchemy
from app.services.dashboard_service import DashboardService


def _service_with_rows(rows):
    """DashboardService với một execute() trả về `rows` đã định sẵn."""
    db = AsyncMock()
    db.execute = AsyncMock(return_value=SimpleNamespace(all=lambda: rows))
    db.scalar = AsyncMock(return_value=0)
    return DashboardService(db)


@pytest.mark.asyncio
async def test_burndown_accumulates_completions_across_the_window():
    today = date.today()
    completions = [
        (today - timedelta(days=10), 2),
        (today - timedelta(days=5), 3),
    ]
    service = _service_with_rows(completions)

    points = await service._burndown(project_id=1, total_tasks=10, today=today)

    assert len(points) == 14
    # Trước ngày hoàn thành đầu tiên: chưa trừ gì.
    assert points[0].remaining == 10.0
    # Sau cả hai mốc: 10 - (2 + 3).
    assert points[-1].remaining == 5.0


@pytest.mark.asyncio
async def test_burndown_counts_work_finished_before_the_window_opens():
    """Nếu không, một dự án gần xong lại hiện ra như chưa bắt đầu."""
    today = date.today()
    service = _service_with_rows([(today - timedelta(days=60), 7)])

    points = await service._burndown(project_id=1, total_tasks=10, today=today)

    assert points[0].remaining == 3.0


@pytest.mark.asyncio
async def test_burndown_never_reports_negative_work_remaining():
    today = date.today()
    service = _service_with_rows([(today - timedelta(days=1), 99)])

    points = await service._burndown(project_id=1, total_tasks=10, today=today)

    assert all(point.remaining >= 0 for point in points)


@pytest.mark.asyncio
async def test_the_ideal_line_runs_from_the_total_down_to_zero():
    today = date.today()
    service = _service_with_rows([])

    points = await service._burndown(project_id=1, total_tasks=14, today=today)

    assert points[0].ideal == 13.0
    assert points[-1].ideal == 0.0


@pytest.mark.asyncio
async def test_team_utilisation_is_empty_without_members():
    """Đường thoát sớm phải chạy trước các truy vấn gộp."""
    db = AsyncMock()
    db.execute = AsyncMock(return_value=SimpleNamespace(all=lambda: []))
    service = DashboardService(db)

    assert await service._team_utilization(project_id=1, pm_id=1) == []


@pytest.mark.asyncio
async def test_team_utilisation_uses_grouped_queries_not_one_per_member():
    """Số truy vấn không được tăng theo số thành viên (tránh N+1)."""
    members = [
        SimpleNamespace(id=1, full_name="A", avatar_url=None),
        SimpleNamespace(id=2, full_name="B", avatar_url=None),
        SimpleNamespace(id=3, full_name="C", avatar_url=None),
    ]
    responses = [
        members,        # danh sách thành viên
        [(1, 5)],       # số task theo assignment
        [],             # task chỉ có assignee_id
        [(1, 12.5)],    # giờ đã ghi
        [(2, 8.0)],     # giờ ước lượng
    ]
    calls = {"n": 0}

    async def execute(_stmt):
        index = calls["n"]
        calls["n"] += 1
        return SimpleNamespace(all=lambda: responses[index])

    db = AsyncMock()
    db.execute = execute
    service = DashboardService(db)

    result = await service._team_utilization(project_id=1, pm_id=1)

    assert len(result) == 3
    assert calls["n"] <= 5, f"so truy van phai co dinh, khong theo so thanh vien: {calls['n']}"
    assert result[0].task_count == 5
    assert result[0].logged_hours == 12.5
    assert result[1].estimated_hours == 8.0
    # Thành viên không có dữ liệu vẫn xuất hiện, với số 0.
    assert result[2].task_count == 0
