# Graph Report - AI Project Planning & Portfolio Management system  (2026-12-27)

## Corpus Check
- 741 files · ~579,082 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 6092 nodes · 20136 edges · 231 communities (181 shown, 18 thin omitted)
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 1845 edges (avg confidence: 0.93)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8e7c1980`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- users/page.tsx
- next-intl
- app/_layout.tsx
- TaskStatus
- test_project_versions_postgres.py
- investor_service.py
- test_auth_cookies.py
- NotificationService
- email.py
- AuthService
- useCPM.test.tsx
- job_runner.py
- AdminUserService
- list_investor_portfolios
- test_bpmn_schema.py
- ChangeRequestDetail.tsx
- wbs_service.py
- endpoints/auth.py
- test_ws_hardening.py
- require_permissions
- documents.py
- swimlaneLayout.ts
- ChatPanel.tsx
- requirement_briefs.py
- process_png.py
- run_risk_analysis
- requirement_clarifier.py
- compilerOptions
- dependencies
- test_xlsx_report_job.py
- mobile/package.json
- (dashboard)/portfolios/[id]/page.tsx
- test_process_model_job.py
- test_requirement_clarify_job.py
- cn
- worklogs.py
- user_service.py
- test_evm.py
- test_cpm_scheduling.py
- diff_snapshots
- app/layout.tsx
- typing
- RequirementBrief
- User
- test_cloud_adapters.py
- AuditLog
- devices.py
- sqlalchemy
- StorageService
- test_change_request_service.py
- endpoints/ai.py
- RestoreDialog.tsx
- test_process_png.py
- ChangeRequest
- test_xlsx_renderer.py
- test_requirement_brief_schema.py
- schedule_optimizer.py
- list_notifications
- impact_analyzer.py
- system.py
- schemas/process_model.py
- Thiết kế kiến trúc hệ thống
- ChangeRequestServiceDep
- Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI
- list_roles
- test_route_exposure.py
- PortfolioInvestorsCard.tsx
- document_writer.py
- client.ts
- main.py
- unittest_mock
- test_resource_warnings.py
- request_xlsx_report
- ProjectService
- RequirementClarifier.tsx
- ProjectOverviewCharts.tsx
- security_state_service.py
- AGENTS.md
- milestones.py
- test_dashboard_metrics.py
- test_resource_recommender.py
- make_user
- make_project
- AuditService
- hooks.ts
- durable_jobs.py
- leaves.py
- ProcessModel
- wbs.types.ts
- test_document_generation_job.py
- useDocuments.ts
- test_oauth_account_takeover.py
- ConflictException
- worklogs.tsx
- approvals.py
- config.py
- Tài liệu yêu cầu nghiệp vụ (BRD)
- dashboard_service.py
- devDependencies
- next.config.js
- test_ai_service.py
- test_auth_password_recovery.py
- test_push_adapter.py
- 2. Mức tác động CR
- project_versions.py
- _compute_signals
- DocumentTemplate
- middleware.ts
- AIResponseError
- FakeRedis
- test_docx_renderer.py
- layout.ts
- playwright
- ConnectionManager
- frontend/package.json
- portfolio_service.py
- BaseAIProvider
- errors.ts
- useXlsxExport.ts
- date_utils.py
- RequirementItems
- .start_flow
- schemas/requirement_brief.py
- 20260813_portfolio_project_core.py
- .eslintrc.json
- FakeStorage
- ai.service.ts
- next-env.d.ts
- dependencies
- test_portfolio_project_core.py
- Kế hoạch đánh giá hệ thống
- BadRequestException
- schedule_jobs
- ai_tasks.py
- test_openapi_export.py
- NotificationPanel.tsx
- ref_fs
- collections
- scripts
- _persist_plan
- run_plan_eval.py
- document_service.py
- skills.py
- security.py
- generated.ts
- ProjectRepository
- task_service.py
- test_user_profile_settings.py
- Lộ trình ứng dụng Android
- Design system (web)
- my_assignments
- endpoints/app_config.py
- task.types.ts
- risk-report.service.ts
- schedule-optimization.types.ts
- docx_renderer.py
- scheduling_tasks.py
- client.test.ts
- alembic
- Task
- jobPolling.ts
- overrides
- scripts
- App Android
- ui-copy.test.ts
- Đặc tả yêu cầu phần mềm (SRS)
- ChatService
- Triển khai Render Free + Supabase Free
- list_jobs
- expo
- 2. Phạm vi 3 tầng
- test_route_trailing_slash.py
- Kế hoạch triển khai điều chỉnh ĐATN
- Việc còn mở
- B5 · Đánh giá kế hoạch dự án do AI tạo
- devDependencies
- README.md
- Job
- Hồ sơ điều chỉnh Đồ án tốt nghiệp
- FakeSocket
- test_security_state.py
- resource-recommendation.service.ts
- ref_node_assert
- ref_path
- socket
- uvicorn
- plan_metrics.py
- ref_assert
- vitest
- Phản hồi góp ý của GVHD về đề cương ĐATN
- ref_c
- tailwind.config.ts
- mobile/tsconfig.json
- test_audit_regressions.py
- eslint.config.js
- vitest.config.mts
- as_user
- get_critical_path
- resource_leveling

## God Nodes (most connected - your core abstractions)
1. `User` - 318 edges
2. `next-intl` - 163 edges
3. `cn()` - 130 edges
4. `Project` - 119 edges
5. `Task` - 115 edges
6. `ForbiddenException` - 109 edges
7. `NotFoundException` - 106 edges
8. `Job` - 104 edges
9. `make_user()` - 100 edges
10. `ConflictException` - 96 edges

## Surprising Connections (you probably didn't know these)
- `test_status_graph_supports_normal_block_and_reopen_flows()` --uses--> `TaskStatus`  [INFERRED]
  backend/tests/unit/test_phase2_task_wbs.py → backend/app/models/task.py
- `test_labels_column_type_matches_the_database()` --uses--> `Task`  [INFERRED]
  backend/tests/unit/test_schema_and_query_shape.py → backend/app/models/task.py
- `test_user_search_result_never_carries_a_usable_address()` --uses--> `UserSearchResult`  [INFERRED]
  backend/tests/unit/test_route_exposure.py → backend/app/schemas/project.py
- `generate_project()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/endpoints/ai.py → backend/app/models/user.py
- `generate_project_from_brief()` --uses--> `User`  [INFERRED]
  backend/app/api/v1/endpoints/ai.py → backend/app/models/user.py

## Import Cycles
- None detected.

## Communities (231 total, 18 thin omitted)

### Community 0 - "users/page.tsx"
Cohesion: 0.08
Nodes (44): AdminRolesPage(), AdminUsersPage(), DeleteRoleDialog(), RoleFormProps, adminRoleKeys, permissionKeys, useAdminRoles(), useCreateRole() (+36 more)

### Community 1 - "next-intl"
Cohesion: 0.04
Nodes (80): LoginPageProps, Alert(), AlertProps, VARIANT_CLASSES, Button, buttonClasses(), ButtonLink(), ButtonProps (+72 more)

### Community 2 - "app/_layout.tsx"
Cohesion: 0.11
Nodes (24): Settings(), signOut(), update(), Startup(), start(), fetchConfig(), restore(), en (+16 more)

### Community 3 - "TaskStatus"
Cohesion: 0.07
Nodes (50): NotificationType, str, str, TaskStatus, AsyncSession, Bắn thông báo cho đội về 'task bắt đầu hôm nay' và 'task sắp đến hạn'.…, sweep_task_dates(), notify_project_team() (+42 more)

### Community 4 - "test_project_versions_postgres.py"
Cohesion: 0.21
Nodes (15): main(), Script seed cơ sở dữ liệu. Khởi tạo dữ liệu mặc định: 7 Roles, Permissions, và…, seed(), _no_ws_publish(), pg_factory(), asyncio, fixture, Phiên bản dự án (V1) trên PostgreSQL thật: khóa hàng dự án và móc duyệt CR.… (+7 more)

