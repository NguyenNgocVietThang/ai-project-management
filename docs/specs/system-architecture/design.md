# Thiết kế kiến trúc hệ thống

Phiên bản 2.6. Phiên bản thư viện xem `backend/requirements.txt`, `frontend/package.json`, `mobile/package.json`.

## 1. Tổng quan

- Server: FastAPI bất đồng bộ (SQLAlchemy async, asyncpg), PostgreSQL 16, Redis.
- Client: web Next.js 15 (React, TypeScript) và app Android Expo.
- AI: xKiro (API tương thích OpenAI) qua lớp trừu tượng `services/ai/`, model theo loại tác vụ (`model_router.py`).
- Tệp: bucket riêng tư (Supabase Storage trên cloud, MinIO cục bộ), tải qua proxy kiểm tra quyền.

## 2. Backend

```
endpoints (app/api/v1, app/api/ws)  kiểm tra RBAC, DTO Pydantic
  -> services (app/services)        nghiệp vụ, audit, thông báo
  -> repositories (app/repositories) truy vấn SQLAlchemy async
  -> models (app/models)            41 bảng
```

- `app/services/ai/`: provider, các bộ phân tích/sinh nội dung, `durable_jobs.py`.
- `app/services/documents/`: mẫu SRS/BRD, DOCX, PNG BPMN (Pillow). `app/services/reports/`: XLSX.
- `app/utils/`: `cpm.py` (thuần Python), `version_diff.py`.
- `app/workers/`: mã Celery kế thừa, không phải đường chạy chính.
- Router được mount tại `app/api/v1/router.py`; WebSocket mount tại gốc `/ws`, không nằm dưới `/api/v1`.

## 3. Frontend

Next.js App Router, tổ chức theo tính năng: `src/app/` (route), `src/features/<tính năng>/` (component, hooks, services), `src/components/` (dùng chung), `src/services/api.ts` (Axios, refresh single-flight), `src/store/authStore.ts`, `src/lib/ws-client.ts` (tự kết nối lại có backoff).

## 4. Dữ liệu

| Domain | Bảng |
|---|---|
| Liên kết | `user_roles`, `role_permissions`, `user_skills`, `project_members` |
| Người dùng và RBAC | `users`, `roles`, `permissions`, `skills`, `leaves` |
| Dự án | `portfolios`, `projects`, `phases`, `sprints`, `epics`, `milestones` |
| Công việc | `tasks` (trường CPM `es`, `ef`, `ls`, `lf`, `float_time`, `is_critical`; `archived_at`), `subtasks`, `dependencies`, `assignments`, `worklogs`, `comments` |
| Thay đổi | `change_requests`, `approvals`, `impact_reports`, `project_versions`, `audit_logs` |
| AI | `ai_requests`, `ai_outputs`, `risk_reports` |
| Tài liệu và thông báo | `documents`, `notifications`, `email_logs` |
| Chat | `chat_messages`, `chat_read_states` |
| Yêu cầu và sản phẩm sinh ra | `requirement_briefs`, `generated_documents`, `process_models` |
| Hạ tầng | `jobs`, `security_states` |
| Investor và mobile | `portfolio_investors`, `device_tokens` |

Head Alembic: `20261101_cr_impact_level`.

## 5. Realtime

- Hai kênh: `/ws/chat/{project_id}` (thành viên dự án), `/ws/notifications`.
- Xác thực: `POST /api/v1/auth/ws-ticket` cấp vé dùng một lần (60 giây, lưu dạng SHA-256), truyền `?ticket=`; `authenticate_ws` đổi vé, kiểm tra `auth_version`/`is_active`, sai thì đóng mã 4401. Watchdog kiểm tra lại mỗi 60 giây.
- `publish(channel, payload)` đẩy lên Redis (tiền tố `ws:`), `redis_listener` phân phối về socket cục bộ.
- Chat qua socket và REST dùng chung `ChatService.create_message()`. Mọi thông báo đi qua `NotificationService.push()`.

## 6. Durable jobs và lịch

- Job ghi cùng transaction với dữ liệu nghiệp vụ (outbox). Runner claim bằng `FOR UPDATE SKIP LOCKED`, có lease, heartbeat, retry giới hạn.
- Loại job: `ai.project_generate`, `ai.impact_analysis`, `ai.schedule_optimize`, `ai.resource_recommend`, `ai.risk_analysis`, `ai.requirement_clarify`, `ai.bpmn_generate`, `document.generate`, `report.xlsx`, `scheduling.cpm`, `email.verify|reset|invite`, `push.send`, `cron.reminders`, `cron.risk`.
- `POST /api/v1/internal/jobs/schedules` (Supabase Cron hoặc cron cục bộ) sinh `cron.reminders` 08:00 (task bắt đầu hôm nay, task đến hạn ngày mai) và `cron.risk` 08:30 (dự án `ACTIVE`), giờ `Asia/Ho_Chi_Minh`.

## 7. Trạng thái bảo mật

`SECURITY_STATE_BACKEND=redis` (mặc định) hoặc `database` (gói Free): token đã thu hồi, khóa đăng nhập, rate limit, OAuth state/exchange, vé WebSocket. Ở chế độ `database` mọi lỗi DB đều từ chối (503/4401), không fail open. Đổi chế độ trên hệ đang chạy phải vô hiệu mọi phiên (tăng `users.auth_version` hoặc xoay `SECRET_KEY`).

## 8. Luồng nghiệp vụ chính

- Làm rõ yêu cầu: hồ sơ 7 mục, AI hỏi một câu mỗi lượt (`requirement_clarifier.py`), sinh dự án từ hồ sơ đã chốt.
- Duyệt CR và khôi phục phiên bản: [change-control-design.md](../../thesis/change-control-design.md).
- Gantt: SVG chỉ đọc từ `GET /projects/{id}/cpm`.
- SRS/BRD: job `document.generate` viết JSON theo nhóm mục rồi ghép mẫu cố định. BPMN: job `ai.bpmn_generate` sinh ProcessModel, qua validator, vẽ swimlane SVG (web) và PNG (DOCX).

## 9. Hạ tầng

- Cục bộ: `docker-compose.yml` (postgres, redis, minio, backend, frontend; `celery-worker`/`celery-beat` thuộc profile `legacy-celery`).
- Cloud: [deploy-render-supabase.md](../../deploy-render-supabase.md).
