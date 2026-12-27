# Thiết kế kiểm soát thay đổi (KH-CR, KH-VER)

Trạng thái: §2 và §3 đã triển khai (backend và web).

## 1. Nguyên tắc

| # | Nguyên tắc | Cách bảo đảm |
|---|---|---|
| P1 | AI chỉ tư vấn | AI không có đường ghi vào `approvals`; quyết định chỉ qua API duyệt của người dùng đúng vai trò |
| P2 | AI không tự áp dụng vào kế hoạch | Kết quả AI chỉ lưu dạng đề xuất |
| P3 | Thay đổi càng lớn, kiểm soát càng chặt | Ràng buộc theo mức (§2.3) |
| P4 | Mọi quyết định truy vết được | Audit log ghi người, vai trò, mức tại thời điểm quyết định, báo cáo đã đọc |
| P5 | Thao tác khó đảo ngược phải xem trước | Khôi phục bắt buộc dry-run (§3) |

## 2. Mức tác động CR

### 2.1 Mức

| Mức | Ý nghĩa | Quy tắc dự phòng khi AI không trả mức hợp lệ |
|---|---|---|
| `MINOR` | Không đổi đường găng, ngân sách không đáng kể | trễ <= 2 ngày, không task găng, chi phí <= 2% |
| `MODERATE` | Ảnh hưởng một phần lịch hoặc nguồn lực | còn lại |
| `MAJOR` | Đổi phạm vi chính, đường găng/mốc, chi phí hoặc thời gian lớn | trễ >= 10 ngày hoặc >= 10% thời lượng hoặc chi phí >= 10% hoặc đổi milestone |

### 2.2 Ai đặt mức

1. Người tạo CR đề xuất (mặc định `MODERATE`).
2. AI trả `suggested_impact_level` kèm lý do, hệ thống không tự đổi.
3. PM chốt trước bước BA; hạ từ MAJOR bắt buộc nêu lý do và ghi audit.
4. Mức lưu cùng từng quyết định; đổi mức giữa chừng thì mở lại các bước đã duyệt ở mức thấp hơn.

### 2.3 Ràng buộc theo mức

| Ràng buộc | MINOR | MODERATE | MAJOR |
|---|---|---|---|
| Chuỗi duyệt | BA -> PO -> PM | BA -> PO -> PM | BA -> PO -> PM |
| Báo cáo tác động AI | Tùy chọn | Khuyến nghị (UI nhắc) | Bắt buộc trước bước đầu |
| Báo cáo đổi sau khi đã đọc | — | — | Chặn duyệt đến khi xác nhận revision mới |
| AI lỗi hoặc hết quota | — | — | PM nhập đánh giá thủ công (`MANUAL`) |
| Xác nhận đã đọc và nhận xét khi duyệt | Không | Không | Bắt buộc |
| Lý do khi từ chối | Bắt buộc | Bắt buộc | Bắt buộc |
| Duyệt nhanh từ thông báo mobile | Cho phép | Cho phép | Không |

Cổng duyệt G1–G4 trong `approval_service.py` trả 422: `impact_level_unconfirmed`, `impact_report_required`, `impact_report_changed`, `acknowledgement_required`, `comment_required`; hạ mức MAJOR thiếu lý do: `reason_required`. Người duyệt xác nhận theo `impact_reports.revision` (tăng mỗi lần ghi đè); CR không sửa được sau khi tạo.

### 2.4 Giao diện

Huy hiệu mức trên danh sách và chi tiết; báo cáo AI có nhãn "Khuyến nghị – không có giá trị quyết định", model và thời điểm; nút Duyệt CR MAJOR chỉ bật khi đã tick đã đọc và nhập nhận xét.

## 3. Khôi phục phiên bản có kiểm soát

### 3.1 Phạm vi khôi phục

| Đối tượng | Quy tắc |
|---|---|
| Task | Chỉ `start_date`, `due_date`, `estimated_hours` |
| Task đã xóa sau snapshot | Không tạo lại, chỉ cảnh báo |
| Task mới sau snapshot | Giữ nguyên, chỉ cảnh báo |
| Task `DONE` hoặc có `actual_start` | Bỏ qua, cảnh báo |
| Dependency | Thêm/xóa/sửa `lag` chỉ giữa task còn tồn tại, không tạo chu trình |
| Phase/Sprint/Milestone | Chỉ ngày của thực thể còn tồn tại (Epic chưa có trường ngày) |
| Trước và sau | Snapshot "trước khi khôi phục", tính lại CPM |

### 3.2 Luồng hai bước

1. `POST /projects/{id}/versions/{vid}/restore-preview` (PM): không ghi, trả `changes`, `skipped` kèm lý do, `preview_token` (HMAC trạng thái, hạn 10 phút).
2. `POST .../restore` với token: trạng thái đã đổi thì 409 `preview_outdated`; vượt `RESTORE_MAX_CHANGES` thì 422; áp đúng tập đã xem trước trong một transaction ngắn, ghi audit.

Endpoint rollback cũ đã gỡ (404).

### 3.3 Vì sao rủi ro thấp hơn

Không tạo/xóa task nên không vỡ tham chiếu; không chạm `status`, `progress`, worklog; transaction ngắn; điều PM thấy đúng là điều được áp dụng; vẫn đảo ngược được.

### 3.4 Kiểm thử bắt buộc (E4)

Preview khớp kết quả áp dụng; dữ liệu đổi giữa hai bước cho 409; hai PM khôi phục đồng thời; task DONE không đổi; dependency tạo chu trình bị bỏ qua; vượt giới hạn cho 422; lỗi giữa chừng không để lại thay đổi dở; khôi phục ngược được.
