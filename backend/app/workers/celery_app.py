from celery import Celery
from celery.schedules import crontab

import app.db.base  # noqa: F401 - đăng ký tất cả models trước khi task nào chạm tới ORM
from app.core.config import settings

celery_app = Celery(
    "ai_project_management",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
    include=[
        "app.workers.ai_tasks",
        "app.workers.email_tasks",
        "app.workers.notification_tasks",
        "app.workers.scheduling_tasks",
    ],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    # Dùng chung nguồn múi giờ với phần còn lại của ứng dụng để tránh lệch giờ.
    timezone=settings.APP_TIMEZONE,
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    # Các request API đưa email vào hàng đợi theo kiểu best-effort. Fail nhanh khi Redis
    # không sẵn sàng để việc đăng ký/mời vẫn trả về thay vì bị chặn.
    broker_connection_timeout=2,
    broker_connection_retry=False,
    task_publish_retry=False,
    broker_transport_options={
        "socket_connect_timeout": 2,
        "socket_timeout": 2,
        "max_retries": 1,
        "interval_start": 0,
    },
)

# Cần chạy riêng `celery -A app.workers.celery_app beat` (service celery-beat trong
# docker-compose.yml); worker một mình không kích hoạt task theo lịch.
celery_app.conf.beat_schedule = {
    "sweep-task-dates-daily": {
        "task": "notifications.sweep_task_dates",
        "schedule": crontab(hour=8, minute=0),  # 08:00 theo APP_TIMEZONE
    },
    # SOP-AI-005: quét rủi ro định kỳ cho dự án ACTIVE, sau lượt quét ngày của task để có số liệu
    # quá hạn mới nhất.
    "sweep-risk-analysis-daily": {
        "task": "ai.sweep_active_projects_for_risk",
        "schedule": crontab(hour=8, minute=30),
    },
}