### Community 5 - "investor_service.py"
Cohesion: 0.10
Nodes (31): Cổng nhà đầu tư: chỉ đọc, mọi route yêu cầu quyền portfolio:read., PortfolioInvestor, Portfolio, InvestorGrantCreate, InvestorGrantResponse, InvestorPortfolioItem, InvestorPortfolioOverview, InvestorProjectDetail (+23 more)

### Community 6 - "test_auth_cookies.py"
Cohesion: 0.13
Nodes (26): _base(), clear_session_cookies(), _media_path(), Any, Response, Cookie phiên đăng nhập do server đặt. Trước đây frontend giữ CẢ access token…, Đặt cookie phiên sau khi đăng nhập, refresh, hoặc đổi mã OAuth., Refresh token của người gọi: ưu tiên cookie, sau đó tới body. Body vẫn được… (+18 more)

### Community 7 - "NotificationService"
Cohesion: 0.17
Nodes (9): Notification, enqueue_push_jobs(), NotificationService, AsyncSession, Cùng nội dung, nhiều người nhận — một lần INSERT, một lần publish. Gọi `push()`…, Xếp hàng push cho thiết bị của người nhận, CÙNG transaction với thông báo. Mỗi…, MarkReadResponse, NotificationListResponse (+1 more)

### Community 8 - "email.py"
Cohesion: 0.13
Nodes (22): EmailDeliveryError, _mail_config(), RuntimeError, Safe to persist in job failures; excludes provider response bodies., _send(), send_email_verification_email(), send_password_reset_email(), send_project_invitation_email() (+14 more)

### Community 9 - "AuthService"
Cohesion: 0.07
Nodes (17): ServiceUnavailableException, TooManyRequestsException, UnauthorizedException, AuthService, get_auth_service(), AsyncSession, datetime, Depends (+9 more)

### Community 10 - "useCPM.test.tsx"
Cohesion: 0.12
Nodes (20): ScheduleListLabels, ScheduleListProps, data, labels, CPM_JOB_KIND, cpmKeys, shouldRetry(), schedule (+12 more)

### Community 11 - "job_runner.py"
Cohesion: 0.06
Nodes (54): AmbiguousJobError, JobContext, JobError, PermanentJobError, AsyncSession, Exception, Bounded durable job execution, with short transactions around external work., Recover and claim only free execution slots; useful for deterministic tests. (+46 more)

### Community 12 - "AdminUserService"
Cohesion: 0.12
Nodes (41): AdminUserCreate, AdminUserUpdate, field_validator, RoleCreate, RoleUpdate, AdminUserService, AsyncSession, Quản lý người dùng chỉ dành cho Admin: list/create/update/deactivate bất kỳ tài… (+33 more)

### Community 13 - "list_investor_portfolios"
Cohesion: 0.33
Nodes (9): get_investor_portfolio(), get_investor_project(), list_investor_portfolios(), ge, get, InvestorServiceDep, le, Query (+1 more)

### Community 14 - "test_bpmn_schema.py"
Cohesion: 0.15
Nodes (30): _error_text(), parametrize, Test schema quy trình BPMN (B1): validator đồ thị, trần kích thước, bảng bước., Quy trình duyệt đơn hợp lệ: 2 lane, một exclusive gateway có nhãn., test_blank_label_normalized_to_none(), test_blank_name_rejected(), test_closed_cycle_without_exit_rejected(), test_dead_end_node_rejected() (+22 more)

### Community 15 - "ChangeRequestDetail.tsx"
Cohesion: 0.05
Nodes (71): ChangeRequestDetailPage(), ADMIN_SEGMENTS, BreadcrumbContext, BreadcrumbProvider(), Breadcrumbs(), Crumb, LabelMap, NAV_SEGMENTS (+63 more)

### Community 16 - "wbs_service.py"
Cohesion: 0.05
Nodes (80): create_epic(), delete_epic(), get_epic(), list_epics(), CurrentUser, CurrentVerifiedUser, delete, get (+72 more)

### Community 17 - "endpoints/auth.py"
Cohesion: 0.07
Nodes (54): AuthServiceDep, create_websocket_ticket(), exchange_oauth_code(), forgot_password(), get_me(), login(), logout(), CurrentUser (+46 more)

### Community 18 - "test_ws_hardening.py"
Cohesion: 0.07
Nodes (42): asyncio, chat_ws(), _MessageBudget, Query, websocket, Bộ đếm cửa sổ trượt cho một socket., authenticate_ws(), _close_unauthorized() (+34 more)

### Community 19 - "require_permissions"
Cohesion: 0.11
Nodes (27): AdminUserServiceDep, AuditServiceDep, list_audit_logs(), datetime, Depends, ge, get, le (+19 more)

### Community 20 - "documents.py"
Cohesion: 0.19
Nodes (21): download_document(), generate_document(), get_document(), _in_project(), _job_statuses(), list_documents(), _one(), CurrentUser (+13 more)

### Community 21 - "swimlaneLayout.ts"
Cohesion: 0.08
Nodes (36): clip(), NodeShape(), ProcessDiagram(), wrap(), ZOOM_STEPS, processKeys, BACK_EDGE_DROP, COL_W (+28 more)

### Community 22 - "ChatPanel.tsx"
Cohesion: 0.12
Nodes (20): ProjectChatPage(), Avatar(), AvatarProps, ChatMessageItem(), Props, ChatPanel(), handleSend(), Props (+12 more)

### Community 23 - "requirement_briefs.py"
Cohesion: 0.12
Nodes (33): accept_assumption(), answer_question(), create_brief(), finalize(), get_brief(), list_briefs(), patch_item(), CurrentVerifiedUser (+25 more)

### Community 24 - "process_png.py"
Cohesion: 0.11
Nodes (23): _arrow_head(), _Box, _draw_lines(), _font_path(), _has_vietnamese_glyphs(), _line_height(), _load_font(), _ranks() (+15 more)

### Community 25 - "run_risk_analysis"
Cohesion: 0.21
Nodes (21): str, RiskLevel, _level_from_score(), _normalize_level(), RiskLevel, Chạy một lượt phân tích rủi ro đầy đủ và trả về bản ghi `RiskReport` mới. Không…, run_risk_analysis(), fake_db() (+13 more)

### Community 26 - "requirement_clarifier.py"
Cohesion: 0.07
Nodes (39): QAEntry, Một lượt hỏi đáp: câu hỏi của AI và câu trả lời của người dùng (nếu đã có)., validate_qa_history(), build_brief_generation_prompt(), build_brief_snapshot_for_generation(), _cut(), generate_project_from_brief(), generate_project_from_prompt() (+31 more)

### Community 27 - "compilerOptions"
Cohesion: 0.06
Nodes (30): compilerOptions, allowImportingTsExtensions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib (+22 more)

### Community 28 - "dependencies"
Cohesion: 0.10
Nodes (20): dependencies, axios, clsx, date-fns, @dnd-kit/core, @dnd-kit/sortable, @hookform/resolvers, js-cookie (+12 more)

### Community 29 - "test_xlsx_report_job.py"
Cohesion: 0.14
Nodes (22): get_current_user(), get_current_user_media(), AsyncSession, Depends, Dependency: Lấy user đã xác thực hiện tại từ Authorization header., Xác thực cho các route mà trình duyệt tự fetch (<img src>, <a href>). Các…, drain(), http_as() (+14 more)

### Community 30 - "mobile/package.json"
Cohesion: 0.08
Nodes (23): axios, eslint, react, react-dom, @tanstack/react-query, @types/react, typescript, zod (+15 more)

### Community 31 - "(dashboard)/portfolios/[id]/page.tsx"
Cohesion: 0.05
Nodes (79): Metric(), PortfolioDetailPage(), PortfoliosPage(), ProjectsPage(), Reveal(), RevealTextProps, ActiveProjectsGrid(), ActiveProjectsGridProps (+71 more)

