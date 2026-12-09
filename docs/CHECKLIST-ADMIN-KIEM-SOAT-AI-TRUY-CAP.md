# Checklist: admin kiểm soát truy cập Học Vui / Ngoại Ngữ + AI theo tài khoản (2026-12-09)

Trạng thái: làm xong + thử trên máy, CHƯA commit, CHƯA deploy, migration 019 CHƯA chạy ở production.

- [x] Migration `server/db/migrations/019_ng_ai_ctrl.sql`: `ng_ai_usage` (lượt/ngày/tài khoản), `ng_ai_ctrl` (chặn, đè phút, ghi chú). Đã chạy trên DB dev.
- [x] `server/ng-ai-ctrl.js`: `check(uid)` (cache 20 s, lỗi/thiếu bảng = không chặn ai), `record(uid, turns|stt|blocked)`, API admin `GET /api/admin/ng-ai`, `POST /api/admin/ng-ai/user` (theo email hoặc mã).
- [x] `server/admin-sites.js`: `GET /api/admin/sites?days=` (lượt mở trang theo site + lượt AI mỗi ngày).
- [x] Nối vào `server/roleplay.js` (cổng ngày: chặn → 403 `blocked`; đè phút; ghi sổ) và `server/roleplay-stt.js` (chặn + ghi sổ nghe). Dây ở `server/app.js`.
- [x] Đếm truy cập: `shared/track-site.js` (data-site) + `scripts/ngoaingu/tpl*.html` (site `ngoaingu`, đã build lại) + `learn/index.html` (site `learn`); `SITES` ở app.js thêm `learn`, `ngoaingu`.
- [x] Admin UI: tab "AI & Truy cập" (`admin/ng-ai.js`, `admin/ng-ai.css`, 5 chỗ nhỏ ở `admin/index.html`): thẻ theo site, KPI AI, biểu đồ lượt AI/ngày, bảng tài khoản (tìm, sắp xếp, lọc bị chặn; chặn / đè phút / ghi chú), form theo email. Đã chụp ảnh 390/1280 sáng/tối.
- [x] Phía người học: lỗi `blocked` → chế độ cơ bản + câu nói rõ (`rp.noAiBlocked` vi/en, try-main.js, rp-chat.js).
- [x] Test: `node scripts/ngoaingu/test-ng-ai-ctrl.js` (14 ca ✓); test-ngai, test-roleplay, test-rp-fast, test-ng-free ✓; check-i18n ✓.
- [ ] Deploy: chạy migration 019 ở production TRƯỚC (cần chủ site đồng ý), bump sw.js (landing/learn đổi), commit + push theo lệnh "deploy".
- [ ] Việc có thể làm tiếp: đếm thêm trang con Học Vui (`learn/lop`, `khu-cho`…; hiện chỉ trang chủ `/learn/`); ghi token/chi phí theo tài khoản (hiện đếm lượt); công tắc tắt AI toàn site; nhật ký thao tác admin (`admin_actions`); tài khoản chưa đăng nhập không có sổ riêng.

Ghi chú: `scripts/ngoaingu/test-rp-daycap.js` đang đỏ 1 ca TRƯỚC khi sửa (kỳ vọng 2 lượt/phút nhưng mặc định hiện là 5) — không do thay đổi này.
