# Triển khai Render Free + Supabase Free

Việc nghiệm thu còn mở: [tasks/todo.md](../tasks/todo.md). Tên biến môi trường đầy đủ: `.env.production.example`; hạ tầng: `render.yaml`.

## Kiến trúc và quota

- Hai Web Service Free: frontend Next.js (cần Node server, không export static được) và backend FastAPI một Uvicorn worker; một Key Value Free làm bus WebSocket. Jobs và trạng thái bảo mật lưu trong Postgres. Không dùng Celery worker, Beat, Render Cron, Render Postgres.
- Hai web service **dùng chung 750 giờ/tháng**: không thể chạy cả hai 24/7, chấp nhận sleep và cold start (đo thật khoảng 43 giây; trong lúc đó proxy có thể trả 502). Không ping giữ thức.
- Không gộp hai dịch vụ vào 512 MB (chưa đo được peak AI/CPM trên Linux). Runner concurrency 1; pool ứng dụng 3+1 và pool bảo mật riêng 1+0 (tối đa 5 connection).
- Supabase Free: DB 500 MB, Storage 1 GB, pause sau một tuần không hoạt động. Resend Free: 3000 email/tháng, 100/ngày.

## Thiết lập lần đầu

1. Tạo workspace Render Free và project Supabase Free (Singapore). Không bật nâng cấp, add-on, auto-upgrade, auto-topup. `render.yaml` ghi `plan: free`.
2. Email (tùy chọn): Resend, xác minh sender, đặt `EMAIL_PROVIDER=resend`, `RESEND_API_KEY`, `EMAIL_FROM`. Chưa có sender thì để `disabled`: đăng ký vẫn tạo tài khoản nhưng không xác minh được (tài khoản dùng thử nên do Admin tạo, được đánh dấu đã xác minh), quên mật khẩu và gửi lại xác minh trả 503, thêm thành viên không gửi lời mời. Muốn bật email thì đổi cả giá trị `EMAIL_PROVIDER` trong `render.yaml`. SMTP chỉ cho development.
3. `DATABASE_URL` dạng `postgresql+asyncpg://` (percent-encode mật khẩu), dùng **Session pooler cổng 5432** hoặc direct, `DATABASE_SSL=true`. Nếu buộc dùng transaction pooler 6543 thì đặt `DATABASE_DISABLE_PREPARED_STATEMENTS=true` và kiểm thử thật.
4. Migration chạy từ máy cục bộ/CI, trong `backend/`: `python -m alembic upgrade head` (backup trước). Không chạy tự động mỗi startup; không `stamp head` cho DB chưa đối chiếu.
5. Chạy `supabase/private-data.sql`. Tắt Data API nếu không dùng; RLS không có policy cho anon/authenticated; backend dùng role owner/BYPASSRLS. Không thêm public policy để chữa lỗi quyền. Giữ auth của ứng dụng, không chuyển sang Supabase Auth.
6. Storage bucket `ai-project-files`, **Public OFF**, `STORAGE_PROVIDER=supabase`, service-role key chỉ ở backend. Avatar tối đa 5 MiB, chuẩn hóa 512x512, `private,no-store`. URL ký sống 300 giây, ai có URL đều dùng được đến hết hạn. Chuyển từ MinIO: copy đúng object key, kiểm checksum, không xóa nguồn.
7. Tạo dịch vụ theo `render.yaml`. Frontend chỉ giữ URL public và `BACKEND_PROXY_ORIGIN`; không đưa khóa vào `NEXT_PUBLIC_*`.
8. Đặt `ALLOWED_HOSTS`, `CORS_ORIGINS`, `FRONTEND_URL` theo hostname thật: đăng nhập, làm mới và đăng xuất chỉ nhận request từ `FRONTEND_URL` hoặc `CORS_ORIGINS`, sai tên thì trả 403. Frontend: `NEXT_PUBLIC_API_URL=/api/v1`, `NEXT_PUBLIC_WS_URL=wss://BACKEND.onrender.com`, `BACKEND_PROXY_ORIGIN=https://BACKEND.onrender.com` (proxy để cookie là first-party). Google OAuth callback đi qua frontend: `https://FRONTEND.onrender.com/api/v1/oauth/google/callback`.
9. `TRUST_PROXY_HEADERS=false` cho tới khi xác minh proxy ghi đè `X-Forwarded-For`.
10. Bật pg_cron, pg_net, Vault; thêm secret `demo_backend_origin`, `demo_cron_secret` (bằng `CRON_SECRET`); chạy `supabase/setup-cron.sql` (UTC 01:00/01:30 = 08:00/08:30 Việt Nam, retry +2/+5 phút, khóa theo ngày chống trùng).

