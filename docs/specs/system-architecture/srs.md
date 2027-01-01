# Đặc tả yêu cầu phần mềm (SRS)
## Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI

Phiên bản 2.5. Tài liệu liên quan: [brd.md](brd.md), [design.md](design.md). Phân cấp: Portfolio -> Project -> Phase / Sprint / Epic / Milestone -> Task -> Subtask. Phần chưa làm được ghi rõ trong từng yêu cầu.

## 1. Xác thực và phân quyền (AUTH)

| ID | Yêu cầu |
|---|---|
| AUTH-01 | JWT: access token 30 phút chỉ giữ trong bộ nhớ client; refresh token 7 ngày trong cookie `httpOnly` do server đặt. Cờ `has-session` (không bí mật) cho Next.js middleware. |
| AUTH-02 | Băm mật khẩu bằng bcrypt. |
| AUTH-03 | RBAC: 34 quyền gán cho 7 vai trò, vai trò gán cho người dùng. |
| AUTH-04 | Đăng nhập Google OAuth 2.0, tự liên kết tài khoản theo email. |
| AUTH-05 | Quên/đặt lại mật khẩu qua email, token dùng một lần (TTL 1 giờ). |
| AUTH-06 | Xác thực email, bật cờ `email_verified`: cần link trong thư cùng phiên đăng nhập hoặc mật khẩu của đúng tài khoản. |
| AUTH-07 | `GET /api/v1/auth/me` trả người dùng kèm `roles` và `permissions`. |

| Vai trò | Quyền chính |
|---|---|
| Admin | Toàn quyền quản lý người dùng, vai trò, audit log; với CR chỉ xem |
| PM | Portfolio/Project, nhân sự, duyệt CR bước 3, phiên bản, xuất tài liệu |
| BA | Duyệt CR bước 1, xem báo cáo tác động |
| PO | Duyệt CR bước 2, theo dõi tiến độ |
| Member | Xem task, ghi giờ, chat dự án |
| Customer | Tạo CR, theo dõi tiến độ |
| Investor | Chỉ đọc số liệu portfolio được cấp |

## 2. Quản trị (ADMIN)

| ID | Yêu cầu |
|---|---|
| ADMIN-01 | `/admin/users`: tạo, sửa, đổi vai trò, bật/tắt `is_active`; không tự vô hiệu chính mình, bảo vệ Admin cuối cùng. |
| ADMIN-02 | `/admin/roles`: CRUD vai trò, gán quyền theo resource; không xóa/đổi tên vai trò "Admin". |
| ADMIN-03 | `/admin/audit`: truy vết thêm/sửa/xóa, lọc theo `entity_type`, phân trang, hiện `old_value`/`new_value`. |

## 3. Dự án và thành viên (PM)

