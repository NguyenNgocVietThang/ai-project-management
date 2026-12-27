# App Android

Expo, dùng chung API với web. Lệnh chạy trong `mobile/` bằng PowerShell, Node 24. Lộ trình: [ANDROID_ROADMAP.md](../docs/mobile/ANDROID_ROADMAP.md).

## Chạy phát triển

```powershell
npm ci
npm run generate:api
Copy-Item .env.example .env.local
npm run start
```

`EXPO_PUBLIC_API_URL` phải có hậu tố `/api/v1`; máy chủ từ xa dùng HTTPS. Biến `EXPO_PUBLIC_*` bị đóng gói vào app, chỉ đặt thông tin công khai.

## Demo bằng emulator

1. Android Studio: cài Emulator, Platform Tools, system image có Google Play; tạo máy ảo Pixel.
2. Backend cục bộ cổng 8000: giữ URL `http://10.0.2.2:8000/api/v1`; kiểm tra bằng `/api/v1/app/config` trong trình duyệt máy ảo.
3. `adb devices` thấy máy ảo thì chạy `npm run android` (Expo Go tương thích SDK 56). Đổi URL thì khởi động lại Metro.
4. Kịch bản: đăng nhập tài khoản Member có task; đóng mở lại (khôi phục phiên); đọc thông báo; đổi trạng thái task; bật timer trên web rồi dừng trên app (và ngược lại) bằng nút **Cập nhật bộ đếm và nhật ký**, đối chiếu thời lượng; ghi worklog thủ công; đổi ngôn ngữ/giao diện; đăng xuất và mở lại phải yêu cầu đăng nhập.

APK: profile `preview` trong `eas.json` (cần tài khoản EAS và URL HTTPS), cài bằng `adb install -r duong-dan.apk`, chạy lại kịch bản khi đã tắt Metro.

## Kiểm thử

```powershell
npm run generate:api
npm run lint
npm run type-check
npm test
npm run bundle:android
```

Backend đổi hợp đồng thì chạy `backend/scripts/export_openapi.py` trước `generate:api`; CI đối chiếu kết quả với Git. Trạng thái: các kiểm tra trên đạt tại `666f549` (46 test Jest); chưa nghiệm thu trên thiết bị/emulator, chưa build APK, chưa có FCM.