### Community 32 - "test_process_model_job.py"
Cohesion: 0.18
Nodes (20): _quota_exhausted(), Đọc (không tăng) bộ đếm quota ngày; quota thật vẫn trừ ở lúc dispatch., _lock_project(), _pending_request(), Có yêu cầu BPMN chưa kết thúc cho dự án hay không. Trạng thái AIRequest được…, Yêu cầu sinh quy trình trong transaction của bên gọi (không commit). Ngoại lệ:…, request_process_model(), FakeProvider (+12 more)

### Community 33 - "test_requirement_clarify_job.py"
Cohesion: 0.14
Nodes (37): enqueue_clarify_turn(), Tạo một lượt hỏi làm rõ trong transaction của bên gọi (không commit). Ngoại lệ…, _create(), _job_count(), asyncio, parametrize, Integration test HTTP cho API hồ sơ yêu cầu (C3), provider AI giả., _reload() (+29 more)

### Community 34 - "cn"
Cohesion: 0.04
Nodes (138): AdminAuditPage(), AdminTile, TILES, DashboardPage(), InvestorHomePage(), InvestorPortfolioPage(), AIInsightsPage(), ChangeRequestsPage() (+130 more)

### Community 35 - "worklogs.py"
Cohesion: 0.19
Nodes (19): active_timer(), create_worklog(), delete_worklog(), list_task_worklogs(), project_worklogs(), CurrentUser, CurrentVerifiedUser, date (+11 more)

### Community 36 - "user_service.py"
Cohesion: 0.11
Nodes (29): change_password(), connect_social_account(), deactivate_account(), disconnect_social_account(), get_avatar(), CurrentUser, delete, OAuthServiceDep (+21 more)

### Community 37 - "test_evm.py"
Cohesion: 0.12
Nodes (32): aggregate_metrics(), _build(), classify_health(), compute_project_metrics(), elapsed_fraction(), _money(), date, _rate() (+24 more)

### Community 38 - "test_cpm_scheduling.py"
Cohesion: 0.07
Nodes (58): CPMResponse, CPMTask, BaseModel, Schema cho phân tích đường găng. Engine CPM (app/utils/cpm.py) đã hoàn chỉnh từ…, run_cpm(), get_scheduling_service(), AsyncSession, Depends (+50 more)

### Community 39 - "diff_snapshots"
Cohesion: 0.18
Nodes (22): _brief(), _cap(), diff_snapshots(), _field_changes(), _key(), _normalize_id_map(), Any, So sánh hai snapshot phiên bản dự án (V2). Hàm thuần, không truy cập DB. - Thực… (+14 more)

### Community 40 - "app/layout.tsx"
Cohesion: 0.07
Nodes (28): frontend_src_app_globals, metadata, mono, vietnam, viewport, MutationError(), Providers(), ThemedToaster() (+20 more)

