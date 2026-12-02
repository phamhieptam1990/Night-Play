# Checklist nâng nội dung Học Vui (Toán · Tiếng Việt · Tiếng Anh, lớp 1–5)

Lập: 2026-12-02. Quy ước: `[x]` xong · `[ ]` chưa làm · `[~]` đang làm · `[?]` chờ người thật (giáo viên/chủ site). Xong mục nào tích mục đó.
Nguồn phân tích: bài học mới có 1 bài/chủ đề (~7 màn), ngân hàng soạn tay 100 câu (Toán 10), 0/70 bài được duyệt.

## B1. Duyệt chất lượng 70 bài hiện có
- [x] Duyệt Lớp 1 (17 bài) — 8 đạt · 9 cần sửa · 0 chặn, chi tiết `docs/duyet-bai-hoc/KET-QUA-lop-1.md`
- [x] Duyệt Lớp 2 (12 bài) — 4 đạt · 7 cần sửa · 1 chặn, chi tiết `docs/duyet-bai-hoc/KET-QUA-lop-2.md`
- [x] Duyệt Lớp 3 (14 bài) — 4 đạt · 10 cần sửa · 0 chặn, chi tiết `docs/duyet-bai-hoc/KET-QUA-lop-3.md`
- [x] Duyệt Lớp 4 (14 bài) — 5 đạt · 9 cần sửa · 0 chặn, chi tiết `docs/duyet-bai-hoc/KET-QUA-lop-4.md`
- [x] Duyệt Lớp 5 (14 bài) — 5 đạt · 9 cần sửa · 0 chặn, chi tiết `docs/duyet-bai-hoc/KET-QUA-lop-5.md`
- [x] Sửa lỗi phát hiện (5 agent sửa, bộ sinh + build-lessons.js đạt 72 bài hợp lệ; cần mắt thật kiểm lại trên trình duyệt) (nguồn sửa: `scripts/learn/lesson-teach-*.js`, rồi `node scripts/learn/build-lessons.js`; không sửa tay `content/lessons/*.js`). Thứ tự: chặn trước, rồi kiến thức sai, rồi nhập nhằng, rồi chỉnh chung
  - [x] Chặn: g2_measurement (T3 hỏi sai "mấy giờ" → "mấy tiếng"; bỏ đơn vị gam)
  - [x] Kiến thức vượt lớp: g1_measurement, g1_geometry, g2_operations, g3 (tử/mẫu, góc nhọn/tù, độ)
  - [x] Sai/nhập nhằng: VI-G1-00b/00c, VI-G4-01/03/04, VI-G5-02/03, g4_operations, g4_measurement, g4_fractions, g5_fractions, g5_ratio_percent, g5_statistics, EN-G1-02, EN-G4-01/04, EN-G5-03
  - [x] Chung: lời khen ".." hai dấu chấm, màn "Hôm nay mình học" thừa, hình 📖/🔤 vô nghĩa, gợi ý chung chung, đáp án đúng luôn dài nhất, câu Tự thử trùng màn học
  - [x] Xác nhận: bài Nghe tiếng Anh HIỆN chữ câu (bai.js) → thực chất là đọc kèm nghe, muốn nghe thật phải sửa engine (đưa vào B2)

## Quy ước duyệt
Claude (vai chuyên gia giáo dục) là người duyệt nội dung; không chờ giáo viên bên ngoài. Mỗi đợt nội dung mới: một agent duyệt độc lập đối chiếu chương trình GDPT 2018, sửa lỗi, rồi mới tích xong.

## B2. Tăng độ sâu (mỗi kỹ năng ≥ 3 mức, 20–30 câu có biến thể)
- [x] Toán: +192 câu (bank-toan-*: lời văn, hình, đo lường, phân số, %, thống kê); duyệt độc lập tính lại hết, sửa 18 chỗ
- [x] Tiếng Việt: +321 câu (bank-tviet-*: chính tả, vốn từ, luyện từ và câu, đọc hiểu ngắn); duyệt độc lập sửa 3 câu
- [x] Tiếng Anh: +237 câu (bank-tanh-*), màn nói speak-check.js (Web Speech, có dự phòng), duyệt độc lập sửa 13 chỗ; mic thật trên iPhone chưa thử
- [x] Lớp 1: 5 bài mới VI-G1-01b..01f (ghép tiếng, vần, đọc từ, đọc câu, tập viết nét), duyệt độc lập sửa 3 chỗ

