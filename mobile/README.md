# Ứng dụng Android quản lý công việc

Ứng dụng cho thành viên dự án dùng chung API với web. Thư mục này quản lý riêng mã nguồn, dependency và cấu hình Expo. Các lệnh dưới đây chạy từ `mobile/` bằng PowerShell với Node 24 và npm.

## Chạy môi trường phát triển

```powershell
npm ci
npm run generate:api
Copy-Item .env.example .env.local
npm run start
```

Đặt `EXPO_PUBLIC_API_URL` trong `.env.local` thành URL backend có hậu tố `/api/v1`. Dùng HTTPS cho máy chủ từ xa. Biến `EXPO_PUBLIC_*` được đóng gói vào app, chỉ đặt thông tin công khai ở đây.

## Demo sau bằng Android Studio

1. Trong SDK Manager, chuẩn bị Android Emulator, Platform Tools và một system image Android có Google Play. Trong Device Manager, tạo máy ảo Pixel rồi khởi động tới màn hình chính.
2. Với backend dev trên máy Windows ở cổng 8000, giữ URL mẫu `http://10.0.2.2:8000/api/v1`. Địa chỉ này trỏ về máy chủ của emulator. Có thể mở đường dẫn `/api/v1/app/config` trong trình duyệt emulator để kiểm tra kết nối trước khi đăng nhập. Nếu môi trường backend có khóa `SEED_ADMIN_*`, chạy backend với bản sao `.env` đã lọc các khóa này trong thư mục làm việc tạm, giữ nguyên tệp gốc.
3. Kiểm tra máy ảo xuất hiện trong `adb devices`. Dùng Expo Go cho Android tương thích SDK 56 rồi chạy `npm run android`. Chờ Metro nạp bản phát triển. Sau khi thay URL hãy khởi động lại Metro. Với backend Render Free, đợi màn hình đánh thức máy chủ hoặc dùng nút thử lại khi kết nối thất bại.
4. Đăng nhập bằng tài khoản Member đã có task. Đóng và mở lại để kiểm tra khôi phục phiên. Mở thông báo, đánh dấu đã đọc và kiểm tra số chưa đọc. Vào Việc của tôi, mở chi tiết và đổi trạng thái.
5. Bật bộ đếm trên web, mở Nhật ký công việc trên Android và bấm **Cập nhật bộ đếm và nhật ký**. Xác nhận Android hiển thị bộ đếm đang chạy, rồi dừng từ Android. Kiểm tra thời điểm, thời lượng và số bản ghi trên web. Lặp lại theo chiều ngược lại (bật trên Android, dừng trên web, cập nhật trên Android). Tạo một bản ghi thủ công và kiểm tra bản ghi trên cả hai bên.
6. Đổi ngôn ngữ và giao diện rồi mở lại app để kiểm tra cài đặt được lưu. Đăng xuất, đóng và mở lại app; ứng dụng phải yêu cầu đăng nhập lại.

Profile `preview` trong `eas.json` xuất APK phân phối nội bộ. Khi có tài khoản và thông tin ký EAS, đặt URL backend HTTPS mà emulator truy cập được trong môi trường build, chọn profile này cho Android rồi cài APK bằng `adb install -r duong-dan.apk`. Chạy lại kịch bản trên với Metro đã tắt để nghiệm thu bản độc lập. Bundle JavaScript và test Jest chỉ xác nhận từng phần của quy trình này.

## Hợp đồng API và kiểm thử

```powershell
npm run generate:api
npm run lint
npm run type-check
npm test
npm run bundle:android
```

Lệnh sinh kiểu đọc `openapi/openapi.json` và ghi `src/api/generated.ts`. Khi backend đổi hợp đồng, xuất lại snapshot bằng `backend/scripts/export_openapi.py` trước khi sinh kiểu. CI đối chiếu kết quả sinh kiểu với Git và chạy các kiểm tra mobile. Bundle Android dùng Metro để kiểm tra mã và tài nguyên đóng gói.

Access token chỉ tồn tại trong bộ nhớ. Refresh token nằm trong SecureStore. Các request nhận 401 cùng phiên dùng chung một lần refresh. Trong lúc đăng xuất, app chặn các yêu cầu nghiệp vụ mới nhưng vẫn thử thu hồi token nếu SecureStore gặp lỗi; lỗi đăng xuất được hiển thị để người dùng biết. Giai đoạn này dùng thông báo trong app, chưa có FCM.

## Kết quả kiểm tra B6

Trên Windows tại `666f549`, lệnh sinh kiểu OpenAPI, lint, TypeScript và 46 test Jest (3 bộ) đều đạt. Expo xuất được bundle Hermes Android ngoại tuyến; đây là bundle JavaScript, chưa phải APK. `adb devices -l` không thấy thiết bị và máy chưa có emulator. Các bước demo với backend thực và cài/chạy APK `preview` vẫn chờ nghiệm thu; chưa chạy EAS Build. Xem [nhật ký B6](../tasks/progress.md#android---giai-đoạn-1-b6).
