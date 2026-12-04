# Checklist: trang "Học thử ngay" (AI nhập vai) — kế hoạch: docs/PLAN-NGOAINGU-HOC-THU-AI-NHAP-VAI.md
Ký hiệu: `[x]` xong · `[ ]` chưa · `[~]` đang làm

## GĐ0 Chuẩn bị
- [x] Chốt hướng: Claude (Anthropic), khoá chỉ ở server (env ANTHROPIC_API_KEY); lượt thoại Haiku, báo cáo mô hình mạnh hơn
- [ ] CHỦ SITE: đặt ANTHROPIC_API_KEY ở Secret của Worker; không có khoá → trang tự chạy chế độ kịch bản

## GĐ1 Khung + kịch bản (không cần AI)
- [x] scripts/ngoaingu/tpl-try.html + build.js + i18n vi/en (page + js)
- [x] Màn chọn trình độ / bối cảnh (chỉ EN; data/roleplay/scenarios.json, 8 bối cảnh an toàn cho trẻ)
- [x] Màn chat; dự phòng bằng kịch bản có sẵn (plan/roleplay.js)
- [x] Màn kết quả
- [x] Đổi các nút "Học thử ngay" từ sap-ra-mat sang trang mới; sitemap
- [x] Ảnh: VI/EN × sáng/tối × 390/1280 đã xem, không tràn ngang

## GĐ2 AI nhập vai
- [x] server/roleplay.js: /api/roleplay/turn + /report, rate-limit, công tắc ROLEPLAY_ENABLED, lọc vào/ra
- [x] js/rp/rp-api.js, hội thoại AI, thẻ "nói tự nhiên hơn", báo cáo cuối phiên
- [ ] Thử với khoá thật (chủ site), bộ thử hội thoại đối kháng

## GĐ3 Hoàn thiện
- [x] Micro (bong bóng) + gõ chữ, nút gợi ý / nghe lại / dịch
- [x] Giới hạn 3 phiên/ngày/thiết bị + CTA
- [ ] Quét chuỗi cấm (Hala…) = 0, check-i18n, kiểm số dòng tệp
