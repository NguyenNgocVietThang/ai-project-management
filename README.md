<p align="center">
  <img src="docs/assets/banner.svg" alt="AI Project Planning và Portfolio Management System" width="100%">
</p>

# Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI

Web (Next.js) và app Android (Expo) dùng chung một backend FastAPI để lập kế hoạch dự án, kiểm soát thay đổi và theo dõi danh mục. AI chỉ đề xuất, con người quyết định.

![Sơ đồ kiến trúc](docs/assets/architecture.svg)

## Thành phần

| Thư mục | Nội dung |
|---|---|
| `backend/` | FastAPI, SQLAlchemy 2 async, Alembic, PostgreSQL 16, Python 3.11+ |
| `frontend/` | Next.js 15 (App Router), React 18, TypeScript, TanStack Query, Zustand, Tailwind, next-intl |
| `mobile/` | Expo SDK 56, xem [mobile/README.md](mobile/README.md) |
| Hạ tầng | Redis (bus WebSocket), MinIO (cục bộ) hoặc Supabase Storage, xKiro (AI, API tương thích OpenAI) |

## Kiến trúc tóm tắt

- Phân tầng: endpoints -> services -> repositories -> models.
- Tác vụ nặng (AI, email, CPM lớn, DOCX/XLSX) chạy bằng durable jobs: bảng `jobs`, outbox cùng transaction, runner trong tiến trình FastAPI. Cron gọi `POST /api/v1/internal/jobs/schedules` (08:00 nhắc việc, 08:30 quét rủi ro, giờ `Asia/Ho_Chi_Minh`). Mã Celery trong `app/workers/` chỉ còn kế thừa.
- WebSocket: `/ws/chat/{project_id}`, `/ws/notifications`, xác thực bằng vé dùng một lần từ `POST /api/v1/auth/ws-ticket` (60 giây); không đưa JWT lên query string.
- Auth: access token 30 phút giữ trong bộ nhớ, refresh token 7 ngày trong cookie `httpOnly`. Client gửi `X-Client: android` nhận refresh token trong body.
- RBAC: 7 vai trò (Admin, PM, BA, PO, Member, Customer, Investor), 34 quyền.
- API: 35 REST router, nguồn chuẩn là [router.py](backend/app/api/v1/router.py); `leaves`, `skills`, `system` còn là stub, chưa mount. Swagger tại `http://localhost:8000/docs` (chỉ development).
- DB: 41 bảng, head Alembic `20261101_cr_impact_level`.

## Trạng thái

Đã có: auth/RBAC/admin, portfolio/project/WBS/task, CPM và Gantt chỉ đọc, chat và thông báo realtime, AI (làm rõ yêu cầu, sinh kế hoạch, tác động, tối ưu lịch, gợi ý nhân sự, rủi ro, BPMN), duyệt Change Request BA -> PO -> PM theo mức tác động, phiên bản và khôi phục có kiểm soát, SRS/BRD DOCX, XLSX, Investor dashboard, backend cho mobile, khung app Android.

Việc còn mở: [tasks/todo.md](tasks/todo.md).

## Chạy cục bộ

Cần `backend/.env` (sao chép từ `backend/.env.example`).

```powershell
docker compose up -d
```

Mở `http://localhost:3000`. Đừng trộn `localhost` với `127.0.0.1` vì cookie đăng nhập gắn theo hostname. Compose chỉ mở cổng 8000 và 3000 trên IPv4 (mở cả IPv6 thì WSL trên Windows có thể giữ `::1` mà không chuyển tiếp). Celery cũ nằm trong profile `legacy-celery`.

Chạy thủ công (cần sẵn PostgreSQL, Redis, MinIO):

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
Copy-Item .env.example .env
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload --port 8000
```

Script seed lấy mật khẩu admin từ `SEED_ADMIN_PASSWORD`; nếu không đặt thì sinh ngẫu nhiên và chỉ in một lần.

```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
```

`NEXT_PUBLIC_WS_URL` là origin trần, không có đuôi `/ws`. Biến môi trường: [backend/.env.example](backend/.env.example), [frontend/.env.example](frontend/.env.example), [.env.production.example](.env.production.example).

## Kiểm thử

Backend chạy từ thư mục gốc:

```powershell
backend\.venv\Scripts\python -m pytest backend/tests -c backend/pyproject.toml -q
```

Frontend chạy trong `frontend/`: `npm run lint`, `npm run type-check`, `npm test`, `npm run build`.

## Quy tắc phát triển

- Comment mã và tài liệu bằng tiếng Việt, tên biến và tên tệp bằng tiếng Anh. Markdown không dùng emoji.
- Phân quyền bằng `require_roles()` / `require_permissions()`. Không chặn event loop: tác vụ nặng đưa vào durable jobs.
- Sau khi sửa mã, chạy `graphify update .`.

## Tài liệu

| Tài liệu | Nội dung |
|---|---|
| [BRD](docs/specs/system-architecture/brd.md), [SRS](docs/specs/system-architecture/srs.md), [Thiết kế](docs/specs/system-architecture/design.md) | Yêu cầu và kiến trúc |
| [Sequence SOP](docs/specs/system-architecture/Sequence%20SOP/), [ERD](docs/diagrams/erd_ai_project_management.html) | Sơ đồ (ERD theo 34 bảng gốc) |
| [Triển khai](docs/deploy-render-supabase.md) | Render Free + Supabase Free |
| [Design system](docs/design-system.md), [i18n](docs/i18n.md) | Quy tắc giao diện |
| [Lộ trình Android](docs/mobile/ANDROID_ROADMAP.md) | App di động |
| [Đồ án](docs/thesis/README.md) | Hồ sơ đồ án tốt nghiệp |

Tác giả: Nguyễn Ngọc Việt Thắng. Repo chưa có tệp `LICENSE`.