## Tác vụ, lỗi và resume

- AI chỉ gọi model `access_tier=free` (kiểm tra `GET /v1/models`): model của tác vụ, rồi `XKIRO_FREE_FALLBACK_MODELS`, tối đa ba. 403/404/429 thì thử model sau; 400/401/402 dừng. Timeout/5xx sau khi gửi không tự gọi model khác.
- Job timeout 180 giây, lease 240 giây, tối đa 3 lần. Đã gửi provider mà chưa lưu được phản hồi: job FAILED `external_outcome_unknown`, người dùng chủ động tạo yêu cầu mới. Phản hồi đã staged được dùng lại sau restart.
- Quota 20 lần gọi AI/ngày toàn ứng dụng (kể cả retry), tối đa 1000 task khi phân tích, 150 task/50 phase khi sinh dự án. Hết quota: `ai_quota_exceeded`.
- CPM đến 300 task chạy đồng bộ, lớn hơn chạy qua job; trần 2000 task/10000 dependency (`resource_limit_exceeded`, giữ lịch cũ).
- Email dùng idempotency key, chỉ retry trong 23 giờ; không gửi link đã hết hạn hoặc bị thay.
- Catch-up lịch chỉ trong ngày, tối đa 12 giờ sau giờ hẹn, batch 20.
- Supabase pause: Resume, kiểm tra TLS/Storage/Cron rồi mở lại. Mất Redis không mất dữ liệu bảo mật (lưu Postgres; DB lỗi thì trả 503).
- Đổi từ security store Redis sang Postgres, hoặc restore DB cũ: vô hiệu mọi phiên (tăng `users.auth_version` hoặc xoay `SECRET_KEY`).

## Theo dõi và backup

- Render: tổng giờ, bandwidth, build minutes, memory, restart. Supabase: DB, Storage, egress, connections.
- Cron "success" chỉ nghĩa là đã gửi HTTP: đối chiếu `cron.job_run_details`, `demo_ops.cron_http_requests` JOIN `net._http_response`, và `select status,kind,count(*) from jobs group by status,kind;`. Không dump Vault hay header.
- Jobs kết thúc quá 7 ngày được tự dọn.
- Backup: `pg_dump --format=custom --file=demo-backup.dump`, mật khẩu qua env/pgpass, `PGSSLMODE=verify-full`. Storage phải backup riêng. Thử `pg_restore --no-owner --no-acl` vào DB test trước.

## Push FCM và phiên bản app

Mặc định `PUSH_PROVIDER=disabled`. Để bật:

1. Tạo Firebase project (Spark), thêm app Android; không commit `google-services.json`.
2. Tạo private key cho service account vai trò **Firebase Cloud Messaging API Admin**, bật FCM API v1.
3. Trên backend đặt `PUSH_PROVIDER=fcm`, `FCM_PROJECT_ID`, `FCM_SERVICE_ACCOUNT_JSON` (một dòng), rồi xóa file JSON. Thiếu biến hoặc dùng `fake` ngoài development thì backend từ chối khởi động.

Mỗi (thông báo × thiết bị) là một job `push.send` (hết hạn 6 giờ); token `UNREGISTERED` tự thu hồi. Push giao ít nhất một lần và hiển thị tiêu đề gốc trên màn hình khóa.

Phiên bản app: `APP_MIN_SUPPORTED_VERSION`, `APP_LATEST_VERSION`, `MAINTENANCE_MODE`, đọc qua `GET /api/v1/app/config`. Đổi API cho app thì chạy `python backend/scripts/export_openapi.py` và commit `mobile/openapi/openapi.json` (CI kiểm tra lệch).
