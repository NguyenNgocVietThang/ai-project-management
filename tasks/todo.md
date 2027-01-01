# Việc còn mở

Kế hoạch đồ án theo bước: [thesis-revision-plan.md](thesis-revision-plan.md).

## Nghiệm thu cloud (Render + Supabase)

- [ ] Xác nhận avatar nằm trong bucket private `ai-project-files` và tải lại được sau khi backend khởi động lại.
- [ ] Chạy đủ luồng trên bản deploy hiện tại với AI thật (danh sách ở [hướng dẫn triển khai](../docs/deploy-render-supabase.md)).
- [ ] Supabase dashboard từng báo 113 lỗi Postgres/60 phút (2026-10-12): xem Logs Explorer, kiểm tra RLS và quyền `anon` trên schema public.
- [ ] Email giao dịch đang tắt có chủ đích (`EMAIL_PROVIDER=disabled`, chưa có tên miền/sender).

## Mobile

- [ ] Nghiệm thu app trên thiết bị/emulator, cài APK `preview` (chưa chạy EAS Build).
- [ ] Gửi push FCM thật (chưa có Firebase project).
- [ ] Đăng nhập Google trên Android (xem lộ trình).

## Sản phẩm

- [ ] Upload và bóc tách tài liệu gốc BRD/SRS bằng AI.
- [ ] Giao diện cho `GET /investor/projects/{id}` và `risk_distribution`.
- [ ] `/leaves`, `/skills`, `/system` còn là stub.
- [ ] Task đã lưu trữ vẫn bị tính trong `project_task_counts` (dashboard và investor).
- [ ] Lỗi cấp quyền investor từ backend hiển thị tiếng Anh; cấp đồng thời hai lần có thể trả 500.
- [ ] Thu hồi device token khi đổi mật khẩu; rate limit `/auth/refresh` theo thiết bị; chế độ bảo trì chưa chặn API.
- [ ] Khi tắt email: trang quên mật khẩu vẫn hứa gửi liên kết; app Android chỉ báo lỗi chung cho tài khoản chưa xác minh; Admin không có nút đánh dấu đã xác minh.
- [ ] Đăng nhập Google vào tài khoản chưa xác minh sẽ gỡ mật khẩu mà không báo; app Android phải đặt mật khẩu mới trên web.
- [ ] Email khác chữ hoa thường tạo được hai tài khoản.
