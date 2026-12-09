# CHECKLIST đợt 2 (từ docs/PLAN-NGOAINGU-SO-SANH-FORUMFLASH.md) — bắt đầu 2026-12-09
Quy ước: làm theo layout/style hiện có; không hỏi lại; xong mục nào tích mục đó. Không commit/deploy trước khi chủ site nói "deploy".
- [x] C2-1. EN C2: khoá 10 chương (scripts/ngoaingu/course/src/en/c2) + data/course/en/c2.json sinh bằng gen.js — xong: scripts/ngoaingu/course/src/en/c2.js + c2/rb.js + u01..u10.js, gen.js (thêm C2), data/course/en/c2.json
- [x] C2-2. EN C2: đề thi server/ng-exam/en-c2.js + đăng ký ng-exam-core.js + test-ng-exam — xong: server/ng-exam/en-c2.js (+ng-exam-core, ng-exam-llm, roleplay-lesson, test-ng-exam, test-rp-lesson)
- [x] C2-3. EN C2: hiện thẻ C2 ở hub (LEVELS), từ vựng CEFR C2 nếu chưa có, i18n vi/en, giấy chứng nhận C2 — xong: data.js LEVELS, course.css lưới 6 cột, hub.js; từ vựng C2 đã có sẵn (c2-1, c2-2); i18n chưa đổi chữ "tới C1"
- [x] P3-1. Lớp "lỗi hay gặp / collocation / câu mẫu band cao" cho thẻ từ EN (dữ liệu + UI trong card.js, nhãn nguồn) — js/vocab/exam-layer.js, scripts/ngoaingu/build-word-exam.js + check-word-exam.js, data/vocab/exam-layer/ (706 từ)
- [x] P3-2. YouGlish bước 2: nhúng widget trong trang (có đồng ý trước khi nạp, không nạp ở chế độ trẻ em) — js/vocab/youglish-embed.js
- [x] D4. Bộ tra ngữ pháp độc lập theo CEFR (A1–C2) + bài kiểm 3 mức Dễ/Vừa/Khó (XONG, NHÁP chờ rà: 98 điểm/889 câu; nguồn scripts/ngoaingu/grammar-src/*.js, bộ sinh build-grammar-lib.js, kiểm check-grammar-lib.js, dữ liệu data/grammar/en/, UI js/vocab/gram-lib-*.js + css/gram-lib.css, tab "Tra ngữ pháp" trong vocab-ui.js, khoá i18n gl.*)
- [x] P5-1. Hạn mức chấm IELTS Writing còn lại (GET /api/ng/ielts/quota + quota trong mọi phản hồi; chip "Còn N/12 lượt" ở màn viết; peek() trong server/app.js; test-ielts-writing 33 ✓). Nhập vai đã có "Còn N phút AI hôm nay"; thi đã hiện số lượt thi còn lại sau mỗi lần nộp (chưa hiện TRƯỚC khi bắt đầu thi)
- [x] P5-2. "Rạn san hô" theo XP, 6 giai đoạn (retention/xp-tree.js + xp-tree-art.js + css/xp-tree.css; trong khối "Tiếp tục hôm nay"; tương phản ✓ sáng/tối)
- [ ] Cuối: trang Mới (launches.json + shots-moi), kiểm tương phản phạm vi đã sửa, check-i18n, sw bump, cập nhật plan
- [x] Cuối: i18n "tới C2", sw bump v957, check-i18n/word-exam/grammar-lib/worker-bundle ✓ (trang Mới và share-result chưa làm)
- [x] Nút chế độ Trẻ em / Người lớn ở thanh trên (js/age-mode.js, css/age-mode.css, nạp ở mọi tpl*.html)
