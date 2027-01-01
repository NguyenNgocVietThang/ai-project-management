# Graph Report - AI Project Planning & Portfolio Management system  (2027-01-02)

## Corpus Check
- 743 files · ~564,054 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 6135 nodes · 20334 edges · 221 communities (191 shown, 15 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1890 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9e05f951`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- users/page.tsx
- Button
- context.tsx
- Project
- portfolios/page.tsx
- AuditLog
- test_auth_cookies.py
- NotificationType
- unittest_mock
- UnauthorizedException
- utils.ts
- document_service.py
- AdminUserService
- test_push_adapter.py
- test_bpmn_schema.py
- ChangeRequestDetail.tsx
- wbs_service.py
- endpoints/auth.py
- test_ws_hardening.py
- users.py
- as_user
- swimlaneLayout.ts
- ChatPanel.tsx
- make_user
- process_png.py
- test_process_png.py
- ClarifyItem
- compilerOptions
- dependencies
- fixture
- mobile/package.json
- login_throttle.py
- process_model_service.py
- durable_jobs.py
- cn
- worklogs.py
- test_auth_mobile_client.py
- InvestorService
- test_cpm_scheduling.py
- diff_snapshots
- app/layout.tsx
- typing
- run_risk_analysis
- ConflictException
- test_cloud_adapters.py
- documents.py
- DeviceService
- sqlalchemy
- StorageService
- test_email_disabled.py
- endpoints/ai.py
- RestoreDialog.tsx
- ProjectService
- useCPM.test.tsx
- env.py
- test_requirement_brief_schema.py
- admin.py
- RoleService
- test_impact_analyzer.py
- system.py
- schemas/process_model.py
- Thiết kế kiến trúc hệ thống
- test_auth_password_recovery.py
- Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI
- list_notifications
- test_investor_portal.py
- investor.types.ts
- document_writer.py
- client.ts
- main.py
- test_auth_email_verification.py
- test_resource_warnings.py
- request_xlsx_report
- projects.py
- RequirementClarifier.tsx
- ProjectOverviewCharts.tsx
- security_state_service.py
- AGENTS.md
- test_evm.py
- test_dashboard_metrics.py
- test_resource_recommender.py
- PortfolioService
- test_xlsx_report_job.py
- durable_handlers.py
- hooks.ts
- WBSService
- leaves.py
- evm.py
- wbs/page.tsx
- test_document_generation_job.py
- useDocuments.ts
- test_oauth_account_takeover.py
- test_cr_impact_level.py
- app/_layout.tsx
- approval_service.py
- oauth_state_store.py
- Tài liệu yêu cầu nghiệp vụ (BRD)
- DashboardService
- devDependencies
- next.config.js
- pytest
- test_route_exposure.py
- Settings
- 2. Mức tác động CR
- project_versions.py
- test_devices_api.py
- _persist_plan
- middleware.ts
- AIResponseError
- AuthService
- test_docx_renderer.py
- layout.ts
- playwright
- ConnectionManager
- frontend/package.json
- list_portfolios
- dashboard.types.ts
- errors.ts
- useXlsxExport.ts
- date_utils.py
- tasks.py
- report_service.py
- PortfolioUpdate
- alembic
- .eslintrc.json
- useProcessModel.ts
- User
- next-env.d.ts
- dependencies
- test_portfolio_project_core.py
- Kế hoạch đánh giá hệ thống
- BudgetVsEacChart.tsx
- ProjectMethodology
- BurndownChart.tsx
- test_openapi_export.py
- RecentActivityFeed.tsx
- ref_fs
- test_xlsx_renderer.py
- scripts
- RequirementBrief
- project_service.py
- create_dependency
- list_investor_portfolios
- skills.py
- _SheetWriter
- auth_service.py
- sprints.py
- ai.service.ts
- Role
- ForbiddenException
- test_user_profile_settings.py
- Lộ trình ứng dụng Android
- ProjectCreate
- Design system (web)
- schemas/task.py
- endpoints/app_config.py
- tasks/page.tsx
- field_validator
- schedule-optimization.types.ts
- docx_renderer.py
- get_redis
- client.test.ts
- PortfolioRepository
- ChartTooltip.tsx
- get_investor_service
- Task
- jobPolling.ts
- AdminUserResponse
- scripts
- get_dashboard_summary
- App Android
- test_rate_limit.py
- ui-copy.test.ts
- Đặc tả yêu cầu phần mềm (SRS)
- ChatService
- Triển khai Render Free + Supabase Free
- list_jobs
- expo
- 2. Phạm vi 3 tầng
- test_route_trailing_slash.py
- Kế hoạch triển khai điều chỉnh ĐATN
- list_audit_logs
- Việc còn mở
- B5 · Đánh giá kế hoạch dự án do AI tạo
- devDependencies
- Settings
- README.md
- Job
- Hồ sơ điều chỉnh Đồ án tốt nghiệp
- test_security_state.py
- resource-recommendation.service.ts
- ref_node_assert
- ref_path
- socket
- uvicorn
- plan_metrics.py
- ref_assert
- next-intl
- Phản hồi góp ý của GVHD về đề cương ĐATN
- ref_c
- mobile/tsconfig.json
- eslint.config.js
- vitest.config.mts
- test_authz_matrix.py
- get_critical_path
- resource_leveling

## God Nodes (most connected - your core abstractions)
1. `User` - 326 edges
2. `next-intl` - 163 edges
3. `cn()` - 130 edges
4. `Project` - 121 edges
5. `Task` - 115 edges
6. `ForbiddenException` - 109 edges
7. `Job` - 107 edges
8. `NotFoundException` - 106 edges
9. `make_user()` - 105 edges
10. `ConflictException` - 96 edges

## Surprising Connections (you probably didn't know these)
- `test_status_graph_supports_normal_block_and_reopen_flows()` --uses--> `TaskStatus`  [INFERRED]
  backend/tests/unit/test_phase2_task_wbs.py → backend/app/models/task.py
- `test_labels_column_type_matches_the_database()` --uses--> `Task`  [INFERRED]
  backend/tests/unit/test_schema_and_query_shape.py → backend/app/models/task.py
- `generate_project()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/endpoints/ai.py → backend/app/models/user.py
- `generate_project_from_brief()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/endpoints/ai.py → backend/app/models/user.py
- `list_audit_logs()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/endpoints/audit_timeline.py → backend/app/models/user.py

## Import Cycles
- None detected.

## Communities (221 total, 15 thin omitted)

### Community 0 - "users/page.tsx"
Cohesion: 0.07
Nodes (50): AdminRolesPage(), AdminUsersPage(), activePanels, canReceiveFocus(), Modal(), ModalProps, topPanel(), DeleteRoleDialog() (+42 more)

### Community 1 - "Button"
Cohesion: 0.05
Nodes (66): LoginPageProps, Alert(), AlertProps, VARIANT_CLASSES, Button, buttonClasses(), Input, InputProps (+58 more)

### Community 2 - "context.tsx"
Cohesion: 0.10
Nodes (24): Startup(), start(), fetchConfig(), refresh(), restore(), components, $defs, operations (+16 more)

### Community 3 - "Project"
Cohesion: 0.05
Nodes (54): Project, TaskStatus, enqueue_due_schedules(), Lịch hằng ngày theo ngày Việt Nam; chỉ chạy bù trong khung của hôm nay., run_daily_batch(), AsyncSession, Thông báo cho đội về task bắt đầu hôm nay và task sắp đến hạn, idempotent theo…, sweep_task_dates() (+46 more)

### Community 4 - "portfolios/page.tsx"
Cohesion: 0.09
Nodes (42): PortfoliosPage(), DeletePortfolioDialog(), PortfolioCardProps, PortfolioForm(), PortfolioFormProps, PortfolioList(), portfolioKeys, useCreatePortfolio() (+34 more)

### Community 5 - "AuditLog"
Cohesion: 0.10
Nodes (31): get_client_ip(), get_current_project_id(), Context theo từng request mà code ở tầng service cần nhưng không được truyền…, Dự án của request hiện tại, hoặc None với thao tác không thuộc dự án nào (quản…, set_current_project_id(), AuditLog, PortfolioInvestor, grant_setup() (+23 more)

### Community 6 - "test_auth_cookies.py"
Cohesion: 0.13
Nodes (26): _base(), clear_session_cookies(), _media_path(), Any, Response, Cookie phiên do server đặt. refresh/media là httpOnly, path bó hẹp; session chỉ…, Đặt cookie phiên sau khi đăng nhập, refresh, hoặc đổi mã OAuth., Refresh token của người gọi: ưu tiên cookie, sau đó tới body. (+18 more)

### Community 7 - "NotificationType"
Cohesion: 0.10
Nodes (30): Endpoint thông báo – Phase 3.3 GET /notifications/ → Liệt kê thông báo (phân…, publish(), publish_many(), Any, Broadcast xuyên tiến trình: publish tới Redis; việc phân phối tới các kết nối…, Publish nhiều message trong một vòng round-trip Redis., Notification, NotificationType (+22 more)

### Community 8 - "unittest_mock"
Cohesion: 0.12
Nodes (24): run_email(), EmailDeliveryError, _mail_config(), RuntimeError, An toàn để lưu cùng job lỗi; không chứa nội dung phản hồi của provider., _send(), send_email_verification_email(), send_password_reset_email() (+16 more)

### Community 9 - "UnauthorizedException"
Cohesion: 0.09
Nodes (22): ServiceUnavailableException, UnauthorizedException, Kiểm tra chính sách mật khẩu dùng chung giữa đăng ký và đặt lại mật khẩu., validate_password_policy(), field_validator, ChangePasswordRequest, DeleteAccountRequest, BaseModel (+14 more)

### Community 10 - "utils.ts"
Cohesion: 0.06
Nodes (58): Metric(), PortfolioDetailPage(), ProjectsPage(), Avatar(), AvatarProps, ADMIN_SEGMENTS, BreadcrumbContext, BreadcrumbProvider() (+50 more)

### Community 11 - "document_service.py"
Cohesion: 0.07
Nodes (52): ABC, AmbiguousJobError, JobError, JobResult, PermanentJobError, Exception, Chạy job bền có giới hạn, transaction ngắn bao quanh việc gọi ra ngoài., RetryableJobError (+44 more)

### Community 12 - "AdminUserService"
Cohesion: 0.19
Nodes (27): AdminUserCreate, AdminUserUpdate, AdminUserService, AsyncSession, User, Chặn leo thang quyền qua is_superuser và role_ids. So với giá trị đã lưu, nên…, Quản lý người dùng chỉ dành cho Admin: list/create/update/deactivate bất kỳ tài…, build_db() (+19 more)

### Community 13 - "test_push_adapter.py"
Cohesion: 0.19
Nodes (26): PushDeliveryError, RuntimeError, Gửi một push tới một thiết bị., An toàn để lưu vào lỗi của job; không chứa phản hồi của provider., send_push(), fcm_settings(), asyncio, fixture (+18 more)

### Community 14 - "test_bpmn_schema.py"
Cohesion: 0.12
Nodes (44): lint_process_model(), process_steps_table(), ProcessModel, Toàn bộ quy trình: làn, nút và luồng, đã kiểm tra tính toàn vẹn đồ thị., Các cảnh báo không chặn (mô hình vẫn hợp lệ và vẽ được)., Bảng các bước tuần tự, dùng làm dự phòng trong DOCX khi vẽ sơ đồ lỗi., process_model_steps(), Bảng các bước từ quy trình (B1) theo định dạng `process_steps` của renderer… (+36 more)

### Community 15 - "ChangeRequestDetail.tsx"
Cohesion: 0.06
Nodes (62): ChangeRequestDetailPage(), ApprovalChain, ApprovalRole, approvalService, ApprovalStep, ApprovalStepStatus, IMPACT_ERROR_CODES, ImpactErrorCode (+54 more)

### Community 16 - "wbs_service.py"
Cohesion: 0.06
Nodes (66): create_epic(), delete_epic(), get_epic(), list_epics(), CurrentUser, CurrentVerifiedUser, delete, get (+58 more)

### Community 17 - "endpoints/auth.py"
Cohesion: 0.09
Nodes (51): AuthServiceDep, create_websocket_ticket(), exchange_oauth_code(), forgot_password(), get_me(), login(), logout(), CurrentUser (+43 more)

### Community 18 - "test_ws_hardening.py"
Cohesion: 0.07
Nodes (40): asyncio, chat_ws(), _is_still_a_member(), _MessageBudget, Query, websocket, Bộ đếm cửa sổ trượt cho một socket., Người dùng còn quyền truy cập dự án không; watchdog gọi định kỳ để ngắt người… (+32 more)

### Community 19 - "users.py"
Cohesion: 0.12
Nodes (37): AdminUserServiceDep, change_password(), connect_social_account(), create_user(), deactivate_account(), deactivate_user(), disconnect_social_account(), get_avatar() (+29 more)

### Community 20 - "as_user"
Cohesion: 0.16
Nodes (29): as_user(), Client đã xác thực với tư cách `user`; ghi đè dependency xác thực vì test ở đây…, asyncio, test_loi_ich_ky_vong_am_bi_tu_choi(), test_pm_cap_nhat_va_doc_lai_loi_ich_ky_vong(), asyncio, Tài nguyên của dự án này không được rò rỉ sang dự án khác., test_a_pm_cannot_open_a_task_from_another_project() (+21 more)

### Community 21 - "swimlaneLayout.ts"
Cohesion: 0.08
Nodes (32): clip(), NodeShape(), ProcessDiagram(), model, wrap(), ZOOM_STEPS, BACK_EDGE_DROP, COL_W (+24 more)

### Community 22 - "ChatPanel.tsx"
Cohesion: 0.07
Nodes (43): NotificationsPage(), ProjectChatPage(), ChatMessageItem(), Props, ChatPanel(), handleSend(), Props, chatKeys (+35 more)

### Community 23 - "make_user"
Cohesion: 0.28
Nodes (26): DeviceToken, reset_fake(), make_user(), add_device(), fake_push(), _jobs(), _notify(), asyncio (+18 more)

### Community 24 - "process_png.py"
Cohesion: 0.13
Nodes (20): _arrow_head(), _Box, _draw_lines(), _font_path(), _has_vietnamese_glyphs(), _line_height(), _load_font(), _ranks() (+12 more)

### Community 25 - "test_process_png.py"
Cohesion: 0.20
Nodes (18): prepare_process_section(), Trả (PNG sơ đồ hoặc None, bảng bước dự phòng, cảnh báo). Vẽ lỗi thì DOCX dùng…, _render_and_store(), ProcessRenderError, RuntimeError, Vẽ quy trình thành PNG (bytes)., Không vẽ được sơ đồ quy trình; nơi gọi chuyển sang bảng các bước., render_process_png() (+10 more)

### Community 26 - "ClarifyItem"
Cohesion: 0.33
Nodes (5): ClarifyItem, ClarifyResponse, BaseModel, model_validator, Đánh giá của AI cho một mục; AI chỉ được dùng `clear` hoặc `missing`.

### Community 27 - "compilerOptions"
Cohesion: 0.06
Nodes (30): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+22 more)

### Community 28 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, axios, clsx, date-fns, @dnd-kit/core, @dnd-kit/sortable, @hookform/resolvers, js-cookie (+12 more)

### Community 29 - "fixture"
Cohesion: 0.25
Nodes (9): _disable_rate_limiting(), event_loop(), AsyncSession, fixture, Role, Tắt rate limit theo TỪNG test rồi khôi phục, để không rò rỉ sang test khác., Các vai trò dự án cùng một permission tối thiểu để kiểm tra RBAC., seed_roles() (+1 more)

### Community 30 - "mobile/package.json"
Cohesion: 0.07
Nodes (26): axios, eslint, react, react-dom, @tanstack/react-query, @types/react, typescript, zod (+18 more)

### Community 31 - "login_throttle.py"
Cohesion: 0.13
Nodes (20): clear(), _identity_key(), _lock_seconds(), Bộ đếm đăng nhập thất bại theo TỪNG TÀI KHOẢN, chặn botnet thử từ nhiều IP.…, Băm email: một bản dump key Redis không nên trở thành danh sách người dùng., Số giây còn phải chờ, hoặc None nếu tài khoản không bị khoá., Đếm một lần đăng nhập sai và khoá tài khoản khi vượt ngưỡng., Xoá lịch sử thất bại sau khi đăng nhập thành công hoặc đặt lại mật khẩu. (+12 more)

### Community 32 - "process_model_service.py"
Cohesion: 0.08
Nodes (44): TooManyRequestsException, ProcessModelRecord, insufficient_items(), Trả (mục missing, mục skipped) đang chặn việc vẽ quy trình. Cần `stakeholders`…, _quota_exhausted(), Đọc (không tăng) bộ đếm quota ngày; quota thật vẫn trừ ở lúc dispatch., ProjectMethodology, C4: xếp hàng sinh dự án từ hồ sơ đã chốt (`ready`). Khóa hàng hồ sơ để hai yêu… (+36 more)

### Community 33 - "durable_jobs.py"
Cohesion: 0.06
Nodes (65): BaseModel, RiskReportResponse, authorize_request(), Gọi provider AI ngoài transaction; ghi dữ liệu nghiệp vụ có fence và atomic., run_ai(), AITaskType, model_routing_table(), str (+57 more)

### Community 34 - "cn"
Cohesion: 0.04
Nodes (111): OAuthCallbackContent(), VerificationState, VerifyEmailContent(), AdminAuditPage(), AdminTile, TILES, DashboardPage(), InvestorHomePage() (+103 more)

### Community 35 - "worklogs.py"
Cohesion: 0.19
Nodes (19): active_timer(), create_worklog(), delete_worklog(), list_task_worklogs(), project_worklogs(), CurrentUser, CurrentVerifiedUser, date (+11 more)

### Community 36 - "test_auth_mobile_client.py"
Cohesion: 0.16
Nodes (22): decode_token(), Any, Decode và xác thực JWT; trả None nếu không hợp lệ. Thuật toán được ghim và…, account(), FakeRevocations, _login(), asyncio, fixture (+14 more)

### Community 37 - "InvestorService"
Cohesion: 0.15
Nodes (17): InvestorGrantCreate, InvestorGrantResponse, InvestorPortfolioItem, InvestorPortfolioOverview, InvestorProjectDetail, InvestorProjectRow, MetricsResponse, PortfolioBrief (+9 more)

### Community 38 - "test_cpm_scheduling.py"
Cohesion: 0.06
Nodes (73): _build_prompt(), _format_leaves_for_prompt(), _format_tasks_for_prompt(), generate_schedule_optimization(), get_ai_provider(), Any, date, SOP-AI-003: Đề xuất tối ưu lịch trình bằng AI. Chỉ tư vấn, không ghi lên Task. (+65 more)

### Community 39 - "diff_snapshots"
Cohesion: 0.18
Nodes (22): _brief(), _cap(), diff_snapshots(), _field_changes(), _key(), _normalize_id_map(), Any, So sánh hai snapshot phiên bản dự án (V2), hàm thuần. Dependency khớp theo… (+14 more)

### Community 40 - "app/layout.tsx"
Cohesion: 0.06
Nodes (30): frontend_src_app_globals, metadata, mono, vietnam, viewport, MutationError(), Providers(), ThemedToaster() (+22 more)

### Community 41 - "typing"
Cohesion: 0.05
Nodes (70): AsyncSession, Depends, Header, post, schedule_jobs(), Cổng nhà đầu tư: chỉ đọc, mọi route yêu cầu quyền portfolio:read., JobResponse, BaseModel (+62 more)

### Community 42 - "run_risk_analysis"
Cohesion: 0.17
Nodes (25): str, RiskLevel, _as_list(), _clamp_score(), _level_from_score(), _normalize_level(), Any, RiskLevel (+17 more)

### Community 43 - "ConflictException"
Cohesion: 0.14
Nodes (10): Assignment, ConflictException, AsyncSession, date, Các assignment của người dùng hiện tại, mới nhất trước., Worklog của một task, mới nhất trước, có giới hạn số dòng., Worklog mà người gọi được phép sửa: chủ sở hữu, PM của dự án hoặc Admin., ResourceService (+2 more)

### Community 44 - "test_cloud_adapters.py"
Cohesion: 0.15
Nodes (29): client(), AsyncClient, HTTP client chưa xác thực, chạy trên app thật qua ASGI., asyncio, test_anonymous_avatar_access_is_denied_before_storage(), test_deleted_supabase_avatar_maps_to_404(), test_supabase_avatar_roundtrip_keeps_ownership_and_size_limits(), email_settings() (+21 more)

### Community 45 - "documents.py"
Cohesion: 0.19
Nodes (21): download_document(), generate_document(), get_document(), _in_project(), _job_statuses(), list_documents(), _one(), CurrentUser (+13 more)

### Community 46 - "DeviceService"
Cohesion: 0.09
Nodes (26): CurrentUser, delete, limit, post, Endpoint thiết bị – đăng ký token push cho app di động. POST /devices → Đăng ký…, Đăng ký hoặc làm mới token thiết bị của người dùng hiện tại (idempotent)., Hủy token của chính người gọi. Luôn trả 204, kể cả khi token không tồn tại hoặc…, register_device() (+18 more)

### Community 47 - "sqlalchemy"
Cohesion: 0.07
Nodes (57): Assignment, Các bảng liên kết cho quan hệ nhiều-nhiều., Base, Base class cho tất cả SQLAlchemy models. Tự động thêm: id (PK), created_at,…, ChatMessage, Một tin nhắn trong kênh chat nhóm theo phạm vi project., ChatReadState, Theo dõi, theo từng (project, user), tin nhắn chat cuối cùng mà user đã đọc —… (+49 more)

### Community 48 - "StorageService"
Cohesion: 0.16
Nodes (12): AsyncClient, Response, RuntimeError, Tạo bucket private nếu chưa có, từ chối nếu bucket đang public., Lỗi storage đã làm sạch, an toàn để ghi log., Chỉ gọi sau khi đã phân quyền: ai có URL đều truy cập được cho tới khi hết hạn., Storage private qua Supabase REST, kèm adapter MinIO cho local., StorageError (+4 more)

### Community 49 - "test_email_disabled.py"
Cohesion: 0.33
Nodes (10): email_disabled(), job_count(), asyncio, fixture, `EMAIL_PROVIDER=disabled`: demo chạy không có sender; các luồng cần email phải…, test_adding_a_member_works_without_an_invitation_email(), test_forgot_password_answers_the_same_for_known_and_unknown_addresses(), test_registration_creates_an_unverified_account_without_an_email_job() (+2 more)

### Community 50 - "endpoints/ai.py"
Cohesion: 0.14
Nodes (33): AIServiceDep, generate_project(), generate_project_from_brief(), get_ai_job(), list_ai_jobs(), CurrentUser, CurrentVerifiedUser, Depends (+25 more)

### Community 51 - "RestoreDialog.tsx"
Cohesion: 0.06
Nodes (43): defaultVersions(), diff, emptyGroup, mocks, version(), zero, buildNames(), isUnsupportedSnapshot() (+35 more)

### Community 52 - "ProjectService"
Cohesion: 0.18
Nodes (8): ProjectMemberResponse, get_project_service(), ProjectService, AsyncSession, Depends, Project, Đổi vai trò của một thành viên tại chỗ., ProjectCapabilities

### Community 53 - "useCPM.test.tsx"
Cohesion: 0.17
Nodes (15): CPM_JOB_KIND, cpmKeys, shouldRetry(), schedule, useCPM(), UseCPMResult, useReloadWhenCPMJobSucceeds(), classifyCPMError() (+7 more)

### Community 54 - "env.py"
Cohesion: 0.14
Nodes (15): do_run_migrations(), run_async_migrations(), run_migrations_online(), configure_logging(), get_request_id(), JsonFormatter, Logging có cấu trúc, kèm request id để nối các dòng log lại với nhau., Một dòng JSON cho mỗi bản ghi. (+7 more)

### Community 55 - "test_requirement_brief_schema.py"
Cohesion: 0.04
Nodes (134): accept_assumption(), answer_question(), create_brief(), finalize(), get_brief(), list_briefs(), patch_item(), CurrentVerifiedUser (+126 more)

### Community 56 - "admin.py"
Cohesion: 0.12
Nodes (24): create_role(), delete_role(), get_role(), list_roles(), AsyncSession, CurrentUser, delete, Depends (+16 more)

### Community 57 - "RoleService"
Cohesion: 0.28
Nodes (15): RoleCreate, RoleUpdate, AsyncSession, Quản lý role và role-permission chỉ dành cho Admin., RoleService, build_actor(), build_db(), build_role() (+7 more)

### Community 58 - "test_impact_analyzer.py"
Cohesion: 0.15
Nodes (31): str, RiskLevel, derive_impact_level(), AsyncSession, ImpactReport, RiskLevel, Quy tắc dự phòng suy ra mức tác động từ số liệu báo cáo (hàm thuần, không gọi…, Chuẩn hoá output AI trước khi lưu — không tin bất kỳ trường nào của nó. (+23 more)

### Community 59 - "system.py"
Cohesion: 0.14
Nodes (14): create_system(), delete_system(), get_system(), list_system(), delete, get, post, put (+6 more)

### Community 60 - "schemas/process_model.py"
Cohesion: 0.16
Nodes (15): generate_process_model(), get_process_model(), CurrentUser, CurrentVerifiedUser, DB, get, post, Quy trình mới nhất kèm cảnh báo lint và bảng các bước. (+7 more)

### Community 61 - "Thiết kế kiến trúc hệ thống"
Cohesion: 0.20
Nodes (10): 1. Tổng quan, 2. Backend, 3. Frontend, 4. Dữ liệu, 5. Realtime, 6. Durable jobs và lịch, 7. Trạng thái bảo mật, 8. Luồng nghiệp vụ chính (+2 more)

### Community 62 - "test_auth_password_recovery.py"
Cohesion: 0.24
Nodes (18): verify_password(), ResetPasswordRequest, build_request(), build_service(), extract_token(), asyncio, parametrize, ASGI scope tối thiểu — decorator rate-limit trên endpoint cần một Request thật… (+10 more)

### Community 63 - "Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI"
Cohesion: 0.25
Nodes (8): Chạy cục bộ, Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI, Kiến trúc tóm tắt, Kiểm thử, Quy tắc phát triển, Thành phần, Trạng thái, Tài liệu

### Community 64 - "list_notifications"
Cohesion: 0.15
Nodes (18): delete_notification(), get_unread_count(), list_notifications(), mark_all_notifications_read(), mark_notification_read(), CurrentUser, delete, ge (+10 more)

### Community 65 - "test_investor_portal.py"
Cohesion: 0.21
Nodes (17): investor_setup(), overview_url(), asyncio, fixture, parametrize, Cổng nhà đầu tư: ma trận quyền, số liệu và ngân sách truy vấn., test_chi_tiet_du_an_khong_lo_du_lieu_ca_nhan(), test_danh_sach_chi_gom_portfolio_duoc_cap() (+9 more)

### Community 66 - "investor.types.ts"
Cohesion: 0.14
Nodes (21): HealthDonut(), ORDER, InvestorKpiRow(), totals, InvestorProjectTable(), metrics(), row(), formatPercent() (+13 more)

### Community 67 - "document_writer.py"
Cohesion: 0.06
Nodes (48): alembic_migration, alembic_operations, build_assumption_items(), build_brief_context(), build_process_steps(), build_project_context(), build_system_prompt(), build_user_prompt() (+40 more)

### Community 68 - "client.ts"
Cohesion: 0.14
Nodes (23): Index(), Login(), submit(), accept(), ApiConfigurationError, apiUrl, assertSession(), auth (+15 more)

### Community 69 - "main.py"
Cohesion: 0.06
Nodes (40): set_request_id(), Response, rate_limit_exceeded_handler(), Rate limiter dùng chung cho các endpoint dễ bị lạm dụng. Route có hạn mức phải…, Số giây cho tới khi cửa sổ của caller được reset., 429 dạng `{"detail": ...}`; cố tình không cho biết hạn mức nào đã bị chạm., Giữ decorator của Slowapi, thêm nhánh async bền vững cho database mode., _retry_after_seconds() (+32 more)

### Community 70 - "test_auth_email_verification.py"
Cohesion: 0.26
Nodes (15): build_service(), extract_token(), asyncio, parametrize, test_missing_expired_and_unknown_tokens_share_one_error(), test_oauth_account_is_marked_verified(), test_oauth_merges_into_local_account_when_provider_verified_the_email(), test_registration_keeps_hash_but_aborts_on_outbox_failure() (+7 more)

### Community 71 - "test_resource_warnings.py"
Cohesion: 0.32
Nodes (14): _assignment(), asyncio, Cảnh báo quá tải nhân sự., 40 giờ trải đều trên 10 ngày là 4 giờ mỗi ngày, không phải quá tải., Mỗi assignment riêng lẻ đều ổn; vấn đề nằm ở chỗ chúng chồng lên nhau., Một ngày chỉ sinh một cảnh báo; 'đang nghỉ phép' là lý do có ích hơn., _service(), test_a_reasonable_workload_raises_nothing() (+6 more)

### Community 72 - "request_xlsx_report"
Cohesion: 0.20
Nodes (11): download_xlsx_report(), BaseModel, CurrentUser, CurrentVerifiedUser, DB, get, post, Xếp job xuất XLSX; nếu đã có job đang chạy cùng ngôn ngữ thì trả lại job đó. (+3 more)

### Community 73 - "projects.py"
Cohesion: 0.16
Nodes (25): add_project_member(), change_project_member_role(), create_project(), delete_project(), get_project(), get_project_activity(), list_project_members(), list_projects() (+17 more)

### Community 74 - "RequirementClarifier.tsx"
Cohesion: 0.10
Nodes (40): BriefView(), errorCode(), ErrorNotice(), httpStatus(), IdeaForm(), ItemRow(), ItemRowProps, KNOWN_ERRORS (+32 more)

### Community 75 - "ProjectOverviewCharts.tsx"
Cohesion: 0.15
Nodes (19): ProjectOverviewCharts, ANIMATION_DURATION, axisTick, BandCursor(), colorForStatus(), CursorShapeProps, DIM_OPACITY, gridProps (+11 more)

### Community 76 - "security_state_service.py"
Cohesion: 0.29
Nodes (22): SecurityState, claim(), clear(), _clock(), contains(), _hash(), increment(), _increment() (+14 more)

### Community 78 - "test_evm.py"
Cohesion: 0.20
Nodes (17): metrics(), parametrize, Kiểm thử hàm EVM thuần: công thức, trường hợp thiếu dữ liệu và ngưỡng health., test_chua_ghi_chi_phi_thi_khong_co_cpi_eac_vac(), test_du_an_du_du_lieu(), test_ev_bang_khong_thi_cpi_bang_khong_va_khong_co_eac(), test_khong_co_ngan_sach(), test_ngay_ket_thuc_truoc_ngay_bat_dau_thi_khong_co_pv() (+9 more)

### Community 79 - "test_dashboard_metrics.py"
Cohesion: 0.24
Nodes (13): asyncio, Số học của dashboard_service., DashboardService với một execute() trả về `rows` đã định sẵn., Nếu không, một dự án gần xong lại hiện ra như chưa bắt đầu., Đường thoát sớm phải chạy trước các truy vấn gộp., Số truy vấn không được tăng theo số thành viên (tránh N+1)., _service_with_rows(), test_burndown_accumulates_completions_across_the_window() (+5 more)

### Community 80 - "test_resource_recommender.py"
Cohesion: 0.23
Nodes (18): _candidate_payload(), _clamp_fit_score(), generate_resource_recommendation(), get_ai_provider(), Any, Dữ liệu ứng viên lấy từ DB nên không cần rào; chỉ phần text của task là không…, Gọi AI xếp hạng ứng viên; loại mọi user_id không nằm trong candidates., xKiro là provider AI duy nhất được hỗ trợ. (+10 more)

### Community 81 - "PortfolioService"
Cohesion: 0.27
Nodes (8): PortfolioCapabilities, PortfolioDetailResponse, PortfolioProjectSummary, PortfolioResponse, BaseModel, PortfolioService, Portfolio, PortfolioCapabilities

### Community 82 - "test_xlsx_report_job.py"
Cohesion: 0.24
Nodes (15): Xếp job xuất XLSX; trả job đang chạy sẵn nếu cùng dự án + ngôn ngữ (chống…, request_xlsx_report(), drain(), http_as(), make_project(), asyncio, fixture, Integration test X2: job `report.xlsx` với storage giả, đối chiếu số liệu với… (+7 more)

### Community 83 - "durable_handlers.py"
Cohesion: 0.18
Nodes (15): build_push_message(), Handler cho các job bền; không cần Celery worker., Dựng push từ thông báo. Cố ý KHÔNG gửi `Notification.message`: nội dung lấy lại…, run_push(), run_report(), _access_token(), _error_status(), _fcm_error_codes() (+7 more)

### Community 84 - "hooks.ts"
Cohesion: 0.13
Nodes (26): Notifications(), TaskDetail(), AssignedTask(), Tasks(), today(), Worklogs(), api, availableTransitions() (+18 more)

### Community 85 - "WBSService"
Cohesion: 0.11
Nodes (18): MilestoneStatus, str, PhaseStatus, str, str, SprintStatus, add_audit(), Any (+10 more)

### Community 86 - "leaves.py"
Cohesion: 0.14
Nodes (14): create_leaves(), delete_leaves(), get_leaves(), list_leaves(), delete, get, post, put (+6 more)

### Community 87 - "evm.py"
Cohesion: 0.21
Nodes (16): aggregate_metrics(), _build(), classify_health(), compute_project_metrics(), elapsed_fraction(), Metrics, _money(), date (+8 more)

### Community 88 - "wbs/page.tsx"
Cohesion: 0.09
Nodes (31): DeletePhaseDialog(), Editor, EntityEditor(), IconButton(), statusOptions(), statusTone(), WBSPage(), ConfirmDialog() (+23 more)

### Community 89 - "test_document_generation_job.py"
Cohesion: 0.11
Nodes (47): GeneratedDocument, plan_section_groups(), Chia các mục nhận nội dung AI thành nhóm theo thứ tự mẫu., blocking_missing_items(), _enqueue_step(), find_project_brief(), _job_active(), _lock_document() (+39 more)

### Community 90 - "useDocuments.ts"
Cohesion: 0.22
Nodes (15): documentFilename(), documentService, saveBlob(), documentKeys, hasActiveDocument(), api, base, useDownloadDocument() (+7 more)

### Community 91 - "test_oauth_account_takeover.py"
Cohesion: 0.15
Nodes (25): _account(), _change_behind_the_request(), FakeRedis, asyncio, parametrize, User, Gộp tài khoản qua OAuth phải dựa vào khẳng định của provider, không phải chuỗi…, Cờ này bị bỏ qua trước đây; kiểm tra nó thực sự được đọc từ userinfo. (+17 more)

### Community 92 - "test_cr_impact_level.py"
Cohesion: 0.05
Nodes (121): create_change_request(), get_change_request(), get_impact_report(), list_change_requests(), CurrentUser, CurrentVerifiedUser, get, post (+113 more)

### Community 93 - "app/_layout.tsx"
Cohesion: 0.26
Nodes (14): AppLayout(), Clock(), elapsed(), Feedback(), usePreferences(), Action(), Field(), Label() (+6 more)

### Community 94 - "approval_service.py"
Cohesion: 0.08
Nodes (48): ApprovalServiceDep, approve_step(), list_approvals(), CurrentUser, CurrentVerifiedUser, get, post, Quyết định từng bước duyệt CR (A2), lồng dưới /change-… (+40 more)

### Community 95 - "oauth_state_store.py"
Cohesion: 0.16
Nodes (18): _finish(), get_oauth_providers(), google_callback(), google_login(), _handle_callback(), get, limit, OAuthServiceDep (+10 more)

### Community 96 - "Tài liệu yêu cầu nghiệp vụ (BRD)"
Cohesion: 0.29
Nodes (7): 1. Mục đích, 2. Mục tiêu nghiệp vụ, 3. Phạm vi, 4. Vai trò, 5. Quy trình nghiệp vụ, Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI, Tài liệu yêu cầu nghiệp vụ (BRD)

### Community 97 - "DashboardService"
Cohesion: 0.09
Nodes (35): ActiveProjectSummary, Các endpoint Dashboard – Phase 3.1 & 3.2 GET /dashboard/summary → Dashboard…, ActiveProjectSummary, BudgetSummary, BurndownPoint, DashboardResponse, MyTaskItem, PortfolioHealthResponse (+27 more)

### Community 98 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, autoprefixer, eslint, eslint-config-next, jsdom, postcss, tailwindcss, @testing-library/dom (+12 more)

### Community 99 - "next.config.js"
Cohesion: 0.22
Nodes (6): apiOrigin, csp, nextConfig, securityHeaders, withNextIntl, wsOrigin

### Community 100 - "pytest"
Cohesion: 0.09
Nodes (58): AIOutput, AIRequest, AIRequestStatus, AIRequestType, str, mirror_ai_status(), AIService, get_ai_service() (+50 more)

### Community 101 - "test_route_exposure.py"
Cohesion: 0.16
Nodes (14): Kết quả tìm kiếm cho bộ chọn thành viên. `email` được che bớt. Địa chỉ đầy đủ…, UserSearchResult, _mask_email(), nguyen.van.a@company.com" -> "ng***@company.com"., asyncio, parametrize, Các route rò rỉ thông tin cho bất kỳ tài khoản đã đăng nhập nào., Bộ chọn vai trò mở cho mọi PM; RoleDetailResponse mang toàn bộ ma trận role ->… (+6 more)

### Community 102 - "Settings"
Cohesion: 0.08
Nodes (34): parse_version(), model_validator, Phiên bản app phải đúng dạng x.y.z và min <= latest (ở mọi môi trường)., Từ chối khởi động ngoài môi trường development nếu vẫn dùng các secret…, Settings, asyncio, parametrize, GET /app/config và kiểm tra cấu hình phiên bản. (+26 more)

### Community 103 - "2. Mức tác động CR"
Cohesion: 0.17
Nodes (12): 1. Nguyên tắc, 2.1 Mức, 2.2 Ai đặt mức, 2.3 Ràng buộc theo mức, 2.4 Giao diện, 2. Mức tác động CR, 3.1 Phạm vi khôi phục, 3.2 Luồng hai bước (+4 more)

### Community 104 - "project_versions.py"
Cohesion: 0.14
Nodes (26): BaselineCreate, create_baseline(), diff_versions(), EntityDiff, FieldChange, get_version(), list_versions(), preview_restore() (+18 more)

### Community 105 - "test_devices_api.py"
Cohesion: 0.36
Nodes (14): _all(), _body(), asyncio, parametrize, POST /devices và DELETE /devices/{token}: token push của app di động., test_cannot_revoke_another_users_token_and_response_does_not_reveal_it(), test_invalid_payload_is_rejected(), test_oldest_devices_are_revoked_beyond_the_limit() (+6 more)

### Community 106 - "_persist_plan"
Cohesion: 0.26
Nodes (12): ProjectMethodology, validated_project_methodology(), DependencyCreate, _persist_plan(), _persist_plan(), asyncio, parametrize, Phương pháp đã chốt là quyết định cuối; giá trị kế hoạch không hợp lệ thì fail… (+4 more)

### Community 107 - "middleware.ts"
Cohesion: 0.33
Nodes (4): AUTH_ROUTES, config, PROTECTED_PREFIXES, ref_next_server

### Community 108 - "AIResponseError"
Cohesion: 0.06
Nodes (49): _adjacency(), parse_process_model(), ProcessFlow, ProcessLane, ProcessNode, Any, BaseModel, field_validator (+41 more)

### Community 109 - "AuthService"
Cohesion: 0.10
Nodes (19): hash_password(), AuthService, get_auth_service(), AsyncSession, datetime, Depends, User, Ghi lại một sự kiện xác thực. Không bao giờ ghi mật khẩu hoặc email của tài… (+11 more)

### Community 110 - "test_docx_renderer.py"
Cohesion: 0.19
Nodes (26): Dựng DOCX và chỉ trả bytes; cảnh báo được ghi log (xem ``render_docx_report``)., render_docx(), _headings(), _open(), _png_bytes(), D1: mẫu SRS/BRD và bộ dựng DOCX thuần., Tạo ảnh PNG RGB nhỏ hợp lệ tại chỗ (không cần thư viện ảnh)., Tìm bảng đứng ngay sau tiêu đề có chứa ``heading_text`` trong thân tài liệu. (+18 more)

### Community 111 - "layout.ts"
Cohesion: 0.10
Nodes (36): formatterFor(), GanttChart(), GanttChartLabels, GanttChartProps, labels, large(), small, task() (+28 more)

### Community 112 - "playwright"
Cohesion: 0.50
Nodes (3): npx, playwright, @executeautomation/playwright-mcp-server

### Community 113 - "ConnectionManager"
Cohesion: 0.20
Nodes (13): ConnectionManager, WebSocket, Registry theo từng tiến trình của các kết nối WebSocket đang hoạt động, nhóm…, Gửi `payload` tới mọi kết nối trên `channel` CHỈ trong tiến trình NÀY., fake_ws(), FakeWebSocket, asyncio, Vật thay thế cho WebSocket. KHÔNG dùng SimpleNamespace vì nó không hashable,… (+5 more)

### Community 114 - "frontend/package.json"
Cohesion: 0.05
Nodes (34): description, axios, eslint, react, react-dom, @tanstack/react-query, @types/react, typescript (+26 more)

### Community 115 - "list_portfolios"
Cohesion: 0.14
Nodes (22): create_portfolio(), delete_portfolio(), get_portfolio(), grant_portfolio_investor(), list_portfolio_investors(), list_portfolios(), CurrentUser, CurrentVerifiedUser (+14 more)

### Community 116 - "dashboard.types.ts"
Cohesion: 0.18
Nodes (12): ActiveProjectsGridProps, MyTasksListProps, dashboardService, ActiveProjectSummary, BudgetSummary, MyTaskItem, PortfolioHealthResponse, PortfolioProjectHealth (+4 more)

### Community 117 - "errors.ts"
Cohesion: 0.21
Nodes (8): localizeApiError(), translateMessage(), VI_ERRORS, notifyError(), ApiErrorBody, ApiFieldError, getApiErrorMessage(), sonner

### Community 118 - "useXlsxExport.ts"
Cohesion: 0.28
Nodes (12): reportErrorCode(), useXlsxExport(), XlsxExportState, readStoredJobId(), reportService, storageKey(), writeStoredJobId(), KNOWN_REPORT_ERRORS (+4 more)

### Community 119 - "date_utils.py"
Cohesion: 0.32
Nodes (7): add_working_days(), date_range(), date, Đếm số ngày làm việc giữa hai ngày., Tạo danh sách các ngày từ start đến end (bao gồm cả hai đầu)., Cộng thêm N ngày làm việc (bỏ qua cuối tuần) vào một ngày., working_days_between()

### Community 120 - "tasks.py"
Cohesion: 0.18
Nodes (21): bulk_update_tasks(), change_task_status(), create_subtask(), create_task(), delete_task(), get_task(), list_subtasks(), list_tasks() (+13 more)

### Community 121 - "report_service.py"
Cohesion: 0.14
Nodes (19): build_report_data(), compute_eva(), get_report_job(), date, X2: xuất báo cáo XLSX qua job bền `report.xlsx`. EVA tính theo giờ công, không…, EVA theo giờ công; công thức ở docstring đầu module., Dựng ProjectReportData., Tên tệp gợi ý: chỉ ký tự ASCII an toàn để đặt trong Content-Disposition. (+11 more)

### Community 122 - "PortfolioUpdate"
Cohesion: 0.22
Nodes (5): PortfolioBase, PortfolioUpdate, field_validator, model_validator, Áp cùng ràng buộc như khi tạo; xem ProjectUpdate.

### Community 125 - "useProcessModel.ts"
Cohesion: 0.17
Nodes (15): apiDetail(), formatDateTime(), ProcessPage(), mocks, record, isNotFound(), processKeys, useGenerateProcess() (+7 more)

### Community 126 - "User"
Cohesion: 0.05
Nodes (29): AIJobResponse, AIResultResponse, NotFoundException, User, AsyncSession, UserRepository, AIJobResponse, ChangeRequestResponse (+21 more)

### Community 128 - "dependencies"
Cohesion: 0.10
Nodes (21): dependencies, axios, expo, expo-constants, expo-linking, expo-router, expo-secure-store, expo-status-bar (+13 more)

### Community 129 - "test_portfolio_project_core.py"
Cohesion: 0.46
Nodes (13): db(), portfolio(), project(), asyncio, test_add_member_rejects_duplicate_and_non_project_role(), test_add_member_validates_role_and_enqueues_transactional_invitation(), test_non_member_project_access_is_forbidden(), test_portfolio_scope_and_soft_delete_cascade() (+5 more)

### Community 137 - "Kế hoạch đánh giá hệ thống"
Cohesion: 0.14
Nodes (14): 0. Tổng quan, 5. Hạn chế và yếu tố ảnh hưởng tính hợp lệ (đưa vào báo cáo), 6. Lịch thực hiện đánh giá, E1.1 Bộ dữ liệu, E1.2 Cấu hình chạy, E1.3 Chỉ số tự động, E1.4 Đánh giá chuyên gia (chấm mù), E1.5 Thời gian tiết kiệm (+6 more)

### Community 138 - "BudgetVsEacChart.tsx"
Cohesion: 0.27
Nodes (10): animationProps(), chartColors, usePrefersReducedMotion(), DonutChart(), DonutChartProps, DonutSlice, TeamBarChart(), TeamUtilizationChart() (+2 more)

### Community 139 - "ProjectMethodology"
Cohesion: 0.25
Nodes (5): ProjectMethodology, ProjectStatus, str, date, date

### Community 145 - "BurndownChart.tsx"
Cohesion: 0.24
Nodes (7): BurndownChart(), BurndownChartLabels, BurndownChartProps, formatDate(), axisProps, RecentActivityFeed(), BurndownPoint

### Community 146 - "test_openapi_export.py"
Cohesion: 0.18
Nodes (7): exporter(), fixture, Xuất OpenAPI cho app di động: ổn định, đủ endpoint mới và không lệch file đã…, Đổi API mà quên chạy `python scripts/export_openapi.py` sẽ làm test này đỏ., test_committed_openapi_matches_the_api(), difflib, importlib_util

### Community 147 - "RecentActivityFeed.tsx"
Cohesion: 0.17
Nodes (18): ActivityRow(), RecentActivityFeedProps, timeAgo(), RecentActivityItem, capitalize(), localizeActivityAction(), localizeEntityType(), localizeField() (+10 more)

### Community 149 - "test_xlsx_renderer.py"
Cohesion: 0.10
Nodes (46): Các renderer báo cáo thuần (không truy cập DB)., burndown_header_row(), BurndownRow, _coerce_date(), CriticalPathData, EVAData, ProjectInfo, ProjectReportData (+38 more)

### Community 150 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, android, bundle:android, generate:api, lint, start, test, type-check

### Community 151 - "RequirementBrief"
Cohesion: 0.20
Nodes (24): RequirementBrief, enqueue_clarify_turn(), Tạo một lượt hỏi làm rõ, không commit. Ném lỗi khi sai chủ sở hữu, sai trạng…, create_brief(), Tạo hồ sơ và enqueue lượt đầu trong cùng transaction. Kiểm tra quota TRƯỚC để…, exhaust_quota(), FakeProvider, make_brief() (+16 more)

### Community 152 - "project_service.py"
Cohesion: 0.35
Nodes (12): AuditEventResponse, MilestoneSummary, PhaseSummary, ProjectCapabilities, ProjectDetailResponse, ProjectMemberCreate, ProjectResponse, ProjectSummaryResponse (+4 more)

### Community 153 - "create_dependency"
Cohesion: 0.25
Nodes (9): create_dependency(), delete_dependency(), list_dependencies(), CurrentUser, CurrentVerifiedUser, delete, get, post (+1 more)

### Community 154 - "list_investor_portfolios"
Cohesion: 0.33
Nodes (9): get_investor_portfolio(), get_investor_project(), list_investor_portfolios(), ge, get, InvestorServiceDep, le, Query (+1 more)

### Community 155 - "skills.py"
Cohesion: 0.14
Nodes (14): create_skills(), delete_skills(), get_skills(), list_skills(), delete, get, post, put (+6 more)

### Community 156 - "_SheetWriter"
Cohesion: 0.17
Nodes (7): _labels(), Any, Bọc Worksheet: ghi ô có kiểu, theo dõi độ rộng cột., Hai dòng đầu sheet: tên/mã dự án và ngày xuất., _SheetWriter, PatternFill, Worksheet

### Community 157 - "auth_service.py"
Cohesion: 0.12
Nodes (32): get_current_user_media(), AsyncSession, Depends, Phân giải và xác thực một bearer token thành một User đang tồn tại và active., Xác thực cho các route mà trình duyệt tự fetch (<img src>, <a href>), chấp nhận…, _user_from_token(), create_access_token(), create_refresh_token() (+24 more)

### Community 158 - "sprints.py"
Cohesion: 0.27
Nodes (14): complete_sprint(), create_sprint(), delete_sprint(), get_sprint(), list_sprints(), CurrentUser, CurrentVerifiedUser, delete (+6 more)

### Community 160 - "ai.service.ts"
Cohesion: 0.47
Nodes (4): aiService, AIJobResponse, AIJobStatus, AIResultResponse

### Community 161 - "Role"
Cohesion: 0.10
Nodes (18): main(), Script seed cơ sở dữ liệu. Khởi tạo dữ liệu mặc định: 7 Roles, Permissions, và…, seed(), Role, ProjectRepository, AsyncSession, datetime, _no_ws_publish() (+10 more)

### Community 162 - "ForbiddenException"
Cohesion: 0.07
Nodes (45): get_current_active_superuser(), get_current_verified_user(), CurrentUser, Yêu cầu địa chỉ email đã được xác nhận., Dependency: Yêu cầu user hiện tại phải là superuser (bỏ qua mọi kiểm tra RBAC)., BadRequestException, ForbiddenException, str (+37 more)

### Community 163 - "test_user_profile_settings.py"
Cohesion: 0.13
Nodes (28): Cặp token nội bộ. KHÔNG dùng làm response model cho route trình duyệt — xem…, TokenResponse, OAuthService, OAuthState, Any, AsyncSession, User, Phân giải identity của provider thành User. Chỉ gộp vào tài khoản có sẵn khi… (+20 more)

### Community 164 - "Lộ trình ứng dụng Android"
Cohesion: 0.25
Nodes (8): 1. Phạm vi và quyết định, 2. Tiến độ, 3. Giai đoạn 2 — Push, chat, duyệt CR, 4. Giai đoạn 3 — Mở rộng và phát hành, 5. Sau đồ án (chỉ là ý tưởng), 6. Đăng nhập Google (đã khảo sát, chưa làm), 7. Rủi ro, Lộ trình ứng dụng Android

### Community 165 - "ProjectCreate"
Cohesion: 0.20
Nodes (6): ProjectCreate, ProjectUpdate, field_validator, model_validator, Áp cùng ràng buộc ngày như khi tạo., test_portfolio_and_project_schema_validation()

### Community 166 - "Design system (web)"
Cohesion: 0.29
Nodes (6): Bố cục và responsive, Component, Design system (web), Kiểm tra khi đổi giao diện, Nguyên tắc, Token

### Community 167 - "schemas/task.py"
Cohesion: 0.07
Nodes (42): create_assignment(), delete_assignment(), my_assignments(), CurrentUser, CurrentVerifiedUser, delete, ge, get (+34 more)

### Community 168 - "endpoints/app_config.py"
Cohesion: 0.22
Nodes (9): get_app_config(), get, limit, Response, GET /app/config → Phiên bản tối thiểu/mới nhất và trạng thái bảo trì cho app di…, Trả cấu hình phiên bản. Không chặn các API khác khi đang bảo trì., AppConfigResponse, BaseModel (+1 more)

### Community 169 - "tasks/page.tsx"
Cohesion: 0.04
Nodes (70): ProjectMembersPage(), TasksPage(), capabilities, detail, mocks, tasks, Option, SegmentedControl() (+62 more)

### Community 171 - "schedule-optimization.types.ts"
Cohesion: 0.28
Nodes (7): scheduleOptimizationService, ScheduleOptimizationAction, ScheduleOptimizationJobResponse, ScheduleOptimizationJobResult, ScheduleOptimizationJobStatus, ScheduleOptimizationResult, ScheduleSuggestion

### Community 172 - "docx_renderer.py"
Cohesion: 0.07
Nodes (52): Document, _add_note(), _add_table(), _add_title_page(), _add_toc(), _cell_text(), _clean_text(), ContentValidation (+44 more)

### Community 173 - "get_redis"
Cohesion: 0.10
Nodes (28): issue(), _key(), Mã hand-off dùng một lần cho redirect OAuth, để token không lộ qua URL, Referer…, Lưu một cặp token và trả về mã đổi. Ném lỗi nếu không kết nối được store; không…, Đổi `code` lấy (access_token, refresh_token), hoặc None nếu không hợp lệ. Đọc-…, redeem(), get_redis(), get_redis_pubsub() (+20 more)

### Community 174 - "client.test.ts"
Cohesion: 0.25
Nodes (7): adapter, client, first, reject(), reply(), second, expo-secure-store

### Community 175 - "PortfolioRepository"
Cohesion: 0.10
Nodes (9): BaseRepository, Any, AsyncSession, PortfolioRepository, AsyncSession, datetime, Đổi vai trò nhưng giữ nguyên dòng thành viên và `joined_at`., AsyncSession (+1 more)

### Community 176 - "ChartTooltip.tsx"
Cohesion: 0.50
Nodes (4): ChartTooltip(), ChartTooltipEntry, ChartTooltipProps, entryColor()

### Community 177 - "get_investor_service"
Cohesion: 0.50
Nodes (3): get_investor_service(), AsyncSession, Depends

### Community 178 - "Task"
Cohesion: 0.04
Nodes (92): Dependency, DependencyType, str, Phase, ProjectVersion, Task, Worklog, AsyncSession (+84 more)

### Community 179 - "jobPolling.ts"
Cohesion: 0.13
Nodes (28): GenerationStatus(), aiJobKeys, useAIJob(), AIJobOutput(), JobsPanelContent(), canReadOwnerJob(), isAccessError(), isTerminalJob() (+20 more)

### Community 181 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:watch, type-check

### Community 182 - "get_dashboard_summary"
Cohesion: 0.33
Nodes (9): get_dashboard_summary(), get_portfolio_health(), get_project_stats(), CurrentUser, get, Tổng quan Dashboard trang chủ cho người dùng đã xác thực. Trả về: - Số liệu…, Các chỉ số sức khỏe của portfolio: tiến độ tổng thể, trạng thái từng dự án, số…, Dữ liệu Dashboard dự án: - Phân bố trạng thái task (dữ liệu biểu đồ donut) -… (+1 more)

### Community 185 - "App Android"
Cohesion: 0.50
Nodes (4): App Android, Chạy phát triển, Demo bằng emulator, Kiểm thử

### Community 186 - "test_rate_limit.py"
Cohesion: 0.22
Nodes (9): asyncio, fixture, _rate_limiting_on(), Rate limit phải thực sự kích hoạt., Bật limiter cho riêng test này, đếm trong bộ nhớ để không cần Redis., Nếu fixture không khôi phục, mọi test sau đây đều chạy với limiter đã tắt., test_rate_limiting_is_restored_after_each_test(), test_repeated_sign_in_attempts_are_throttled() (+1 more)

### Community 187 - "ui-copy.test.ts"
Cohesion: 0.15
Nodes (6): examples, identifiers, sourceRoot, FakeSocket, ref_node_fs, ref_node_path

### Community 188 - "Đặc tả yêu cầu phần mềm (SRS)"
Cohesion: 0.15
Nodes (13): 10. Tài liệu và báo cáo (RPT), 11. Cổng nhà đầu tư (INV), 1. Xác thực và phân quyền (AUTH), 2. Quản trị (ADMIN), 3. Dự án và thành viên (PM), 4. Phụ thuộc và đường găng (DEP, CPM), 5. Nguồn lực (RM), 6. Chat và thông báo (CHAT, NOTI) (+5 more)

### Community 189 - "ChatService"
Cohesion: 0.13
Nodes (31): get_chat_history(), get_chat_unread_count(), mark_chat_read(), post_chat_message(), CurrentUser, CurrentVerifiedUser, ge, get (+23 more)

### Community 190 - "Triển khai Render Free + Supabase Free"
Cohesion: 0.33
Nodes (6): Kiến trúc và quota, Push FCM và phiên bản app, Theo dõi và backup, Thiết lập lần đầu, Triển khai Render Free + Supabase Free, Tác vụ, lỗi và resume

### Community 192 - "list_jobs"
Cohesion: 0.31
Nodes (9): get_job(), list_jobs(), CurrentUser, DB, ge, get, le, Query (+1 more)

### Community 193 - "expo"
Cohesion: 0.18
Nodes (10): package, expo, android, name, platforms, plugins, scheme, slug (+2 more)

### Community 194 - "2. Phạm vi 3 tầng"
Cohesion: 0.22
Nodes (9): 1. Định vị, 2. Phạm vi 3 tầng, 3. Phạm vi app mobile (A1), 4. Tiêu chí hoàn thành đồ án, Ngoài phạm vi đồ án, Phạm vi Đồ án tốt nghiệp (sau điều chỉnh), Tầng A — Trọng tâm (đóng góp chính, có đánh giá), Tầng B — Nền tảng kế thừa (mô tả kiến trúc, không phải đóng góp chính) (+1 more)

### Community 195 - "test_route_trailing_slash.py"
Cohesion: 0.36
Nodes (7): _is_routed(), parametrize, Các endpoint danh sách phải nhận cả dạng có và không có dấu '/' cuối., Kiểm tra có route khớp hoàn toàn mà không cần redirect., test_create_endpoint_accepts_both_slash_forms(), test_list_endpoint_accepts_both_slash_forms(), starlette_routing

### Community 196 - "Kế hoạch triển khai điều chỉnh ĐATN"
Cohesion: 0.50
Nodes (4): Các bước, Kế hoạch triển khai điều chỉnh ĐATN, Rủi ro, Điểm cắt khi trễ tiến độ

### Community 197 - "list_audit_logs"
Cohesion: 0.25
Nodes (8): AuditServiceDep, list_audit_logs(), datetime, Depends, ge, get, le, Query

### Community 198 - "Việc còn mở"
Cohesion: 0.50
Nodes (4): Mobile, Nghiệm thu cloud (Render + Supabase), Sản phẩm, Việc còn mở

### Community 199 - "B5 · Đánh giá kế hoạch dự án do AI tạo"
Cohesion: 0.40
Nodes (5): B5 · Đánh giá kế hoạch dự án do AI tạo, Gửi lời mời, Phiếu chấm mù, Rà soát và đóng băng, Thu kết quả và tính điểm

### Community 200 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, eslint, eslint-config-expo, jest, jest-expo, openapi-typescript, @types/jest, @types/react (+1 more)

### Community 202 - "Settings"
Cohesion: 0.33
Nodes (6): Settings(), signOut(), update(), PreferencesProvider(), load(), save()

### Community 204 - "Job"
Cohesion: 0.08
Nodes (58): ApplyResult, async_sessionmaker, JobContext, JobRunner, AsyncSession, Khôi phục và chỉ nhận job cho các slot còn trống; tiện cho test tất định., Lưu ý định gửi trước khi gửi; việc giữ quota (tùy chọn) là atomic., Lưu phản hồi của provider trước khi tạo dữ liệu nghiệp vụ, để chạy tiếp an toàn. (+50 more)

### Community 206 - "Hồ sơ điều chỉnh Đồ án tốt nghiệp"
Cohesion: 0.67
Nodes (3): Hồ sơ điều chỉnh Đồ án tốt nghiệp, Quyết định đã chốt, Thông điệp cho hội đồng

### Community 208 - "test_security_state.py"
Cohesion: 0.09
Nodes (42): consume(), issue(), _key(), Any, Key dẫn xuất từ CẢ state lẫn bí mật trong cookie, nên chỉ biết `state` thì…, Lưu `payload` và trả về `(state, browser_secret)`. Ném lỗi nếu không kết nối…, Trả về payload cho `state` rồi vô hiệu hoá nó, hoặc None nếu không hợp lệ. Đọc-…, client_key() (+34 more)

### Community 209 - "resource-recommendation.service.ts"
Cohesion: 0.36
Nodes (7): ResourceRecommendationJobResponse, ResourceRecommendationResultResponse, ResourceCandidate, ResourceRecommendationDisplayItem, ResourceRecommendationItem, ResourceRecommendationJobStatus, ResourceRecommendationResult

### Community 214 - "plan_metrics.py"
Cohesion: 0.06
Nodes (42): alembic_config, alembic_script, argparse, Lập kế hoạch khôi phục tất định, ở mức từng trường, từ một snapshot bất biến., _reachable(), restore_plan(), measure(), nonempty() (+34 more)

### Community 217 - "next-intl"
Cohesion: 0.03
Nodes (104): frontend_messages_en, frontend_messages_vi, AuthLayout(), AdminLayout(), TABS, InvestorLayout(), mocks, mocks (+96 more)

### Community 218 - "Phản hồi góp ý của GVHD về đề cương ĐATN"
Cohesion: 0.33
Nodes (6): 1. App mobile, 2. Phạm vi, 3a. AI không quyết định, 3b. Rollback, 4. Đánh giá, Phản hồi góp ý của GVHD về đề cương ĐATN

### Community 223 - "mobile/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, strict, extends, include, expo/tsconfig.base

### Community 230 - "vitest.config.mts"
Cohesion: 0.50
Nodes (3): ref_node_url, @vitejs/plugin-react, ref_vitest_config

### Community 246 - "test_authz_matrix.py"
Cohesion: 0.16
Nodes (17): project(), asyncio, fixture, Kiểm tra phân quyền ở tầng HTTP thật., Chặn cả đọc sẽ khiến người dùng không tìm thấy nút gửi lại email., Một dự án có PM, một Member, một Customer và một người ngoài., Customer nhìn thấy dự án nhưng không thấy phân rã công việc bên trong., Đồ thị phụ thuộc mang theo tên task, là một đường khác tới cùng thông tin. (+9 more)

### Community 261 - "get_critical_path"
Cohesion: 0.40
Nodes (5): get_critical_path(), CurrentUser, get, Phân tích đường găng của một dự án. Chỉ đọc: nó báo cáo lịch trình đã được tính…, SchedulingServiceDep

### Community 262 - "resource_leveling"
Cohesion: 0.40
Nodes (5): CurrentUser, date, get, ResourceServiceDep, resource_leveling()

## Knowledge Gaps
- **610 isolated node(s):** `npx`, `@executeautomation/playwright-mcp-server`, `extends`, `next/core-web-vitals`, `apiOrigin` (+605 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1943 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `Project`, `unittest_mock`, `UnauthorizedException`, `document_service.py`, `AdminUserService`, `ProjectMethodology`, `wbs_service.py`, `test_ws_hardening.py`, `users.py`, `as_user`, `RequirementBrief`, `project_service.py`, `make_user`, `auth_service.py`, `process_model_service.py`, `Role`, `ForbiddenException`, `durable_jobs.py`, `test_user_profile_settings.py`, `InvestorService`, `typing`, `ConflictException`, `DeviceService`, `sqlalchemy`, `test_email_disabled.py`, `endpoints/ai.py`, `Task`, `ProjectService`, `test_requirement_brief_schema.py`, `RoleService`, `ChatService`, `list_audit_logs`, `test_auth_email_verification.py`, `projects.py`, `Job`, `test_security_state.py`, `PortfolioService`, `test_xlsx_report_job.py`, `durable_handlers.py`, `WBSService`, `test_document_generation_job.py`, `test_oauth_account_takeover.py`, `test_cr_impact_level.py`, `approval_service.py`, `DashboardService`, `pytest`, `AuthService`, `list_portfolios`, `report_service.py`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Why does `Project` connect `Project` to `unittest_mock`, `document_service.py`, `as_user`, `project_service.py`, `process_model_service.py`, `Role`, `durable_jobs.py`, `ForbiddenException`, `InvestorService`, `test_cpm_scheduling.py`, `typing`, `run_risk_analysis`, `ConflictException`, `PortfolioRepository`, `sqlalchemy`, `test_email_disabled.py`, `Task`, `ProjectService`, `test_impact_analyzer.py`, `list_jobs`, `test_investor_portal.py`, `document_writer.py`, `Job`, `test_xlsx_report_job.py`, `durable_handlers.py`, `test_document_generation_job.py`, `test_cr_impact_level.py`, `approval_service.py`, `DashboardService`, `pytest`, `_persist_plan`, `test_authz_matrix.py`, `User`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Why does `next-intl` connect `next-intl` to `users/page.tsx`, `Button`, `portfolios/page.tsx`, `utils.ts`, `BudgetVsEacChart.tsx`, `ChangeRequestDetail.tsx`, `BurndownChart.tsx`, `RecentActivityFeed.tsx`, `swimlaneLayout.ts`, `ChatPanel.tsx`, `cn`, `app/layout.tsx`, `tasks/page.tsx`, `RestoreDialog.tsx`, `investor.types.ts`, `RequirementClarifier.tsx`, `ProjectOverviewCharts.tsx`, `wbs/page.tsx`, `frontend/package.json`, `useProcessModel.ts`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Are the 111 inferred relationships involving `User` (e.g. with `generate_project()` and `generate_project_from_brief()`) actually correct?**
  _`User` has 111 INFERRED edges - model-reasoned connections that need verification._
- **Are the 56 inferred relationships involving `Project` (e.g. with `visible_jobs()` and `PortfolioRepository`) actually correct?**
  _`Project` has 56 INFERRED edges - model-reasoned connections that need verification._
- **What connects `npx`, `@executeautomation/playwright-mcp-server`, `extends` to the rest of the system?**
  _610 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `users/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06693803708729082 - nodes in this community are weakly interconnected._