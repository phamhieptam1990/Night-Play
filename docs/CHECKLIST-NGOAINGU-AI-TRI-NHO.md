# Checklist: AI nhớ người học + chủ động + cảm xúc — kế hoạch: docs/PLAN-NGOAINGU-AI-TRI-NHO-CAM-XUC.md
Ký hiệu: `[x]` xong · `[ ]` chưa · `[~]` đang làm · Cập nhật 2026-12-05

## Đã chốt với chủ site
- [x] Bộ nhớ lưu trên server theo tài khoản (xuyên thiết bị)
- [x] Vẽ thêm biểu cảm khuôn mặt (cần duyệt hình)

## A. Nền
- [x] Migration 013 `ng_memory` + server/ng-memory.js + route GET/DELETE /api/ngai/memory — đã thử logic + route bằng DB giả (40 kiểm: nhận bản máy khi DB trống, không tin client khi đã có, xoá thật, hết gói → 401). Còn: chạy migration trên DB THẬT (xem mục cuối)
- [x] Gộp bộ nhớ khi /report thành công (chỉ 13+ có gói); khối <learner_memory> (không cache) trong prompt; khách/dưới 13 dùng bản trên máy do client gửi (server lọc lại). Thử thật: AI nhắc "last time you did day off" tự nhiên
- [x] Trường `mood` ở lượt (schema enum + prompt + validator ép về danh sách; stream mang qua `done`) + bộ thử `scripts/ngoaingu/test-ng-memory.js`. Thử thật: happy / proud / sympathetic đúng ngữ cảnh
- [x] Mở đầu chủ động từ bộ nhớ (2026-12-05): chỉ khi có bộ nhớ + trò chuyện tự do → 1 lượt LLM (đi qua hạn mức/ngân sách như lượt thường, không tip/switch); chưa có bộ nhớ hoặc vào tình huống cụ thể → câu chào có sẵn (0 đồng); AI lỗi → lui về câu có sẵn. Bộ thử 32 kiểm. Thử thật: "Hi again! … Last time we practised asking for a day off, and you learned "deadline"…"

- [x] Đồng bộ lai (2026-12-05): `rp-memory.js` lưu `ng-rp-mem`; đầu phiên người 13+ có gói kéo server MỘT lần (thanh tiến độ màn chào); mỗi lượt gửi bản gọn (~660 B); server ưu tiên bản client, không đọc DB mỗi lượt; /report trả hồ sơ mới (13+ có gói: gộp vào DB gốc; khách/dưới 13: gộp không lưu) → trình duyệt lưu. Thử đầu-cuối: phiên 1 → ng-rp-mem 690 B → phiên 2 gửi memory 659 B. Bộ thử 27 kiểm.
- [ ] Chạy migration 013 trên DB thật + thử route GET/DELETE bằng gói AI dev (`npm run pass:dev`)

## B. Cảm giác "liền"
- [x] Gật đầu tức thì + tiếng đệm ngắn có sẵn theo cảm xúc nội dung (rp-react.js; cờ `reacted` → AI khỏi lặp). Thử thật: tiếng đệm phát 5 ms sau khi gửi
- [x] Cảm xúc → dáng/nét mặt/quầng bằng CSS trên các nhóm SVG có sẵn (rp-mood.css, window.RpMascot.setMood) + nhịp im lặng 9 s (rp-idle.js, tối đa 2 lần). Thử thật: proud/sympathetic áp dụng; im 11 s → "Take your time, I'm here." Lỗi bắt được lúc thử: clearTimeout "Illegal invocation" (đã sửa)

## C. Hình
- [ ] 8 biểu cảm × 9 linh vật (gen-rp-mascot.js) + trang review, chờ duyệt

## D. Hoàn thiện
- [x] "Quên tất cả" (2 bước) + tải bản sao + xem "AI nhớ gì" ở menu ⋯ (rp-memui.js); mục Quyền riêng tư VI/EN trong privacy.html + dựng lại legal/*.pdf; bản trên máy được nhận vào server lần đầu có gói
- [ ] Đo firstMs / quay lại phiên 2 / chi phí; kiểm Safari iOS

## Việc dở ngoài phạm vi này (từ phiên 2026-12-05, chưa commit)
- [ ] Commit + push gói: popup tuổi → màn chào (vòng tiến độ, cổng bắt đầu), 13+ bỏ lọc + prompt riêng, sửa lỗi `switch`, bỏ chữ trạng thái/micro, tông màu nền (phụ đề/sóng/micro), sw v857
- [ ] Đo tương phản 9 cảnh; kiểm EN/giao diện tối
- [ ] Nối giọng thật (Kokoro/VieNeu) — chờ chủ site nghe mẫu (scratchpad/vieneu/*.wav) và chọn VPS