| ID | Yêu cầu |
|---|---|
| PM-01 | CRUD Portfolio, Project, Phase, Sprint, Epic, Milestone, Task, Subtask, Comment (Comment mới có model, chưa có API). |
| PM-02 | Task thuộc Project, tùy chọn gắn Phase, Sprint, Epic, Milestone. |
| PM-03 | Trạng thái task: `TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`, `BLOCKED`. |
| PM-04 | Độ ưu tiên: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`. |
| PM-05 | Trạng thái dự án: `PLANNING`, `ACTIVE`, `ON_HOLD`, `COMPLETED`, `CANCELLED`. |
| PM-06 | Gán người vào dự án (`project_members`) với vai trò PM, BA, PO, Member, Customer. |
| PM-07 | Tiền tệ mặc định VND cho ngân sách và chi phí thực. |

## 4. Phụ thuộc và đường găng (DEP, CPM)

| ID | Yêu cầu |
|---|---|
| DEP-01 | Quan hệ FS, SS, FF, SF kèm `lag_hours`. |
| DEP-02 | Phát hiện và chặn chu trình (thuật toán Kahn). |
| DEP-03 | Tự tính lại CPM khi đổi thời lượng hoặc phụ thuộc; dự án lớn chạy qua job. |
| CPM-01 | Sắp xếp tô-pô đồ thị DAG. |
| CPM-02 | Forward pass: `es`, `ef`. |
| CPM-03 | Backward pass: `lf`, `ls`. |
| CPM-04 | `float_time = ls - es`; `is_critical` khi `abs(float_time) < 0.001`. |
| CPM-05 | Lưu kết quả vào bảng `tasks`. |
| CPM-06 | `GET /api/v1/projects/{id}/cpm` (chỉ đọc); giới hạn `CPM_MAX_TASKS`/`CPM_MAX_DEPENDENCIES`, vượt trả 422 `resource_limit_exceeded`. |
| CPM-07 | Gantt đánh dấu đường găng. |

## 5. Nguồn lực (RM)

| ID | Yêu cầu |
|---|---|
| RM-01 | Phân công nhân sự vào task với `allocated_hours`. |
| RM-02 | Phát hiện quá tải (> 8 giờ/ngày), có xét lịch nghỉ. |
| RM-03 | Cảnh báo `RESOURCE_OVERLOADED` khi phân công. |
| RM-04 | WorkLog: giờ thực tế, ngày, ghi chú. |
| RM-05 | Danh mục kỹ năng và `user_skills` (API quản lý danh mục chưa làm). |
| RM-06 | Quản lý nghỉ phép `leaves` (API chưa làm). |

## 6. Chat và thông báo (CHAT, NOTI)

| ID | Yêu cầu |
|---|---|
| CHAT-01 | Mỗi dự án một kênh chat cho `project_members`. |
| CHAT-02 | WebSocket `/ws/chat/{project_id}?ticket=` với vé một lần 60 giây từ `POST /api/v1/auth/ws-ticket`; tự kết nối lại (exponential backoff). |
| CHAT-03 | Phân phối qua Redis Pub/Sub tới mọi tiến trình. |
| CHAT-04 | Lưu `chat_messages`, lịch sử phân trang theo con trỏ `before_id` qua `GET /api/v1/projects/{id}/messages`. |
| CHAT-05 | Chưa đọc/đã đọc qua `chat_read_states` (`GET /unread-count`, `POST /read`). |
| CHAT-06 | Gửi dự phòng bằng `POST /api/v1/projects/{id}/messages`. |
| NOTI-01 | Đẩy thông báo cá nhân qua `/ws/notifications?ticket=`. |
| NOTI-02 | Task đổi trạng thái, ngày, độ ưu tiên, người làm: thông báo cả nhóm trừ người thao tác. |
| NOTI-03 | Job `cron.reminders` 08:00 (Asia/Ho_Chi_Minh): task bắt đầu hôm nay và task đến hạn ngày mai. |
| NOTI-04 | Chống gửi trùng bằng `last_start_notified_at`, `last_due_soon_notified_at`; reset khi đổi hạn. |
| NOTI-05 | Email (`email.verify`, `email.reset`, `email.invite`) qua SMTP hoặc Resend, ghi `email_logs`; demo cloud đang tắt. |

## 7. AI

Mọi kết quả AI chỉ mang tính tư vấn: không ghi vào `approvals`, không tự áp dụng vào kế hoạch.

| ID | Yêu cầu |
|---|---|
| AI-01 | Sinh kế hoạch (SOP-AI-001): PM xác nhận Agile/Waterfall/Hybrid; job lưu tiến độ theo chủ sở hữu, khôi phục được sau tải lại. |
| AI-02 | Phân tích tác động CR (SOP-AI-002): Scope, Timeline, Budget, Resource; trả `suggested_impact_level` kèm lý do (không hợp lệ thì dùng `derive_impact_level`). |
| AI-03 | Tối ưu lịch (SOP-AI-003): chỉ đề xuất. |
| AI-04 | Gợi ý nhân sự (SOP-AI-004) theo kỹ năng, chi phí, tải, lịch nghỉ; chỉ đề xuất. |
| AI-05 | Phân tích rủi ro (SOP-AI-005), thủ công và `cron.risk` 08:30. |
| AI-06 | Bóc tách BRD/SRS tải lên thành task: chưa làm. |
| AI-07 | Làm rõ yêu cầu: hồ sơ 7 mục (goals, stakeholders, in_scope, out_of_scope, key_features, constraints, success_criteria), trạng thái clear/missing/assumed/skipped; mỗi lượt một câu, tối đa 12 lượt; có "Bỏ qua, tạo luôn"; không ghi đè mục người dùng đã xác nhận. |
| AI-08 | `POST /ai/generate-project-from-brief` chỉ dùng mục clear/assumed, không bịa mục skipped. |
| AI-09 | SRS/BRD viết theo nhóm mục trên mẫu cố định (SRS 3 lượt AI, BRD 4); mục giả định lấy từ hồ sơ; còn mục missing thì trả `needs_clarification`; `language` vi (mặc định) hoặc en. |
| AI-10 | Sinh ProcessModel BPMN, có validator. |
| AI-11 | Hạn mức `AI_DAILY_JOB_LIMIT` (mặc định 20/ngày). |

## 8. Change Request (CR)

Thiết kế chi tiết: [change-control-design.md](../../thesis/change-control-design.md).

| ID | Yêu cầu |
|---|---|
| CR-01 | Khách hàng hoặc thành viên tạo CR kèm mô tả, ước tính thời gian và chi phí. |
| CR-02 | Submit tạo 3 bước BA -> PO -> PM; thiếu vai trò trả 422 `missing_roles`. |
| CR-03 | Chỉ thành viên đúng vai trò của bước hiện hành được quyết định (kể cả người tạo CR); khóa hàng; unique (change_request_id, step_order). |
| CR-04 | Từ chối phải có lý do, các bước sau `CANCELLED`; ghi audit và thông báo. |
| CR-05 | PM duyệt cuối tự tạo snapshot gắn `change_request_id`. |
| CR-06 | Cả 3 bước do người quyết định; AI không là bên duyệt. |
| CR-07 | Mức `MINOR/MODERATE/MAJOR`: người tạo đề xuất, AI gợi ý, PM chốt trước bước BA; hạ từ MAJOR phải có lý do; đổi mức thì mở lại bước đã duyệt ở mức thấp hơn. |
| CR-08 | Chưa chốt mức: 422 `impact_level_unconfirmed`. CR MAJOR phải có báo cáo (AI hoặc `MANUAL`), người duyệt gửi `acknowledged_report_revision` khớp revision hiện tại (`acknowledgement_required`, `impact_report_changed`) và nhận xét (`comment_required`); từ chối không cần. Không duyệt nhanh CR MAJOR từ mobile. |
| CR-09 | `GET /change-requests/{id}/impact-report` (luôn `advisory: true`). `PUT .../impact-report/manual` chỉ PM, chỉ khi chưa có báo cáo AI (409 `ai_report_exists`); mỗi lần ghi đè tăng `revision`. |

## 9. Phiên bản và khôi phục (VER)

| ID | Yêu cầu |
|---|---|
| VER-01 | Snapshot gồm phase, sprint, epic, milestone, task, dependency (không gồm worklog, comment, subtask, assignment); tạo khi PM duyệt CR hoặc baseline thủ công (PM/admin); tối đa 50/dự án. |
| VER-02 | Lưu `project_versions`; API `/projects/{id}/versions`. |
| VER-03 | Diff hai phiên bản hoặc với hiện trạng (`/{a}/diff/{b|current}`), chỉ trả thay đổi. |
| VER-04 | Rollback toàn phần đã gỡ; chỉ còn khôi phục có kiểm soát. |
| VER-05 | `POST /{id}/restore-preview` (không ghi; trả `changes`, `skipped`, `preview_token`) rồi `POST /{id}/restore`; trạng thái đổi giữa hai bước: 409 `preview_outdated`; vượt `RESTORE_MAX_CHANGES`: 422. |
| VER-06 | Chỉ khôi phục `start_date`, `due_date`, `estimated_hours` của task còn tồn tại chưa `DONE`, ngày của phase/sprint/milestone còn tồn tại, dependency giữa task còn tồn tại (bỏ qua nếu tạo chu trình). Không xóa cứng, không tạo lại, không đổi `status`/`progress`/người làm. Tạo snapshot trước khi khôi phục, tính lại CPM. |

## 10. Tài liệu và báo cáo (RPT)

| ID | Yêu cầu |
|---|---|
| RPT-01 | Tải lên và bóc tách tài liệu gốc: chưa làm. |
| RPT-02 | Dashboard: Burndown, Burnup, Velocity, phân bổ trạng thái. |
| RPT-03 | EVA, CPI, SPI, CV, SV. |
| RPT-04 | SRS/BRD DOCX qua job `document.generate`, tải qua proxy kiểm tra quyền; chèn PNG BPMN, lỗi vẽ thì dùng bảng bước. |
| RPT-05 | Gantt chỉ đọc (SVG), đường găng có nhãn chữ, zoom ngày/tuần/tháng, ảo hóa hàng (2000 task); không kéo thả. |
| RPT-06 | XLSX (job `report.xlsx`): sheet Task, Đường găng, CR và duyệt, EVA và Burndown (EVA theo giờ công). |
| RPT-07 | `/projects/[id]/process` vẽ swimlane SVG từ ProcessModel. |

## 11. Cổng nhà đầu tư (INV)

| ID | Yêu cầu |
|---|---|
| INV-01 | `/investor/*` cần quyền `portfolio:read`; xem được portfolio nếu là admin, owner hoặc được cấp (`portfolio_investors`). Dự án đã xóa hoặc không thuộc portfolio trả 404. |
| INV-02 | Admin/owner cấp và thu hồi theo email (`/portfolios/{id}/investors`): không có user 404, không có role Investor 400, đã cấp 200. Ghi audit. |
| INV-03 | Quyền đã cấp chỉ có hiệu lực khi người nhận còn role Investor lúc đọc; thu hồi có hiệu lực ngay. |
| INV-04 | Chỉ trả số liệu tổng hợp cấp dự án, không trả thành viên, task chi tiết, worklog, chat. |
| INV-05 | BAC = `budget` (null nếu <= 0); AC = `actual_cost`; EV = BAC × progress%; PV = BAC × tỷ lệ thời gian trôi (0..1); CPI = EV/AC; SPI = EV/PV; EAC = BAC/CPI; VAC = BAC − EAC; ROI = (`expected_benefit` − C)/C với C = EAC, không có thì BAC (trả `roi_basis`). Thiếu dữ liệu hoặc chia 0 thì null. |
| INV-06 | `health` theo chỉ số kém hơn giữa CPI và SPI: `on_track` >= 0.95, `at_risk` >= 0.85, `off_track` < 0.85, `unknown` khi cả hai null. |
| INV-07 | Tổng portfolio chỉ cộng dự án cùng tiền tệ và có BAC, tính lại tỷ số từ tổng; dự án bị loại có `exclusion_reason` (`currency_mismatch`, `no_budget`). `overdue_projects` bỏ qua `COMPLETED`, `CANCELLED`. |
| INV-08 | Số câu SQL mỗi request cố định, overview tối đa 6 câu. |
