# Checklist app mobile

## 0. Chuẩn bị (việc của bạn)
- [ ] Đăng ký Apple Developer (99 USD/năm; cá nhân hay công ty — công ty cần số D-U-N-S, mất ~1–2 tuần)
- [ ] Đăng ký Google Play Console (25 USD; tài khoản cá nhân mới phải chạy closed test 12 người × 14 ngày trước khi lên production)
- [ ] Cài Xcode đầy đủ (App Store)
- [ ] Chốt danh sách app + tên + bundle id (vd vn.xxx.hocvui)
- [ ] Duyệt cách tách app ở PLAN-APP-MOBILE.md

## 1. Khung Capacitor (app thử: Ngoại Ngữ AI)
- [ ] Cài @capacitor/core, cli, android, ios
- [ ] apps/ngoaingu/capacitor.config.ts
- [ ] scripts/app/build-web.js + sync.js
- [ ] Chạy được trên emulator Android
- [ ] Xử lý sw.js, CORS, cookie đăng nhập ở origin capacitor://localhost
- [ ] Safe-area, khóa xoay, status bar

## 2. Native
- [ ] Quyền micro (Info.plist + AndroidManifest) cho Whisper STT
- [ ] Kiểm tra audio unlock WKWebView
- [ ] Push (FCM/APNs), share, haptics
- [ ] Đo fps trên iPhone thật

## 3. Thanh toán
- [ ] RevenueCat + sản phẩm IAP/Play Billing
- [ ] Endpoint xác thực biên lai ở server/ → mở Night Pass
- [ ] Sign in with Apple
- [ ] Nút xóa tài khoản
- [ ] Ẩn thanh toán web trong app

## 4. Tuân thủ
- [ ] Kids/Families: parental gate, không ads/tracker
- [ ] Data Safety + Privacy Labels
- [ ] Khai báo AI/giọng nói

## 5. Phát hành
- [ ] Android: AAB → Internal → Production
- [ ] iOS: TestFlight → App Store
- [ ] Ảnh store, mô tả, icon 1024

## 6. Mở rộng sang Học Vui, Pop Play, Cozy
- [ ] Học Vui  - [ ] Pop Play  - [ ] Cozy & Night Play