## B3. Cá nhân hoá
- [x] Bài xếp lớp 12 câu mỗi môn khi vào lần đầu (learn/personal/placement.js, lop/xep-lop.html; thẻ mời ở lop/index.html, bỏ qua được)
- [x] Ôn lại theo khoảng cách (1–3–7 ngày) cho kỹ năng từng sai (learn/personal/review.js + hook.js; khoá learn:pf:<hồ sơ>:rv:<môn>)
- [x] Gợi ý bài kế tiếp theo mã lỗi tư duy (learn/personal/next.js; thẻ "Hôm nay em nên học" ở lop/index.html). Kiểm: node scripts/learn/check-personal.js

## B4. Phụ huynh
- [x] Báo cáo tuần theo chủ đề (learn/parent/week-calc.js, js/week.js; check-parent-week.js 59 kiểm tra)

## Việc còn lại từ đợt sửa (2026-12-02)
- [x] Thêm đoạn văn/truyện thật cho VI-G3-01 (Chú chim sâu), VI-G4-02 (Loài ong mật), VI-G5-01 (Cây ổi nhà Hạ) — hạn chế: đoạn chỉ hiện ở màn giảng, câu hỏi không hiện lại đoạn
- [x] g3_statistics, g2_data (kiểm đếm), g3_geometry (khối), dọn g5_statistics cũ; còn mục g3_statistics cũ trong lesson-extra.js bị thay thế (xoá được)
- [x] Rà "đáp án đúng luôn dài nhất": đo 406 câu, đáp án đúng là dài nhất duy nhất ở 25% (ngẫu nhiên ~33%) → không lệch; chỉ EN-G2-02 và VI-G1-04 hơi lệch (5/6, 4/5), để ý khi sửa sau
- [ ] Nghe thử (tai người, ngoài khả năng duyệt bằng chữ): bảng phiên âm có sẵn (voice.js spoken(): â→"ấ", ă→"ắ"), cần tai người nghe "ấ" có ra âm ớ không và ê ô ơ ư đứng riêng
- [x] Bài Nghe tiếng Anh nghe thật: trường `listen` (learn/lop/js/listen.js), bộ sinh tự tách câu Anh khỏi đề ở các bài "Nghe" (EN-G2/3/4/5-01, 6 câu mỗi bài); chưa kiểm bằng trình duyệt
- [x] Kiểm Chrome thật check-lessons-ui --all: 279 màn, 54 bài đạt (2026-12-02); chưa commit/deploy
- [x] Duyệt độc lập (Claude) toàn bộ nội dung mới của B2: nhật ký ở docs/duyet-bai-hoc/DUYET-*.md

## Còn lại sau đợt B2–B4 (2026-12-02)
- [?] Mic thật trên iPhone cho màn nói (cần thiết bị)
- [?] Nghe thử giọng đọc: "ấ"/"ớ", ê ô ơ ư, "am an on ơn", tên âm mờ/nờ/tờ/lờ (cần tai người)
- [x] PDF pháp lý dựng lại + ngày hiệu lực 02/12/2026
- [x] Gợi ý tuần gắn từng chủ đề (77/77)
- [x] Câu ôn trong truyện; xếp lớp có câu nghe
- [x] Đoạn đọc hiểu dài (passage, 11 bộ, 44 câu)
- [x] Lớp 1: 5 kỹ năng vi1_* + bài VI-G1-00e (m n t l)
- [x] Commit 19510b20 + sw v800 + push main (Cloudflare tự deploy)
- [ ] Nút 🔊 đè sát trái dòng câu hỏi ở lớp 2 (bố cục cũ); truyện riêng cho 00e và 01b–f; lỗi dòng dài có sẵn ở check-story
