# Phản hồi góp ý của GVHD về đề cương ĐATN

Lập 2026-11-01, đối chiếu với mã nguồn tại thời điểm đó.

| # | Góp ý | Sau đối chiếu | Phương án |
|---|---|---|---|
| 1 | Thiếu app mobile (bắt buộc với KTPM di động) | Đúng: khi đó mới có backend cho mobile | App mobile thành mô-đun trọng tâm số 1 ([scope.md](scope.md) §1, §3) |
| 2 | Khối lượng quá nặng | Đúng: đề cương liệt kê khoảng 12 nhóm chức năng ngang hàng | Phạm vi 3 tầng ([scope.md](scope.md) §2) |
| 3a | Không để AI quyết định thay đổi quan trọng | Mã đúng, tài liệu viết gây hiểu nhầm; thiếu kiểm soát theo mức tác động | [change-control-design.md](change-control-design.md) §1–2 |
| 3b | Rollback trong một transaction rủi ro cao | Đúng | [change-control-design.md](change-control-design.md) §3 |
| 4 | Thiếu đánh giá hệ thống | Đúng: chỉ có unit/integration test | [evaluation-plan.md](evaluation-plan.md) |

## 1. App mobile

Đề cương cũ xem app là phần phụ. Khắc phục: định vị lại đề tài (*"Xây dựng hệ thống lập kế hoạch và kiểm soát thay đổi dự án có AI hỗ trợ, gồm ứng dụng di động cho nhóm dự án"*, tên chính thức do sinh viên và GVHD chốt). Nội dung di động trình bày trong báo cáo: lưu token an toàn (Android Keystore), refresh xoay vòng single-flight, push FCM, deep link, offline có đồng bộ và xử lý xung đột, cold start máy chủ; đánh giá riêng bằng SUS, hiệu năng, E2E Maestro.

## 2. Phạm vi

Trọng tâm: app mobile, AI làm rõ yêu cầu và sinh WBS, kiểm soát thay đổi. Cắt khỏi đồ án: iOS, phát hành công khai, upload/bóc tách tài liệu. Rủi ro còn lại: đủ 4 nhóm màn hình mobile vẫn nặng, nên chat và offline xếp cuối với điểm cắt định trước.

## 3a. AI không quyết định

Trong mã, chỉ thành viên đúng vai trò BA/PO/PM mới duyệt được (`approval_service.py`), admin chỉ xem, AI không có đường ghi quyết định; `impact_analyzer.py` chỉ sinh báo cáo. Khắc phục: viết rõ nguyên tắc trong BRD/SRS; thêm mức `MINOR/MODERATE/MAJOR` do PM chốt; CR MAJOR bắt buộc có báo cáo, xác nhận đã đọc, nhận xét, không duyệt nhanh từ thông báo; báo cáo AI gắn nhãn "Khuyến nghị".

## 3b. Rollback

Rollback cũ trong một transaction khôi phục mọi trường (kể cả `status`, `progress`), tạo lại hoặc xóa cứng task, không có xem trước: transaction dài, mất tiến độ thực tế, hỏng tham chiếu. Thay bằng khôi phục có kiểm soát: dry-run, `preview_token` (409 nếu dữ liệu đã đổi), chỉ trường kế hoạch của task còn tồn tại chưa xong, không xóa/tạo lại, giới hạn số thay đổi, có snapshot trước khi khôi phục.

## 4. Đánh giá

E1: 20 kịch bản × 3 lần, chỉ số tự động, chuyên gia chấm mù, so với kế hoạch thủ công, đo thời gian. E2: mức tác động và task bị ảnh hưởng so với chuyên gia. E3: E2E, SUS, hiệu năng, push. E4: kiểm soát thay đổi, khôi phục, phân quyền. "Giảm 80% thời gian" là giả thuyết cần kiểm chứng.
