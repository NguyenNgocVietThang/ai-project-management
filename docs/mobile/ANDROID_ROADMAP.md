# Lộ trình ứng dụng Android

App mobile là mô-đun trọng tâm của đồ án ([scope.md](../thesis/scope.md)). Cách chạy và demo: [mobile/README.md](../../mobile/README.md). Trình tự và ngân sách thời gian: [thesis-revision-plan.md](../../tasks/thesis-revision-plan.md) (B6–B9).

## 1. Phạm vi và quyết định

App chỉ phục vụ việc cần làm ngay trên điện thoại: thông báo, việc được giao, ghi giờ, chat, duyệt CR, số liệu tóm tắt. Gantt, AI sinh dự án, BPMN, Admin, Versioning giữ trên web.

- Đã chốt: Expo React Native + TypeScript; ưu tiên Member rồi BA/PO/PM; mã ở `mobile/` cùng repo; được sửa backend; nghiệm thu bằng APK nội bộ. Còn mở: có làm iOS về sau hay không.
- Kiến trúc: Expo Router, TS strict, TanStack Query, Zod, `expo-secure-store` (refresh token; access token chỉ trong bộ nhớ), refresh single-flight, WebSocket khi foreground và FCM khi nền, i18next vi/en, kiểu API sinh từ `mobile/openapi/openapi.json`, Jest + RNTL, Maestro cho E2E.
- Mỗi giai đoạn: trình kế hoạch chi tiết và chờ chủ dự án xác nhận trước khi viết mã. Không phá hành vi web.

## 2. Tiến độ

| Giai đoạn | Trạng thái |
|---|---|
| 0 — Backend (`X-Client: android`, `/devices`, job `push.send`, `/app/config`, OpenAPI) | Xong; FCM thật chưa nghiệm thu |
| 1 — Khung app, đăng nhập, thông báo, Việc của tôi, timer | Đã triển khai (`666f549`); chờ nghiệm thu trên thiết bị và APK `preview` |
| 2 — Push, chat, duyệt CR | Chưa bắt đầu |
| 3 — Dashboard, offline, phát hành | Chưa bắt đầu |

## 3. Giai đoạn 2 — Push, chat, duyệt CR

| Mục | Nội dung |
|---|---|
| 2.1 FCM | Xin quyền (Android 13+), đăng ký/làm mới token qua `POST /devices`, hủy khi đăng xuất |
| 2.2 Deep link | Mở đúng màn hình theo `related_entity_type/id` (Task, CR, chat) |
| 2.3 Chat | Lịch sử, gửi, chưa đọc; WebSocket foreground với vé `/auth/ws-ticket`, kết nối lại có backoff |
| 2.4 Duyệt CR | CR chờ tôi duyệt, huy hiệu mức, báo cáo AI nhãn "Khuyến nghị", duyệt/từ chối có lý do; CR MAJOR bắt buộc tick đã đọc và nhận xét |
| 2.5 Nút trên thông báo | Chỉ cho CR MINOR/MODERATE (xác nhận sinh trắc nếu bật); MAJOR mở chi tiết |
| 2.6 Bản tin sáng | Gộp nhắc việc và rủi ro thành một push |

Nghiệm thu: push tới khi app nền/đã đóng, bấm mở đúng đích; chat realtime và tự phục hồi; duyệt từ app cho kết quả giống web; không lộ dữ liệu dự án người dùng không phải thành viên.

## 4. Giai đoạn 3 — Mở rộng và phát hành

| Mục | Nội dung |
|---|---|
| 3.1 Dashboard | KPI (`/dashboards/summary`), tiến độ; chỉ đọc cho Investor/Customer |
| 3.2 Offline timesheet | SQLite + hàng đợi; trùng khoảng giờ thì ưu tiên máy chủ và báo người dùng |
| 3.3 Tài liệu (ngoài phạm vi đồ án) | Chụp/chọn tệp, tải lên; bóc tách AI chờ backend |
| 3.4 Bảo mật | Khóa sinh trắc, ẩn nội dung ở đa nhiệm, cảnh báo root |
| 3.5 Phát hành | EAS Build, keystore do chủ dự án giữ, Play Internal Testing, ép nâng cấp qua `min_supported_version` |

Nghiệm thu: E2E Maestro đăng nhập -> nhận push -> duyệt CR -> ghi giờ; thử offline giữa chừng.

## 5. Sau đồ án (chỉ là ý tưởng)

Giám sát lỗi và EAS Update; hồ sơ Play Store, chính sách riêng tư, xóa tài khoản; iOS; widget; đồng bộ Google Calendar; nghỉ phép (`leaves`); nhập việc bằng giọng nói.

## 6. Đăng nhập Google (đã khảo sát, chưa làm)

Luồng web redirect về `FRONTEND_URL` và client Google loại Web nên app chưa dùng được. Đề xuất: **app dùng Google Sign-In gốc lấy ID token, gửi `POST /auth/oauth/google/mobile` (endpoint mới) kèm `X-Client: android`**; backend xác minh JWKS, `aud` trong danh sách cho phép, `exp`, `email_verified` rồi dùng lại logic liên kết tài khoản (giữ test chống chiếm tài khoản). Không sửa luồng web. Chủ dự án cần tạo OAuth client loại Android (package name + SHA-1). Cần development build, không chạy trong Expo Go.

## 7. Rủi ro

Cold start Render (màn hình chờ, timeout dài, retry); refresh song song gây đăng xuất (single-flight); hãng máy tiết kiệm pin chặn push; nội dung nhạy cảm trên màn hình khóa; lệch API web/mobile (sinh kiểu từ OpenAPI trong CI).
