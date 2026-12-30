"""Celery Beat task: quét các task có start_date/due_date vượt qua một ngưỡng liên quan đến thông
báo trong hôm nay, và phát tán một thông báo tới toàn bộ đội dự án (xem notify_project_team)."""
import asyncio
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.models.notification import NotificationType
from app.models.project import Project
from app.models.task import Task, TaskStatus
from app.services.phase2_common import notify_project_team
from app.workers.celery_app import celery_app

# Bao nhiêu ngày trước due_date thì được tính là "sắp đến hạn". Task.due_date không
# có thành phần thời gian, nên đây là độ mịn theo nguyên ngày, không phải cửa sổ trượt 24h.
DUE_SOON_DAYS_AHEAD = 1


@celery_app.task(
    bind=True,
    name="notifications.sweep_task_dates",
    autoretry_for=(Exception,),
    retry_backoff=2,
    retry_backoff_max=300,
    retry_jitter=True,
    retry_kwargs={"max_retries": 3},
)
def sweep_task_dates_task(self) -> dict:
    """Điểm vào Celery: chạy sweep bất đồng bộ. Có retry khi lỗi ứng dụng; chạy lại an toàn vì
    idempotent theo ngày."""
    return asyncio.run(_sweep_with_own_session())


# Commit theo lô: một bản quét có thể chạm hàng nghìn task, gom vào một transaction sẽ giữ
# lock lâu. Các cột last_*_notified_at giúp phần đã làm không lặp lại ở lần chạy sau.
COMMIT_BATCH_SIZE = 100


async def _sweep_with_own_session() -> dict:
    async with AsyncSessionLocal() as db:
        result = await sweep_task_dates(db, commit_every=COMMIT_BATCH_SIZE)
        await db.commit()
        return result


async def sweep_task_dates(db: AsyncSession, *, commit_every: int | None = None) -> dict:
    """Thông báo cho đội về task bắt đầu hôm nay và task sắp đến hạn, idempotent theo ngày. Không
    commit, trừ khi truyền `commit_every` để chốt theo lô."""
    processed = 0

    async def checkpoint() -> None:
        nonlocal processed
        processed += 1
        if commit_every and processed % commit_every == 0:
            await db.commit()
    # Giờ container thường là UTC; phải quét theo múi giờ ứng dụng, nếu không 'hôm nay' sẽ lệch
    # một ngày.
    today = datetime.now(ZoneInfo(settings.APP_TIMEZONE)).date()
    now = datetime.now(UTC)
    started = 0
    due_soon = 0

    starting_tasks = (
        await db.scalars(
            # Join sang Project để không gửi thông báo cho task của dự án đã xóa mềm.
            select(Task)
            .join(Project, Project.id == Task.project_id)
            .where(
                Task.start_date == today,
                Task.status == TaskStatus.TODO,
                Task.last_start_notified_at.is_(None),
                Project.deleted_at.is_(None),
            )
        )
    ).all()
    for task in starting_tasks:
        await notify_project_team(
            db,
            task.project_id,
            title=f"Task '{task.name}' is starting today",
            message=f"Task '{task.name}' was scheduled to start today ({today.isoformat()}).",
            ntype=NotificationType.SYSTEM,
            link=f"/projects/{task.project_id}/tasks/{task.id}",
            entity_type="Task",
            entity_id=task.id,
        )
        task.last_start_notified_at = now
        started += 1
        await checkpoint()

    due_soon_date = today + timedelta(days=DUE_SOON_DAYS_AHEAD)
    due_tasks = (
        await db.scalars(
            select(Task)
            .join(Project, Project.id == Task.project_id)
            .where(
                Task.due_date == due_soon_date,
                Task.status.notin_([TaskStatus.DONE]),
                Task.last_due_soon_notified_at.is_(None),
                Project.deleted_at.is_(None),
            )
        )
    ).all()
    for task in due_tasks:
        await notify_project_team(
            db,
            task.project_id,
            title=f"Task '{task.name}' is due soon",
            message=f"Task '{task.name}' is due on {task.due_date.isoformat()}.",
            ntype=NotificationType.TASK_DUE_SOON,
            link=f"/projects/{task.project_id}/tasks/{task.id}",
            entity_type="Task",
            entity_id=task.id,
        )
        task.last_due_soon_notified_at = now
        due_soon += 1
        await checkpoint()

    return {"started_notified": started, "due_soon_notified": due_soon}
