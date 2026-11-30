# B5 · Đánh giá kế hoạch dự án do AI tạo

**Trạng thái** Bộ chuẩn bị cho E1. Chưa có số liệu trên provider thật hay phiếu chấm thực tế. Điều phối viên cần mời một người duyệt bộ tình huống trước khi đóng băng, rồi mời đủ 3–5 PM, BA hoặc tech lead có ít nhất hai năm kinh nghiệm để chấm mù.

## Gửi lời mời

**Tiêu đề thư** Mời anh/chị phản biện bộ kế hoạch dự án phần mềm cho đồ án

Chào anh/chị,

Em đang đánh giá khả năng lập kế hoạch của một hệ thống quản lý dự án. Em muốn mời anh/chị chấm 12 kế hoạch ẩn danh qua bảng WBS, ước lượng và quan hệ phụ thuộc. Mỗi kế hoạch đi kèm hồ sơ yêu cầu và sáu tiêu chí chấm. Tổng thời gian dự kiến khoảng hai giờ, có thể chia hai buổi.

Nếu thuận tiện, anh/chị cho em biết vai trò hiện tại, số năm kinh nghiệm và khoảng thời gian có thể tham gia được không ạ? Em cũng cần một người đọc trước 20 tình huống để phát hiện yêu cầu mơ hồ hoặc thiếu thực tế. Anh/chị có thể chọn một trong hai việc. Trong báo cáo, em chỉ ghi mã người tham gia, vai trò và thâm niên. Em sẽ gửi bộ tài liệu và thống nhất hạn trả phiếu sau khi anh/chị đồng ý.

Em cảm ơn anh/chị.

Điều phối viên lưu tên và địa chỉ liên hệ riêng ngoài Git. Ghi mã, vai trò, số năm, ngày mời, phản hồi, lịch nhận/trả và đồng ý trích dẫn ẩn danh. Người lập một kế hoạch tham chiếu không chấm chính kế hoạch đó. Nếu chưa đủ chuyên gia, ghi số thực tham gia và tác động lên kết luận.

## Rà soát và đóng băng

Mỗi JSON trong `backend/tests/fixtures/eval/scenarios` là một tình huống. Năm nhóm, mỗi nhóm có bốn thời hạn 1/3/6/12 tháng. Sáu mã lập thủ công là E1-01, 04, 06, 11, 15 và 20. Chia từng hồ sơ cho người lập bằng Excel hoặc MS Project, bấm giờ từ khi đọc hồ sơ tới khi hoàn tất WBS. Dùng giờ công cho task và giờ đường găng theo phụ thuộc finish-to-start, với cùng giả định một người làm tuần tự mỗi task, không san bằng tài nguyên.

Người duyệt ghi riêng theo mã tình huống các điểm thiếu thực tế, nhãn buộc có/cấm, đề xuất, quyết định cuối. Kiểm tra các mục `null` là chủ ý bỏ qua. Nhãn cấm chỉ nêu ví dụ đại diện cho mục bỏ qua. Sau khi chốt và trước khi gọi model, lưu bảng băm bằng PowerShell từ gốc repo:

```powershell
Get-FileHash backend/tests/fixtures/eval/scenarios/*.json -Algorithm SHA256 | Select-Object Path, Hash | Export-Csv E1-freeze.csv -NoTypeInformation
```

## Thu kết quả và tính điểm

1. Dùng tài khoản đánh giá có quyền tạo dự án trong môi trường dành cho E1. Mỗi lần chạy cần một brief riêng vì job thành công sẽ tiêu thụ brief. Tạo bằng `POST /api/v1/requirement-briefs` với `idea`, nhập bảy mục qua `PATCH /api/v1/requirement-briefs/{id}/items/{key}` với `{"status":"clear","value":"…"}` (giá trị null dùng `{"status":"skipped"}`), rồi `POST /api/v1/requirement-briefs/{id}/finalize`. Không đưa nhãn, đáp án chấm hay kế hoạch thủ công vào prompt. Bộ `answers` dùng riêng cho thử nghiệm hỏi đáp E1.6.
2. Lập manifest JSON ánh xạ mã sang ID brief theo thứ tự chạy, ví dụ `{"E1-01":[101,102,103]}` với ID thay bằng số thật. Pilot có thể dùng một lần. Đợt chính cần đủ 20 × 3. Cung cấp token bằng biến môi trường `E1_API_TOKEN`. Dùng đúng phiên bản prompt/backend đang phục vụ và cấu hình model thực tế. Một thư mục đầu ra ứng với một cấu hình và một người chạy.
3. Từ thư mục backend chạy các lệnh sau, thay tham số theo môi trường. Chỉ chạy provider thật ở đợt pilot/chính đã thống nhất. Lỗi mạng hoặc hết thời gian chờ có thể chạy lại cùng lệnh và thư mục. Khi gián đoạn, thời gian quan sát có thể gồm cả khoảng dừng, cần đối chiếu timestamp phía server hoặc loại khỏi phân tích độ trễ và ghi lý do. Giữ nguyên job FAILED.

