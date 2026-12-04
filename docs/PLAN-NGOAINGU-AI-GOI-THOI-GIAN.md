# Gói AI Ngoại Ngữ theo thời gian mỗi ngày (chốt 2026-12-04)

Quyết định: **gói AI riêng** (tách khỏi Night Pass game, như Học Vui Plus), 3 bậc **30 phút / 60 phút / 2 tiếng mỗi ngày**; chưa trả tiền: **10 phút/ngày**.

## Đã làm
- [x] Client đếm phút AI/ngày trong cuộc gọi: `landing/ngoaingu/js/rp/rp-limit.js` (`minutes()`, `remaining()`, `add()`, `setMinutes(30|60|120)`); hết giờ → báo, đợi linh vật nói xong rồi ra báo cáo, sau đó luyện bằng kịch bản có sẵn.
- [x] Menu ⋯ hiện "Còn N phút AI hôm nay".
- [x] Server `server/roleplay.js`: bỏ trần 3 phiên/ngày; thay bằng trần lượt/ngày/IP = phút × `ROLEPLAY_TURNS_PER_MIN` (mặc định 2). Miễn phí `ROLEPLAY_FREE_MINUTES` (10). Gói trả phí truyền `opts.minutesOf(headers)`.

## Còn lại (cần chốt giá + chu kỳ)
- [x] Chu kỳ mua: **tháng và năm** (chốt 2026-12-04) → 6 mã gói: `ngai30_month`, `ngai30_year`, `ngai60_month`, `ngai60_year`, `ngai120_month`, `ngai120_year`.
- [x] Giá (chủ site chọn mức "trung bình"): tháng 79k / 129k / 199k, năm 790k / 1.290k / 1.990k. Sửa ở bảng `PLANS_NGAI` trong `server/ngai.js`.
- [x] `server/ngai.js` + migration `012_ngai_pass.sql` (bảng `ng_passes`, mở rộng ràng buộc `orders`), đơn `product=ngai`, token `a:"ngai"`, `GET /api/pass?product=ngai`, `GET /api/ngai/plans`; công tắc `NGAI=on` (mặc định TẮT). Nối vào `server/app.js` (đơn, webhook, poll đơn, pass).
- [x] `opts.minutesOf` của roleplay nối với `ngai.minutesOf` (token → 30/60/120, không gói → 10). Bộ thử: `node scripts/ngoaingu/test-ngai.js` (12 ca).
- [ ] Chạy migration 012 trên DB rồi mới bật `NGAI=on`.
- [x] Client gửi token `a:"ngai"` kèm mỗi lượt AI (`rp-pass.js` → `rp-api.js`); phút hiển thị theo gói (`rp-limit.js`).
- [x] Trang mua `landing/ngoaingu/goi-ai/` giống Night Pass (tháng/năm × 30/60/120, QR VietQR, poll đơn); menu ⋯ có "Mua thêm phút AI".
- [ ] Khôi phục gói bằng email trên thiết bị mới (Night Pass có `/api/restore`, gói AI chưa có).
- [ ] Thêm trang `goi-ai` vào `sw.js`/sitemap nếu cần; bump `sw.js` khi deploy.
- [ ] Trang mua gói AI + gọi `setMinutes()` sau khi xác nhận.
- [ ] Nâng `ROLEPLAY_DAILY_CAP`, đặt hạn mức chi tiêu ở Anthropic Console.
- [ ] Thử đầu-cuối với khoá thật (stream, độ trễ, hết giờ giữa chừng).
