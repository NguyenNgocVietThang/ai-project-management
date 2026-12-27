# Kế hoạch triển khai điều chỉnh ĐATN

Hồ sơ: [docs/thesis/](../docs/thesis/README.md). **Quy tắc:** mỗi bước trình kế hoạch chi tiết (tệp, migration, API, test) và **chờ chủ dự án xác nhận** trước khi code; đẩy thẳng `main`. Ước lượng tính theo tuần làm việc, chưa gắn hạn nộp (cần chủ dự án cung cấp mốc).

## Các bước

| Bước | Nội dung | Phụ thuộc | Ước lượng | Trạng thái |
|---|---|---|---|---|
| B0 | Hồ sơ điều chỉnh | — | 0,5 | Xong |
| B1, B2 | Mức tác động CR: backend và web | B0 | 1,5 | Xong |
| B3, B4 | Khôi phục có kiểm soát: backend và web | B0 | 1,5 | Xong |
| B5 | Bộ đánh giá E1 ([hướng dẫn chuyên gia](../docs/thesis/e1-expert-kit.md), `backend/scripts/eval/`) | B0 | 1 | Đã chuẩn bị, đã gửi lời mời đầu tiên; chờ rà soát kịch bản để đóng băng |
| B6 | Mobile M1: khung, đăng nhập, thông báo, Việc của tôi, timer | B0 | 2 | Đã triển khai (`666f549`); chờ demo thiết bị và APK `preview` |
| B7 | Mobile M2: FCM, deep link, duyệt CR theo mức tác động (duyệt nhanh chỉ MINOR/MODERATE) | B6, B1 | 1,5 | Chờ |
| B8 | Mobile M3: chat dự án | B6 | 1 | Chờ (điểm cắt 2) |
| B9 | Mobile M4: dashboard, offline timesheet, APK, E2E Maestro | B6 | 1,5 | Chờ (offline là điểm cắt 1) |
| B10 | Chạy E1–E4, phiếu chuyên gia, SUS, thống kê, lưu `docs/thesis/eval-results/` | B5, B7 | 1,5 | Chờ |
| B11 | Chốt tài liệu khớp mã, `graphify update .`, chương đánh giá | tất cả | 0,5 | Chờ |

## Điểm cắt khi trễ tiến độ

1. Offline timesheet (E3 bỏ ca offline). 2. Chat mobile. 3. E1.6 ablation, so sánh 2 model.
**Không cắt:** B1, B3, B5, B6, B7, E1.3–E1.4.

## Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Không đủ 3 chuyên gia hoặc trả phiếu muộn (cao) | Liên hệ sớm, tối đa khoảng 2 giờ/người; LLM-as-judge chỉ để tham khảo và ghi rõ hạn chế |
| Quota AI miễn phí khi chạy 60 lần E1 | Chạy rải nhiều ngày, lưu đầu ra thô, script chạy tiếp được |
| Chưa có Firebase project | Tạo sớm ở B7; đã có chế độ giả lập cho test |
| Khối lượng mobile lớn (cao) | Làm M1, M2 trước; dùng điểm cắt |