```text
python scripts/eval/run_plan_eval.py --api http://localhost:8000/api/v1 --manifest manifest.json --scenarios tests/fixtures/eval/scenarios --output raw --provider PROVIDER --model MODEL --prompt-commit SHA --parameters "{}"
python scripts/eval/plan_metrics.py raw tests/fixtures/eval/scenarios ../docs/thesis/eval-results --references references.json
```

4. `references.json` có dạng `{"E1-01":{"hours":120,"critical_path_hours":80}}`; số trên chỉ minh họa. Bỏ tham số nếu chưa có kế hoạch thủ công. API job hiện không xuất token; trường null biểu thị thiếu quan sát. Nếu provider xuất token theo request, đối chiếu theo job ID và bổ sung số thực trước phân tích. Lưu nguồn của phép đối chiếu.
5. CSV theo lần chạy lưu M1, M2/M3 sơ bộ, M4, M7. CSV ổn định lưu M5 theo tình huống. CSV tổng hợp lưu M1, M4, M6. Độ sâu WBS tính từ phase = 1 đến task = 2 theo hợp đồng hiện tại. M5 chỉ tính khi có ba kết quả hợp lệ. Ghi số mẫu có dữ liệu khi báo cáo mỗi chỉ số.
6. Người duyệt đối chiếu **tất cả** nhãn với tất cả task, kể cả khi không có kết quả so khớp từ khóa. Lưu theo mã run, nhãn, tên task, bắt buộc/cấm, xác nhận, mức nghiêm trọng và lý do. M2 cuối = số nhãn bắt buộc có task đã xác nhận / tổng nhãn bắt buộc. M3 cuối đếm số task cấm phân biệt, ghi riêng vi phạm nghiêm trọng. Không diễn giải điểm từ khóa là điểm đã duyệt.

## Phiếu chấm mù

Điều phối viên lấy lần AI đầu tiên và bản thủ công từ mỗi tình huống đã chọn. Chuẩn hóa thành bảng giống nhau gồm phase, task, giờ và tiền nhiệm. Xóa tên tác giả, nguồn, kiểu chữ và phương ngữ nhận diện từ metadata. Gán mã ngẫu nhiên cho từng phương án và xáo thứ tự riêng cho từng người. Giữ bảng giải mã riêng; chỉ mở sau khi khóa phiếu. Gửi cùng brief đã chốt.

Người chấm ghi **một dòng mỗi mã** trong [phiếu chấm](./e1-expert-form.csv). Mỗi tiêu chí chấm 1–5. Điểm 3 là mức giữa mô tả dưới đây; dùng 2 hoặc 4 nếu nằm giữa hai mốc liền kề. Nếu thiếu dữ liệu để chấm, để trống và ghi nguyên nhân.

| Tiêu chí | 1 | 3 | 5 |
|---|---|---|---|
| R1 Độ phủ | Thiếu nhiều hạng mục chính | Đủ phần lõi, còn thiếu một hạng mục | Đủ mọi hạng mục chính |
| R2 Phân rã | Sai cấp, khó giao việc | Cấu trúc dùng được, một số task quá lớn | Đúng cấp, task dễ giao và kiểm tra |
| R3 Phụ thuộc | Thứ tự sai nghiêm trọng | Phần chính hợp lý, cần sửa một số liên kết | Đúng logic, không thừa |
| R4 Thời lượng | Phi thực tế | Một số task phải ước lượng lại | Sát thực tế theo nguồn lực trong brief |
| R5 Khả thi | Không thể triển khai | Khả thi sau điều chỉnh đáng kể | Có thể triển khai với nguồn lực đã nêu |
| R6 Sẵn sàng | Phải làm lại trên 50% | Phải sửa khoảng một phần ba | Sửa dưới 10% |

Với mỗi phương án, ghi lỗi điển hình và việc cần sửa đầu tiên. Đối với phép đo thời gian riêng, ghi phút hỏi đáp, sinh, rà soát/sửa đến khi có thể dùng và thời gian lập thủ công cho ít nhất ba tình huống. Giữ tách biệt thời gian chấm mù với thời gian sửa. Phân tích và ngưỡng tham chiếu theo [thiết kế E1](./evaluation-plan.md).