### Community 41 - "typing"
Cohesion: 0.05
Nodes (77): JobResponse, BaseModel, Job metadata only: payloads, delivery links and lease secrets stay server-side., Endpoint thông báo – Phase 3.3 GET /notifications/ → Liệt kê thông báo (phân…, list_permissions(), AsyncSession, Depends, get (+69 more)

### Community 42 - "RequirementBrief"
Cohesion: 0.17
Nodes (29): RequirementBrief, PendingTurn, Kiểm tra dữ liệu `items` đọc từ DB hoặc từ bên ngoài., Người dùng sửa/xác nhận một mục (nguồn `user`); `key` chỉ dùng trong answer., RequirementItemPatch, validate_items(), find_project_brief(), Hồ sơ mới nhất đã gắn với dự án (dự án sinh từ hồ sơ ở C4). (+21 more)

### Community 43 - "User"
Cohesion: 0.05
Nodes (34): AIResultResponse, _is_still_a_member(), Người dùng còn quyền truy cập dự án này không. Được watchdog gọi định kỳ. Nếu…, get_current_active_superuser(), get_current_verified_user(), CurrentUser, Dependency: Yêu cầu user hiện tại phải là superuser (bỏ qua mọi kiểm tra RBAC)., Yêu cầu địa chỉ email đã được xác nhận. Việc đăng ký gửi một link xác minh,… (+26 more)

### Community 44 - "test_cloud_adapters.py"
Cohesion: 0.19
Nodes (24): client(), AsyncClient, HTTP client chưa xác thực, chạy trên app thật qua ASGI., email_settings(), asyncio, parametrize, storage_settings(), test_email_idempotency_conflict_is_classified() (+16 more)

### Community 45 - "AuditLog"
Cohesion: 0.12
Nodes (26): get_current_project_id(), Dự án của request hiện tại, hoặc None với thao tác không thuộc dự án nào (quản…, AuditLog, http_as(), _no_ws_publish(), asyncio, fixture, Phiên bản dự án (V1): snapshot, cap, móc duyệt CR và endpoint trên SQLite. (+18 more)

### Community 46 - "devices.py"
Cohesion: 0.10
Nodes (22): CurrentUser, delete, limit, post, Endpoint thiết bị – đăng ký token push cho app di động. POST /devices → Đăng ký…, Đăng ký hoặc làm mới token thiết bị của người dùng hiện tại (idempotent)., Hủy token của chính người gọi. Luôn trả 204, kể cả khi token không tồn tại hoặc…, register_device() (+14 more)

### Community 47 - "sqlalchemy"
Cohesion: 0.06
Nodes (58): Assignment, Base, Base class cho tất cả SQLAlchemy models. Tự động thêm: id (PK), created_at,…, ChatMessage, Một tin nhắn trong kênh chat nhóm theo phạm vi project. Mỗi Project có một…, ChatReadState, Theo dõi, theo từng (project, user), tin nhắn chat cuối cùng mà user đã đọc —…, Comment (+50 more)

### Community 48 - "StorageService"
Cohesion: 0.18
Nodes (12): AsyncClient, Response, RuntimeError, Create a missing private bucket, or reject an existing public bucket., Sanitized storage failure suitable for application logs., Call only after authorization. URLs are bearer capabilities until expiry., Private Supabase REST storage, with the existing local MinIO adapter., StorageError (+4 more)

### Community 49 - "test_change_request_service.py"
Cohesion: 0.18
Nodes (29): Approval, CRStatus, str, _add_member(), _draft_cr(), fake_db(), _load_approval_migration(), project_context() (+21 more)

### Community 50 - "endpoints/ai.py"
Cohesion: 0.14
Nodes (33): AIServiceDep, generate_project(), generate_project_from_brief(), get_ai_job(), list_ai_jobs(), CurrentUser, CurrentVerifiedUser, Depends (+25 more)

### Community 51 - "RestoreDialog.tsx"
Cohesion: 0.05
Nodes (47): formatDateTime(), defaultVersions(), diff, emptyGroup, mocks, version(), zero, VersionsPage() (+39 more)

### Community 52 - "test_process_png.py"
Cohesion: 0.24
Nodes (16): prepare_process_section(), Trả (PNG sơ đồ hoặc None, bảng bước dự phòng, cảnh báo). Không có quy trình:…, ProcessRenderError, RuntimeError, Vẽ quy trình thành PNG (bytes). Ném `ProcessRenderError` nếu không vẽ được., Không vẽ được sơ đồ quy trình; nơi gọi chuyển sang bảng các bước., render_process_png(), build_model() (+8 more)

### Community 53 - "ChangeRequest"
Cohesion: 0.08
Nodes (50): ApprovalStatus, str, ChangeRequest, ApprovalChainResponse, ApprovalService, _check_impact_gates(), _current_step(), get_impact_report() (+42 more)

### Community 54 - "test_xlsx_renderer.py"
Cohesion: 0.06
Nodes (65): Các renderer báo cáo thuần (không truy cập DB). Tầng job/endpoint (X2) chịu…, build_report_data(), compute_eva(), date, EVA theo giờ công; công thức ở docstring đầu module., Dựng ProjectReportData. Ném Forbidden/NotFound/Unprocessable như API tương ứng., burndown_header_row(), BurndownRow (+57 more)

### Community 55 - "test_requirement_brief_schema.py"
Cohesion: 0.14
Nodes (33): apply_item_updates(), empty_items(), Danh sách mục ban đầu: mọi mục `missing`, chưa có nguồn., Áp danh sách cập nhật lên các mục, trả về bản mới (không sửa đầu vào). Nguyên…, Cập nhật mục vi phạm quy tắc nghiệp vụ; không mục nào được áp., RequirementBriefUpdateError, _load_migration(), parametrize (+25 more)

### Community 56 - "schedule_optimizer.py"
Cohesion: 0.16
Nodes (28): _build_prompt(), _format_leaves_for_prompt(), _format_tasks_for_prompt(), generate_schedule_optimization(), get_ai_provider(), Any, date, SOP-AI-003: Đề xuất tối ưu lịch trình bằng AI (fast-track / crash / cân bằng… (+20 more)

### Community 57 - "list_notifications"
Cohesion: 0.15
Nodes (18): delete_notification(), get_unread_count(), list_notifications(), mark_all_notifications_read(), mark_notification_read(), CurrentUser, delete, ge (+10 more)

### Community 58 - "impact_analyzer.py"
Cohesion: 0.11
Nodes (39): _build_prompt(), derive_impact_level(), generate_impact_analysis(), get_ai_provider(), Any, AsyncSession, ImpactReport, RiskLevel (+31 more)

### Community 59 - "system.py"
Cohesion: 0.14
Nodes (14): create_system(), delete_system(), get_system(), list_system(), delete, get, post, put (+6 more)

### Community 60 - "schemas/process_model.py"
Cohesion: 0.16
Nodes (15): generate_process_model(), get_process_model(), CurrentUser, CurrentVerifiedUser, DB, get, post, Quy trình mới nhất kèm cảnh báo lint và bảng các bước. (+7 more)

### Community 61 - "Thiết kế kiến trúc hệ thống"
Cohesion: 0.20
Nodes (10): 1. Tổng quan, 2. Backend, 3. Frontend, 4. Dữ liệu, 5. Realtime, 6. Durable jobs và lịch, 7. Trạng thái bảo mật, 8. Luồng nghiệp vụ chính (+2 more)

### Community 62 - "ChangeRequestServiceDep"
Cohesion: 0.20
Nodes (16): create_change_request(), get_change_request(), get_impact_report(), list_change_requests(), CurrentUser, CurrentVerifiedUser, get, post (+8 more)

### Community 63 - "Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI"
Cohesion: 0.25
Nodes (8): Chạy cục bộ, Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI, Kiến trúc tóm tắt, Kiểm thử, Quy tắc phát triển, Thành phần, Trạng thái, Tài liệu

### Community 64 - "list_roles"
Cohesion: 0.16
Nodes (16): create_role(), delete_role(), get_role(), list_roles(), AsyncSession, CurrentUser, delete, Depends (+8 more)

### Community 65 - "test_route_exposure.py"
Cohesion: 0.14
Nodes (14): _mask_email(), nguyen.van.a@company.com" -> "ng***@company.com". Giữ đủ để chủ tài khoản nhận…, asyncio, parametrize, Các route rò rỉ thông tin cho bất kỳ tài khoản đã đăng nhập nào., Bộ chọn vai trò mở cho mọi PM; RoleDetailResponse mang toàn bộ ma trận role ->…, Customer bị chặn khỏi danh sách task; subtask và đồ thị phụ thuộc là hai đường…, test_customer_role_cannot_read_project_work_items() (+6 more)

### Community 66 - "PortfolioInvestorsCard.tsx"
Cohesion: 0.11
Nodes (26): HealthDonut(), ORDER, InvestorKpiRow(), totals, InvestorProjectTable(), metrics(), row(), formatPercent() (+18 more)

### Community 67 - "document_writer.py"
Cohesion: 0.12
Nodes (30): alembic_migration, alembic_operations, build_assumption_items(), build_brief_context(), build_system_prompt(), build_user_prompt(), _cut(), parse_group_response() (+22 more)

### Community 68 - "client.ts"
Cohesion: 0.13
Nodes (24): Index(), Login(), submit(), accept(), ApiConfigurationError, apiUrl, assertSession(), auth (+16 more)

### Community 69 - "main.py"
Cohesion: 0.05
Nodes (52): configure_logging(), get_request_id(), JsonFormatter, Logging co cau truc, kem request id de noi cac dong log lai voi nhau. Truoc day…, Mot dong JSON cho moi ban ghi. Log co cau truc chu khong phai chuoi tu do:…, Cau hinh logging goc. `json_output` tat o development, noi mot dong doc duoc…, RequestIdFilter, set_request_id() (+44 more)

### Community 70 - "unittest_mock"
Cohesion: 0.13
Nodes (24): asyncio, fixture, _rate_limiting_on(), Rate limit phai thuc su kich hoat. `test_auth_password_recovery.py` truoc day…, Bat lai limiter cho rieng bai test nay, dem trong bo nho. Limiter that duoc…, Bao ve chinh co che bao ve: neu fixture khong khoi phuc, moi test sau day deu…, test_rate_limiting_is_restored_after_each_test(), test_repeated_sign_in_attempts_are_throttled() (+16 more)

### Community 71 - "test_resource_warnings.py"
Cohesion: 0.32
Nodes (14): _assignment(), asyncio, Canh bao qua tai nhan su - 388 dong truoc day chi co dung mot bai test., 40 gio trai deu tren 10 ngay la 4 gio moi ngay, khong phai qua tai., Moi assignment rieng le deu on; van de nam o cho chung chong len nhau., Mot ngay chi sinh mot canh bao; 'dang nghi phep' la ly do co ich hon., _service(), test_a_reasonable_workload_raises_nothing() (+6 more)

### Community 72 - "request_xlsx_report"
Cohesion: 0.20
Nodes (11): download_xlsx_report(), BaseModel, CurrentUser, CurrentVerifiedUser, DB, get, post, Xếp job xuất XLSX; nếu đã có job đang chạy cùng ngôn ngữ thì trả lại job đó. (+3 more)

### Community 73 - "ProjectService"
Cohesion: 0.06
Nodes (57): add_project_member(), change_project_member_role(), create_project(), delete_project(), get_project(), get_project_activity(), list_project_members(), list_projects() (+49 more)

### Community 74 - "RequirementClarifier.tsx"
Cohesion: 0.10
Nodes (41): BriefView(), errorCode(), ErrorNotice(), httpStatus(), IdeaForm(), ItemRow(), ItemRowProps, KNOWN_ERRORS (+33 more)

### Community 75 - "ProjectOverviewCharts.tsx"
Cohesion: 0.05
Nodes (66): ProjectOverviewCharts, BurndownChart(), BurndownChartLabels, BurndownChartProps, formatDate(), ANIMATION_DURATION, animationProps(), axisProps (+58 more)

### Community 76 - "security_state_service.py"
Cohesion: 0.27
Nodes (21): claim(), clear(), _clock(), contains(), _hash(), increment(), _increment(), _insert() (+13 more)

### Community 78 - "milestones.py"
Cohesion: 0.26
Nodes (13): complete_milestone(), create_milestone(), delete_milestone(), get_milestone(), list_milestones(), CurrentUser, CurrentVerifiedUser, delete (+5 more)

### Community 79 - "test_dashboard_metrics.py"
Cohesion: 0.24
Nodes (13): asyncio, So hoc cua dashboard_service - 544 dong truoc day khong co test nao. Day cung…, DashboardService voi mot execute() tra ve `rows` da dinh san., Neu khong, mot du an gan xong lai hien ra nhu chua bat dau., Duong thoat som phai chay truoc cac truy van gop, khong phai sau., Ba truy van cho mot thanh vien la 3N round-trip; du an 30 nguoi truoc day ton…, _service_with_rows(), test_burndown_accumulates_completions_across_the_window() (+5 more)

### Community 80 - "test_resource_recommender.py"
Cohesion: 0.18
Nodes (23): _candidate_payload(), _candidate_stats(), _clamp_fit_score(), generate_resource_recommendation(), get_ai_provider(), Any, AsyncSession, Du lieu ung vien gui cho AI - khong wrap_user_input vi day la du lieu tin cay… (+15 more)

### Community 81 - "make_user"
Cohesion: 0.27
Nodes (27): DeviceToken, reset_fake(), make_user(), Tạo một user đã lưu. `verified=False` để kiểm tra cổng email verification., add_device(), fake_push(), _jobs(), _notify() (+19 more)

### Community 82 - "make_project"
Cohesion: 0.45
Nodes (12): make_project(), base(), asyncio, Integration test HTTP cho API tài liệu SRS/BRD (D3) với storage giả, không gọi…, _ready_document(), test_document_of_other_project_is_404(), test_download_ready_document_and_headers(), test_generate_needs_clarification_returns_200() (+4 more)

### Community 83 - "AuditService"
Cohesion: 0.29
Nodes (9): AuditService, get_audit_service(), AsyncSession, Depends, Truy cập chỉ đọc vào bảng audit_logs chỉ-ghi-thêm., build_db(), asyncio, test_list_maps_rows_with_actor() (+1 more)

### Community 84 - "hooks.ts"
Cohesion: 0.13
Nodes (26): Notifications(), TaskDetail(), AssignedTask(), Tasks(), today(), Worklogs(), api, availableTransitions() (+18 more)

### Community 85 - "durable_jobs.py"
Cohesion: 0.09
Nodes (53): AIJobResponse, AIOutput, AIRequest, AIRequestStatus, AIRequestType, str, AIJobResponse, authorize_request() (+45 more)

### Community 86 - "leaves.py"
Cohesion: 0.14
Nodes (14): create_leaves(), delete_leaves(), get_leaves(), list_leaves(), delete, get, post, put (+6 more)

### Community 87 - "ProcessModel"
Cohesion: 0.09
Nodes (32): _adjacency(), lint_process_model(), process_steps_table(), ProcessFlow, ProcessLane, ProcessModel, ProcessNode, Any (+24 more)

### Community 88 - "wbs.types.ts"
Cohesion: 0.15
Nodes (21): DeletePhaseDialog(), WBSNodeRow(), Props, phase, sprint, WBSTree(), usePhaseImpact(), wbsKeys (+13 more)

### Community 89 - "test_document_generation_job.py"
Cohesion: 0.11
Nodes (37): GeneratedDocument, ProcessModelRecord, plan_section_groups(), Chia các mục nhận nội dung AI thành nhóm theo thứ tự mẫu. Mỗi nhóm tối đa…, blocking_missing_items(), _enqueue_step(), find_project_brief(), _job_active() (+29 more)

### Community 90 - "useDocuments.ts"
Cohesion: 0.22
Nodes (15): documentFilename(), documentService, saveBlob(), documentKeys, hasActiveDocument(), api, base, useDownloadDocument() (+7 more)

### Community 91 - "test_oauth_account_takeover.py"
Cohesion: 0.31
Nodes (10): asyncio, User, Gộp tài khoản qua OAuth phải dựa vào khẳng định của provider, không phải chuỗi…, Cờ này bị bỏ qua trước đây; kiểm tra nó thực sự được đọc từ userinfo., _service_with_existing(), test_google_profile_carries_the_verified_flag_through(), test_identity_without_email_is_never_treated_as_verified(), test_new_account_from_unverified_email_is_not_marked_verified() (+2 more)

### Community 92 - "ConflictException"
Cohesion: 0.08
Nodes (58): ConflictException, UnprocessableException, ImpactLevel, Mức tác động của CR. Người tạo đề xuất, AI chỉ gợi ý, PM là người chốt., ImpactReport, str, Nguồn của báo cáo tác động: AI sinh hoặc PM nhập thủ công (dự phòng khi AI lỗi)., Báo cáo tác động của một CR. Chỉ mang tính tư vấn, không có giá trị quyết định. (+50 more)

### Community 93 - "worklogs.tsx"
Cohesion: 0.30
Nodes (14): AppLayout(), Clock(), elapsed(), Feedback(), usePreferences(), Action(), Field(), Label() (+6 more)

### Community 94 - "approvals.py"
Cohesion: 0.18
Nodes (14): ApprovalServiceDep, approve_step(), list_approvals(), CurrentUser, CurrentVerifiedUser, get, post, Quyết định từng bước duyệt CR (A2), lồng dưới /change-… (+6 more)

### Community 95 - "config.py"
Cohesion: 0.14
Nodes (20): do_run_migrations(), run_async_migrations(), run_migrations_online(), _finish(), get_oauth_providers(), google_callback(), google_login(), _handle_callback() (+12 more)

### Community 96 - "Tài liệu yêu cầu nghiệp vụ (BRD)"
Cohesion: 0.29
Nodes (7): 1. Mục đích, 2. Mục tiêu nghiệp vụ, 3. Phạm vi, 4. Vai trò, 5. Quy trình nghiệp vụ, Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI, Tài liệu yêu cầu nghiệp vụ (BRD)

### Community 97 - "dashboard_service.py"
Cohesion: 0.07
Nodes (48): ActiveProjectSummary, get_dashboard_summary(), get_portfolio_health(), get_project_stats(), CurrentUser, get, Các endpoint Dashboard – Phase 3.1 & 3.2 GET /dashboard/summary → Dashboard…, Tổng quan Dashboard trang chủ cho người dùng đã xác thực. Trả về: - Số liệu… (+40 more)

### Community 98 - "devDependencies"
Cohesion: 0.10
Nodes (20): devDependencies, autoprefixer, eslint, eslint-config-next, jsdom, postcss, tailwindcss, @testing-library/dom (+12 more)

### Community 99 - "next.config.js"
Cohesion: 0.22
Nodes (6): apiOrigin, csp, nextConfig, securityHeaders, withNextIntl, wsOrigin

### Community 100 - "test_ai_service.py"
Cohesion: 0.38
Nodes (12): ai_request(), authorized_project_context(), db(), asyncio, fixture, SOP-AI-001: AIService.get_job phải trả project_id để frontend biết điều hướng…, test_admin_can_view_another_users_job(), test_completed_job_returns_project_id_and_output() (+4 more)

### Community 101 - "test_auth_password_recovery.py"
Cohesion: 0.13
Nodes (26): hash_password(), verify_password(), ResetPasswordRequest, build_request(), build_service(), extract_token(), asyncio, parametrize (+18 more)

### Community 102 - "test_push_adapter.py"
Cohesion: 0.05
Nodes (70): parse_version(), model_validator, 1.2.3' -> (1, 2, 3). Chỉ nhận dạng x.y.z; sai dạng thì ném ValueError., Phiên bản app phải đúng dạng x.y.z và min <= latest (ở mọi môi trường)., Từ chối khởi động ngoài môi trường development nếu vẫn dùng các secret…, Settings, _access_token(), _error_status() (+62 more)

### Community 103 - "2. Mức tác động CR"
Cohesion: 0.17
Nodes (12): 1. Nguyên tắc, 2.1 Mức, 2.2 Ai đặt mức, 2.3 Ràng buộc theo mức, 2.4 Giao diện, 2. Mức tác động CR, 3.1 Phạm vi khôi phục, 3.2 Luồng hai bước (+4 more)

### Community 104 - "project_versions.py"
Cohesion: 0.14
Nodes (26): BaselineCreate, create_baseline(), diff_versions(), EntityDiff, FieldChange, get_version(), list_versions(), preview_restore() (+18 more)

### Community 105 - "_compute_signals"
Cohesion: 0.22
Nodes (10): _as_list(), _clamp_score(), _compute_signals(), _count_overloaded_user_days(), Any, AsyncSession, date, Đếm số cặp (người dùng, ngày) quá tải trong `WORKLOAD_LOOKAHEAD_DAYS` ngày tới.… (+2 more)

### Community 106 - "DocumentTemplate"
Cohesion: 0.10
Nodes (15): _brief_item_usable(), Column, DocumentTemplate, missing_brief_items(), Any, Mẫu tài liệu SRS và BRD có cấu trúc cố định. Mẫu là nguồn sự thật duy nhất về…, Key các mục mà AI được phép cung cấp nội dung., Ánh xạ "mục bắt buộc -> các key hồ sơ cần thiết". (+7 more)

### Community 107 - "middleware.ts"
Cohesion: 0.33
Nodes (4): AUTH_ROUTES, config, PROTECTED_PREFIXES, ref_next_server

### Community 108 - "AIResponseError"
Cohesion: 0.11
Nodes (32): parse_process_model(), Parse output của model thành `ProcessModel`, mọi lỗi quy về `AIResponseError`.…, AIResponseError, _extract_balanced_object(), parse_json_object(), Any, ValueError, Xử lý phòng vệ, dùng chung cho output của model và các prompt do người dùng… (+24 more)

### Community 110 - "test_docx_renderer.py"
Cohesion: 0.22
Nodes (24): _headings(), _open(), _png_bytes(), D1: mẫu SRS/BRD và bộ dựng DOCX thuần. Đọc lại DOCX bằng python-docx để kiểm…, Tạo ảnh PNG RGB nhỏ hợp lệ tại chỗ (không cần thư viện ảnh)., Tìm bảng đứng ngay sau tiêu đề có chứa ``heading_text`` trong thân tài liệu., _render(), _rows() (+16 more)

### Community 111 - "layout.ts"
Cohesion: 0.11
Nodes (30): formatterFor(), GanttChart(), GanttChartLabels, GanttChartProps, labels, large(), small, task() (+22 more)

### Community 112 - "playwright"
Cohesion: 0.50
Nodes (3): npx, playwright, @executeautomation/playwright-mcp-server

### Community 113 - "ConnectionManager"
Cohesion: 0.20
Nodes (13): ConnectionManager, WebSocket, Registry theo từng tiến trình của các kết nối WebSocket đang hoạt động, nhóm…, Gửi `payload` tới mọi kết nối trên `channel` CHỈ trong tiến trình NÀY., fake_ws(), FakeWebSocket, asyncio, Vật thay thế cho một Starlette WebSocket. Cố ý KHÔNG dùng SimpleNamespace:… (+5 more)

### Community 114 - "frontend/package.json"
Cohesion: 0.06
Nodes (30): description, axios, eslint, react, react-dom, @tanstack/react-query, @types/react, typescript (+22 more)

### Community 115 - "portfolio_service.py"
Cohesion: 0.06
Nodes (44): create_portfolio(), delete_portfolio(), get_portfolio(), grant_portfolio_investor(), list_portfolio_investors(), list_portfolios(), CurrentUser, CurrentVerifiedUser (+36 more)

### Community 116 - "BaseAIProvider"
Cohesion: 0.33
Nodes (4): ABC, BaseAIProvider, Any, Lớp cơ sở trừu tượng cho các AI provider.

### Community 117 - "errors.ts"
Cohesion: 0.21
Nodes (8): localizeApiError(), translateMessage(), VI_ERRORS, notifyError(), ApiErrorBody, ApiFieldError, getApiErrorMessage(), sonner

### Community 118 - "useXlsxExport.ts"
Cohesion: 0.28
Nodes (12): reportErrorCode(), useXlsxExport(), XlsxExportState, readStoredJobId(), reportService, storageKey(), writeStoredJobId(), KNOWN_REPORT_ERRORS (+4 more)

### Community 119 - "date_utils.py"
Cohesion: 0.32
Nodes (7): add_working_days(), date_range(), date, Đếm số ngày làm việc giữa hai ngày., Tạo danh sách các ngày từ start đến end (bao gồm cả hai đầu)., Cộng thêm N ngày làm việc (bỏ qua cuối tuần) vào một ngày., working_days_between()

### Community 120 - "RequirementItems"
Cohesion: 0.38
Nodes (4): Any, Đúng bảy mục cố định; khóa lạ hoặc thiếu khóa đều bị từ chối., Dạng lưu vào cột JSON, giữ thứ tự khóa cố định., RequirementItems

### Community 121 - ".start_flow"
Cohesion: 0.33
Nodes (5): code_challenge_for(), new_code_verifier(), Code verifier cho PKCE (RFC 7636) — 43..128 ký tự unreserved., Challenge S256 tương ứng với `verifier`., Bắt đầu một luồng OAuth. Trả về `(state, browser_secret, code_challenge)`.…

### Community 122 - "schemas/requirement_brief.py"
Cohesion: 0.11
Nodes (23): _build_item(), _clean(), ItemCounts, ItemUpdateResult, BaseModel, model_validator, ValueError, Schema và hàm thuần cho hồ sơ yêu cầu (requirement brief). Cấu trúc cột `items`… (+15 more)

### Community 125 - "FakeStorage"
Cohesion: 0.33
Nodes (3): FakeStorage, fixture, storage()

### Community 126 - "ai.service.ts"
Cohesion: 0.47
Nodes (4): aiService, AIJobResponse, AIJobStatus, AIResultResponse

### Community 128 - "dependencies"
Cohesion: 0.11
Nodes (18): dependencies, axios, expo, expo-constants, expo-linking, expo-router, expo-secure-store, expo-status-bar (+10 more)

### Community 129 - "test_portfolio_project_core.py"
Cohesion: 0.41
Nodes (14): db(), portfolio(), project(), asyncio, test_add_member_rejects_duplicate_and_non_project_role(), test_add_member_validates_role_and_enqueues_transactional_invitation(), test_non_member_project_access_is_forbidden(), test_portfolio_and_project_schema_validation() (+6 more)

### Community 137 - "Kế hoạch đánh giá hệ thống"
Cohesion: 0.14
Nodes (14): 0. Tổng quan, 5. Hạn chế và yếu tố ảnh hưởng tính hợp lệ (đưa vào báo cáo), 6. Lịch thực hiện đánh giá, E1.1 Bộ dữ liệu, E1.2 Cấu hình chạy, E1.3 Chỉ số tự động, E1.4 Đánh giá chuyên gia (chấm mù), E1.5 Thời gian tiết kiệm (+6 more)

### Community 138 - "BadRequestException"
Cohesion: 0.08
Nodes (29): Assignment, BadRequestException, set_current_project_id(), str, SubtaskStatus, TaskPriority, Tạo, lưu và phát real-time một notification. Gọi flush ngay lập tức (cần thiết…, add_audit() (+21 more)

### Community 139 - "schedule_jobs"
Cohesion: 0.40
Nodes (5): AsyncSession, Depends, Header, post, schedule_jobs()

### Community 145 - "ai_tasks.py"
Cohesion: 0.09
Nodes (31): BaseModel, Schema response cho SOP-AI-005 (Phân tích rủi ro bằng AI)., RiskReportResponse, model_routing_table(), Trả về tên model xKiro (dạng "vendor/model") được cấu hình cho một loại tác vụ., Trả về toàn bộ bảng định tuyến task -> model hiện hành, dùng để log/kiểm tra., resolve_model(), impact_analysis_task() (+23 more)

### Community 146 - "test_openapi_export.py"
Cohesion: 0.18
Nodes (7): exporter(), fixture, Xuất OpenAPI cho app di động: ổn định, đủ endpoint mới và không lệch file đã…, Đổi API mà quên chạy `python scripts/export_openapi.py` sẽ làm test này đỏ., test_committed_openapi_matches_the_api(), difflib, importlib_util

### Community 147 - "NotificationPanel.tsx"
Cohesion: 0.13
Nodes (19): NotificationsPage(), NotificationBell(), ACTION_BUTTON, Props, TONE_CLASSES, TYPE_META, NotificationPanel(), Props (+11 more)

### Community 149 - "collections"
Cohesion: 0.50
Nodes (4): Lập kế hoạch khôi phục tất định, ở mức từng trường, từ một snapshot bất biến., _reachable(), restore_plan(), collections

### Community 150 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, android, bundle:android, generate:api, lint, start, test, type-check

### Community 151 - "_persist_plan"
Cohesion: 0.30
Nodes (10): ProjectMethodology, validated_project_methodology(), _persist_plan(), asyncio, parametrize, Confirmed methodology is authoritative; provided invalid plan values fail…, test_invalid_supplied_plan_methodology_rejected_before_any_project(), test_legacy_missing_methodology_defaults_agile_without_name_inference() (+2 more)

### Community 152 - "run_plan_eval.py"
Cohesion: 0.12
Nodes (17): alembic_config, alembic_script, argparse, collect(), main(), Thu kết quả job sinh kế hoạch qua API sản phẩm, dùng các brief đã chuẩn bị sẵn…, request(), save() (+9 more)

### Community 154 - "document_service.py"
Cohesion: 0.08
Nodes (34): build_process_steps(), build_project_context(), Tóm tắt dữ liệu dự án có giới hạn: phase, task, đường găng, CR đã duyệt., Bảng bước quy trình lấy từ phase của dự án (dữ liệu thật, không do AI)., insufficient_items(), Trả (mục missing, mục skipped) đang chặn việc vẽ quy trình. Quy tắc: -…, _authorize(), get_document() (+26 more)

### Community 155 - "skills.py"
Cohesion: 0.14
Nodes (14): create_skills(), delete_skills(), get_skills(), list_skills(), delete, get, post, put (+6 more)

### Community 157 - "security.py"
Cohesion: 0.07
Nodes (54): Phân giải và xác thực một bearer token thành một User đang tồn tại và active., _user_from_token(), create_access_token(), create_refresh_token(), decode_token(), Any, datetime, Decode và xác thực một JWT. Trả về None với bất kỳ token nào không hợp lệ/hết… (+46 more)

### Community 160 - "generated.ts"
Cohesion: 0.33
Nodes (5): components, $defs, operations, paths, webhooks

### Community 161 - "ProjectRepository"
Cohesion: 0.09
Nodes (7): BaseRepository, Any, AsyncSession, ProjectRepository, AsyncSession, Doi vai tro ma giu nguyen dong thanh vien - va giu nguyen `joined_at`., ModelType

### Community 162 - "task_service.py"
Cohesion: 0.05
Nodes (72): create_dependency(), delete_dependency(), list_dependencies(), CurrentUser, CurrentVerifiedUser, delete, get, post (+64 more)

### Community 163 - "test_user_profile_settings.py"
Cohesion: 0.13
Nodes (28): Cặp token nội bộ. KHÔNG dùng làm response model cho route trình duyệt — xem…, TokenResponse, OAuthService, OAuthState, Any, AsyncSession, User, Phân giải identity của provider thành một User. `email_provider_verified` là… (+20 more)

### Community 164 - "Lộ trình ứng dụng Android"
Cohesion: 0.25
Nodes (8): 1. Phạm vi và quyết định, 2. Tiến độ, 3. Giai đoạn 2 — Push, chat, duyệt CR, 4. Giai đoạn 3 — Mở rộng và phát hành, 5. Sau đồ án (chỉ là ý tưởng), 6. Đăng nhập Google (đã khảo sát, chưa làm), 7. Rủi ro, Lộ trình ứng dụng Android

### Community 166 - "Design system (web)"
Cohesion: 0.29
Nodes (6): Bố cục và responsive, Component, Design system (web), Kiểm tra khi đổi giao diện, Nguyên tắc, Token

### Community 167 - "my_assignments"
Cohesion: 0.18
Nodes (12): create_assignment(), delete_assignment(), my_assignments(), CurrentUser, CurrentVerifiedUser, delete, ge, get (+4 more)

### Community 168 - "endpoints/app_config.py"
Cohesion: 0.22
Nodes (9): get_app_config(), get, limit, Response, GET /app/config → Phiên bản tối thiểu/mới nhất và trạng thái bảo trì cho app di…, Trả cấu hình phiên bản. Không chặn các API khác khi đang bảo trì., AppConfigResponse, BaseModel (+1 more)

### Community 169 - "task.types.ts"
Cohesion: 0.05
Nodes (62): capabilities, detail, mocks, tasks, GroupedTaskList(), phases, sprints, MobileTaskList() (+54 more)

### Community 170 - "risk-report.service.ts"
Cohesion: 0.40
Nodes (4): RiskAnalysisJobResponse, RiskAnalysisJobStatus, RiskAnalysisResultResponse, riskReportService

### Community 171 - "schedule-optimization.types.ts"
Cohesion: 0.28
Nodes (7): scheduleOptimizationService, ScheduleOptimizationAction, ScheduleOptimizationJobResponse, ScheduleOptimizationJobResult, ScheduleOptimizationJobStatus, ScheduleOptimizationResult, ScheduleSuggestion

### Community 172 - "docx_renderer.py"
Cohesion: 0.08
Nodes (52): Document, _add_note(), _add_table(), _add_title_page(), _add_toc(), _cell_text(), _clean_text(), ContentValidation (+44 more)

### Community 173 - "scheduling_tasks.py"
Cohesion: 0.21
Nodes (10): _pending_key(), task, Tính lại đường găng ngoài request, có gộp trùng. `recalculate_project` là thao…, Xếp hàng một lần tính lại cho `project_id` nếu chưa có lần nào đang chờ. Trả về…, Điểm vào Celery đồng bộ — chạy việc tính lại đến khi hoàn tất., recalculate_project_task(), _recalculate_with_own_session(), schedule_recalculation() (+2 more)

### Community 174 - "client.test.ts"
Cohesion: 0.25
Nodes (7): adapter, client, first, reject(), reply(), second, expo-secure-store

### Community 178 - "Task"
Cohesion: 0.07
Nodes (49): Dependency, DependencyType, str, Phase, ProjectVersion, Task, AsyncSession, TaskRepository (+41 more)

### Community 179 - "jobPolling.ts"
Cohesion: 0.17
Nodes (23): GenerationStatus(), aiJobKeys, useAIJob(), AIJobOutput(), JobsPanelContent(), canReadOwnerJob(), isAccessError(), isTerminalJob() (+15 more)

### Community 181 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, dev, lint, start, test, test:watch, type-check

### Community 185 - "App Android"
Cohesion: 0.50
Nodes (4): App Android, Chạy phát triển, Demo bằng emulator, Kiểm thử

### Community 187 - "ui-copy.test.ts"
Cohesion: 0.25
Nodes (5): examples, identifiers, sourceRoot, ref_node_fs, ref_node_path

### Community 188 - "Đặc tả yêu cầu phần mềm (SRS)"
Cohesion: 0.15
Nodes (13): 10. Tài liệu và báo cáo (RPT), 11. Cổng nhà đầu tư (INV), 1. Xác thực và phân quyền (AUTH), 2. Quản trị (ADMIN), 3. Dự án và thành viên (PM), 4. Phụ thuộc và đường găng (DEP, CPM), 5. Nguồn lực (RM), 6. Chat và thông báo (CHAT, NOTI) (+5 more)

### Community 189 - "ChatService"
Cohesion: 0.10
Nodes (32): get_chat_history(), get_chat_unread_count(), mark_chat_read(), post_chat_message(), CurrentUser, CurrentVerifiedUser, ge, get (+24 more)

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
Nodes (7): _is_routed(), parametrize, Các endpoint danh sách phải nhận cả dạng có và không có dấu '/' cuối. Next.js…, Kiểm tra có route khớp hoàn toàn mà không cần redirect. FastAPI mới nạp router…, test_create_endpoint_accepts_both_slash_forms(), test_list_endpoint_accepts_both_slash_forms(), starlette_routing

### Community 196 - "Kế hoạch triển khai điều chỉnh ĐATN"
Cohesion: 0.50
Nodes (4): Các bước, Kế hoạch triển khai điều chỉnh ĐATN, Rủi ro, Điểm cắt khi trễ tiến độ

### Community 198 - "Việc còn mở"
Cohesion: 0.50
Nodes (4): Mobile, Nghiệm thu cloud (Render + Supabase), Sản phẩm, Việc còn mở

### Community 199 - "B5 · Đánh giá kế hoạch dự án do AI tạo"
Cohesion: 0.40
Nodes (5): B5 · Đánh giá kế hoạch dự án do AI tạo, Gửi lời mời, Phiếu chấm mù, Rà soát và đóng băng, Thu kết quả và tính điểm

### Community 200 - "devDependencies"
Cohesion: 0.22
Nodes (9): devDependencies, eslint, eslint-config-expo, jest, jest-expo, openapi-typescript, @types/jest, @types/react (+1 more)

### Community 204 - "Job"
Cohesion: 0.08
Nodes (63): ApplyResult, async_sessionmaker, JobResult, JobRunner, Persist dispatch intent before sending; optional quota reservation is atomic., Job, catchup_loop(), enqueue_due_schedules() (+55 more)

### Community 206 - "Hồ sơ điều chỉnh Đồ án tốt nghiệp"
Cohesion: 0.67
Nodes (3): Hồ sơ điều chỉnh Đồ án tốt nghiệp, Quyết định đã chốt, Thông điệp cho hội đồng

### Community 208 - "test_security_state.py"
Cohesion: 0.06
Nodes (81): clear(), _identity_key(), _lock_seconds(), Bộ đếm đăng nhập thất bại theo TỪNG TÀI KHOẢN, tách khỏi rate limit theo IP.…, Băm email: một bản dump key Redis không nên trở thành danh sách người dùng., Số giây còn phải chờ, hoặc None nếu tài khoản không bị khoá., Đếm một lần đăng nhập sai và khoá tài khoản khi vượt ngưỡng., Xoá lịch sử thất bại sau khi đăng nhập thành công hoặc đặt lại mật khẩu. (+73 more)

### Community 209 - "resource-recommendation.service.ts"
Cohesion: 0.31
Nodes (8): ResourceRecommendationJobResponse, ResourceRecommendationResultResponse, resourceRecommendationService, ResourceCandidate, ResourceRecommendationDisplayItem, ResourceRecommendationItem, ResourceRecommendationJobStatus, ResourceRecommendationResult

### Community 214 - "plan_metrics.py"
Cohesion: 0.13
Nodes (22): measure(), nonempty(), normalized(), percentile(), Tổng hợp quan sát thô của E1 thành các chỉ số M1–M7. Chỉ dùng thư viện chuẩn…, stability(), structure(), summarize() (+14 more)

### Community 217 - "vitest"
Cohesion: 0.02
Nodes (111): frontend_messages_en, frontend_messages_vi, AuthLayout(), OAuthCallbackContent(), VerificationState, VerifyEmailContent(), AdminLayout(), TABS (+103 more)

### Community 218 - "Phản hồi góp ý của GVHD về đề cương ĐATN"
Cohesion: 0.33
Nodes (6): 1. App mobile, 2. Phạm vi, 3a. AI không quyết định, 3b. Rollback, 4. Đánh giá, Phản hồi góp ý của GVHD về đề cương ĐATN

### Community 223 - "mobile/tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, strict, extends, include, expo/tsconfig.base

### Community 225 - "test_audit_regressions.py"
Cohesion: 0.22
Nodes (16): Worklog, Cong don Project.actual_cost tu worklog x don gia gio cua tung nguoi.…, recalculate_project_cost(), project_work(), asyncio, fixture, Regression checks for populated Phase 2 flows found during the project audit., test_deleted_project_timer_can_be_recovered_when_starting_elsewhere() (+8 more)

### Community 230 - "vitest.config.mts"
Cohesion: 0.50
Nodes (3): ref_node_url, @vitejs/plugin-react, ref_vitest_config

### Community 246 - "as_user"
Cohesion: 0.06
Nodes (69): as_user(), Trả về một client đã xác thực với tư cách `user` đã cho. Ghi đè chính…, project(), asyncio, fixture, Kiem tra phan quyen o tang HTTP that. Toan bo bo test truoc day mock o tang…, Chan luon ca doc se khien nguoi dung khong the tim thay nut gui lai email., Mot du an co PM, mot Member, mot Customer va mot nguoi ngoai. (+61 more)

### Community 261 - "get_critical_path"
Cohesion: 0.40
Nodes (5): get_critical_path(), CurrentUser, get, Phân tích đường găng của một dự án. Chỉ đọc: nó báo cáo lịch trình đã được tính…, SchedulingServiceDep

### Community 262 - "resource_leveling"
Cohesion: 0.40
Nodes (5): CurrentUser, date, get, ResourceServiceDep, resource_leveling()

## Knowledge Gaps
- **604 isolated node(s):** `npx`, `@executeautomation/playwright-mcp-server`, `extends`, `next/core-web-vitals`, `apiOrigin` (+599 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1928 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `User` connect `User` to `test_project_versions_postgres.py`, `investor_service.py`, `AuthService`, `BadRequestException`, `job_runner.py`, `AdminUserService`, `wbs_service.py`, `ai_tasks.py`, `test_ws_hardening.py`, `require_permissions`, `document_service.py`, `security.py`, `test_xlsx_report_job.py`, `test_process_model_job.py`, `ProjectRepository`, `task_service.py`, `test_user_profile_settings.py`, `user_service.py`, `test_cpm_scheduling.py`, `typing`, `RequirementBrief`, `sqlalchemy`, `endpoints/ai.py`, `Task`, `ChangeRequest`, `test_xlsx_renderer.py`, `ChatService`, `unittest_mock`, `ProjectService`, `Job`, `test_resource_recommender.py`, `test_security_state.py`, `make_user`, `durable_jobs.py`, `test_document_generation_job.py`, `test_oauth_account_takeover.py`, `ConflictException`, `dashboard_service.py`, `test_audit_regressions.py`, `portfolio_service.py`, `as_user`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Why does `next-intl` connect `next-intl` to `users/page.tsx`, `cn`, `PortfolioInvestorsCard.tsx`, `app/layout.tsx`, `task.types.ts`, `RequirementClarifier.tsx`, `ProjectOverviewCharts.tsx`, `ChangeRequestDetail.tsx`, `frontend/package.json`, `RestoreDialog.tsx`, `NotificationPanel.tsx`, `swimlaneLayout.ts`, `ChatPanel.tsx`, `wbs.types.ts`, `vitest`, `(dashboard)/portfolios/[id]/page.tsx`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Why does `Project` connect `sqlalchemy` to `TaskStatus`, `test_project_versions_postgres.py`, `investor_service.py`, `BadRequestException`, `job_runner.py`, `ai_tasks.py`, `_persist_plan`, `run_risk_analysis`, `document_service.py`, `test_xlsx_report_job.py`, `test_process_model_job.py`, `ProjectRepository`, `task_service.py`, `test_cpm_scheduling.py`, `typing`, `User`, `AuditLog`, `test_change_request_service.py`, `Task`, `ChangeRequest`, `schedule_optimizer.py`, `impact_analyzer.py`, `list_jobs`, `document_writer.py`, `ProjectService`, `Job`, `make_project`, `durable_jobs.py`, `plan_metrics.py`, `test_document_generation_job.py`, `ConflictException`, `dashboard_service.py`, `test_audit_regressions.py`, `_compute_signals`, `portfolio_service.py`, `as_user`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Are the 105 inferred relationships involving `User` (e.g. with `generate_project()` and `generate_project_from_brief()`) actually correct?**
  _`User` has 105 INFERRED edges - model-reasoned connections that need verification._
- **Are the 55 inferred relationships involving `Project` (e.g. with `visible_jobs()` and `PortfolioRepository`) actually correct?**
  _`Project` has 55 INFERRED edges - model-reasoned connections that need verification._
- **What connects `npx`, `@executeautomation/playwright-mcp-server`, `extends` to the rest of the system?**
  _604 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `users/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.0771478667445938 - nodes in this community are weakly interconnected._