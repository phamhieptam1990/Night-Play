# Checklist: SEO + chia sẻ cho Học Vui Ngoại Ngữ (bắt đầu 2026-12-09)

Mục tiêu: nhiều người biết đến và ghé thăm. Ba việc làm trong code (user duyệt "làm cả 3").

- [x] 1. robots.txt: mở bot tìm kiếm/trợ lý AI (OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Claude-User), chỉ chặn bot huấn luyện/cào (GPTBot, CCBot, ClaudeBot, anthropic-ai, Google-Extended, Bytespider, Applebot-Extended, Ahrefs, Semrush).
- [x] 2a. Ảnh OG 1200x630 cho Ngoại Ngữ (vi + en), sinh bằng scripts/ngoaingu/gen-og.js (Chrome thật), lưu landing/ngoaingu/assets/og/.
- [x] 2b. Thẻ og:image + twitter:card trong mọi tệp mẫu scripts/ngoaingu/tpl*.html.
- [x] 2c. JSON-LD: WebSite + Organization (trang chủ), BreadcrumbList (mọi trang con), FAQPage (mục Hỏi đáp trang chủ), Course/LearningResource (Lộ trình, Từ vựng, Chứng chỉ), EducationalOrganization.
- [ ] 3. Thẻ chia sẻ kết quả (js/rp/rp-share.js): vẽ canvas 1080x1350 (điểm, nhận xét, tình huống, linh vật theo bạn đã chọn, địa chỉ site); Web Share API (có file) → fallback tải ảnh + chép link; nút ở màn kết quả (rp-report.js); chuỗi i18n vi/en; CHỈ gồm điểm + tình huống, không gồm lời người học nói.
- [ ] 4. Kiểm bằng Chrome thật + xem ảnh; build; check-i18n; sw bump; báo user (chưa deploy tới khi user nói).

Không làm trong lần này (đề xuất sau): trang tĩnh cho từng từ/chủ đề, blog, Search Console (cần user đăng ký), theo dõi sự kiện phễu.

## Cập nhật phạm vi toàn repo + hộp phản hồi
- [x] scripts/seo-pages.js: canonical/og/twitter/JSON-LD cho 77 trang còn lại (play, popplay, cozyplay, learn, subscribe, privacy, terms, trang game…), gọi từ build.js
- [x] Hộp phản hồi: shared/feedback.js+css (nút "Góp ý" nổi, vi/en), scripts/feedback-inject.js (62 trang, trừ trang game), server/feedback.js (POST /api/feedback → bảng feedback + email FEEDBACK_TO), migration 020, admin GET /api/admin/feedback
- [ ] Chạy migration 020 trên DB; email nhận = FEEDBACK_TO, mặc định lấy MAIL_REPLY_TO đang dùng (không cần đặt thêm); chỉ còn chạy migration trước khi deploy
- [ ] Thẻ chia sẻ kết quả (share card) — chưa làm
