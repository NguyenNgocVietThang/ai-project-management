# Tài liệu yêu cầu nghiệp vụ (BRD)
## Hệ thống Lập kế hoạch Dự án và Quản lý Danh mục bằng AI

Phiên bản 2.6. Yêu cầu chi tiết xem [srs.md](srs.md). Phạm vi đồ án tốt nghiệp (hẹp hơn sản phẩm) xem [scope.md](../../thesis/scope.md).

## 1. Mục đích

Quản lý danh mục và kế hoạch dự án, tương đương các chức năng cốt lõi của Microsoft Project, có AI hỗ trợ làm rõ yêu cầu, lập kế hoạch, gợi ý nguồn lực, phân tích rủi ro và tác động thay đổi, sinh tài liệu. Web dành cho PM lập kế hoạch và quản trị; app Android dành cho thành viên và người duyệt. **AI chỉ tư vấn: mọi quyết định duyệt và thay đổi kế hoạch do con người thực hiện.**

## 2. Mục tiêu nghiệp vụ

- Làm rõ yêu cầu trước khi lập kế hoạch, không tự bịa mục người dùng bỏ qua.
- Rút ngắn thời gian tạo WBS và lịch; mức giảm 80% là giả thuyết cần kiểm chứng bằng đánh giá E1 ([evaluation-plan.md](../../thesis/evaluation-plan.md)).
- Phát hiện quá tải và gợi ý nhân sự phù hợp.
- Kiểm soát thay đổi: CR duyệt BA -> PO -> PM, ràng buộc theo mức tác động, lưu phiên bản và khôi phục có kiểm soát.
- Cộng tác tức thời (chat, thông báo) và nhắc tiến độ hằng ngày.
- Minh bạch: Gantt, Burndown, EVA, phân quyền, audit trail, tài liệu SRS/BRD và báo cáo XLSX.

## 3. Phạm vi

Trong phạm vi: phân cấp Portfolio đến Subtask; CPM; chat và thông báo realtime; quét lịch hằng ngày; RBAC và audit; các chức năng AI (làm rõ yêu cầu, sinh dự án, rủi ro, tác động, tối ưu lịch, gợi ý nhân sự, SRS/BRD, BPMN); Change Request; timesheet; phiên bản; Gantt chỉ đọc; xuất DOCX/XLSX; cổng nhà đầu tư chỉ đọc; app Android ([lộ trình](../../mobile/ANDROID_ROADMAP.md)).

Ngoài phạm vi: thanh toán; lưu trữ mã nguồn; CI/CD runner; kéo thả trên Gantt. Chưa làm: tải lên và bóc tách tài liệu gốc bằng AI. Email thật đang tắt trên demo cloud.

## 4. Vai trò

| Vai trò | Trách nhiệm |
|---|---|
| Admin | Tài khoản, phân quyền (34 quyền), audit, cấu hình AI; chỉ xem chuỗi duyệt CR; được tạo baseline |
| PM | Portfolio/Project, nhân sự, duyệt CR bước cuối, baseline, khôi phục, tài liệu và báo cáo |
| BA | Duyệt CR bước đầu, xem báo cáo tác động |
| PO | Duyệt CR bước hai về nghiệp vụ, theo dõi cột mốc |
| Member | Nhận task, ghi giờ, chat |
| Customer | Tạo CR, theo dõi dự án của mình |
| Investor | Chỉ xem số liệu portfolio được cấp |

## 5. Quy trình nghiệp vụ

Luồng tổng thể: ý tưởng -> AI làm rõ -> tạo WBS -> CPM và Gantt -> Change Request -> AI phân tích tác động (tư vấn) -> BA, PO, PM duyệt -> lưu phiên bản -> xuất tài liệu.

- **SOP-AI-001 Khởi tạo dự án:** PM nhập ý tưởng, xác nhận Agile/Waterfall/Hybrid; AI dựng hồ sơ 7 mục (mục tiêu, bên liên quan, trong/ngoài phạm vi, tính năng chính, ràng buộc, tiêu chí thành công), hỏi từng câu (tối đa 12, được bỏ qua); sinh WBS từ mục rõ hoặc giả định; chạy CPM để PM rà soát.
- **SOP-RM-001 Phân bổ nhân sự:** PM phân công hoặc hỏi AI theo kỹ năng, chi phí, lịch nghỉ; cảnh báo quá 8 giờ/ngày.
- **SOP-CR-001 Change Request:** Customer/PM tạo và gửi duyệt; PM chốt mức tác động; BA -> PO -> PM quyết định, từ chối phải nêu lý do. CR mức Lớn bắt buộc có báo cáo tác động (hoặc đánh giá thủ công của PM khi AI lỗi), người duyệt xác nhận đã đọc và ghi nhận xét. PM duyệt cuối thì tự lưu snapshot.
- **SOP-PM-004 Phiên bản:** baseline, so sánh, khôi phục có kiểm soát (xem trước, xác nhận; chỉ trường kế hoạch; không xóa cứng).
- **SOP-PM-002/003 Theo dõi tiến độ:** thành viên ghi giờ; đổi thời lượng hoặc phụ thuộc thì tính lại CPM.
- **SOP-RPT-001 Tài liệu:** sinh SRS/BRD từ mẫu cố định, hồ sơ còn thiếu thì hỏi lại thay vì tự bịa; xuất XLSX.
- **SOP-CHAT-001, SOP-NOTI-001, SOP-AI-005:** chat realtime; thông báo khi task đổi; 08:00 nhắc việc, 08:30 quét rủi ro dự án đang hoạt động.
