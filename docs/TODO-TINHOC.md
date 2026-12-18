# Việc cần làm: Tin học (cập nhật 2026-12-18)

Nhánh git: `tin-hoc` (chưa merge vào `main`). Chưa push, chưa deploy. Quy tắc: agent xong chỉ báo, không tự giao việc mới khi chưa được bảo.

## Đã xong
- [x] Khung tương tác lớp 10: Phòng Lab isometric, màn mở đầu chia đôi, sân chơi nhiệm vụ, thẻ huy hiệu, âm thanh (th-sfx.js), hiệu ứng 3D, theme tối neon, Lab dạng danh sách khi cỡ chữ lớn.
- [x] 6 linh vật: Bit (chim cánh cụt), Hộ Pháp (rùa), La Bàn (cáo), Lưới (nhện), Hoạ Sĩ (mèo), Pi (rắn). 3 không kính, 3 có kính.
- [x] 3 bài mẫu: B1, B4, B13.
- [x] Kế hoạch khung mọi lớp: docs/PLAN-TINHOC-MOI-LOP.md + docs/CHECKLIST-TINHOC-MOI-LOP.md.
- [x] Ghi chú SGK cả 34 bài: docs/tinhoc-notes/lop10/b01..b34.md (đã đổi tên từ docs/tinhoc10-notes/).
- [x] Hình hero 34 bài: landing/tinhoc/lop-10/img/hero/ (bộ sinh scripts/ngoaingu/gen-th10-hero.js).
- [x] Commit: d39b128f, 305c5aef (nhánh tin-hoc).

## Cập nhật 2026-12-19 (Opus điều phối)
Đã xong và commit trên nhánh tin-hoc (chưa push/deploy): 34/34 bài lớp 10 (READY), 29 widget (thêm sortmatch, quiz-pick, keyboard, mouse, maze, pyrun, trace, reveal, calc, stepguide, timeline, truth, cells, color, vecedit), 11 hero làm lại, bộ kiểm check-tinhoc-lessons, script chụp shot-th-widget.js, luật widget ở đầu docs/TINHOC-WIDGETS.md, ảnh chuẩn docs/tinhoc-ref/. check-inclusive cả 34 bài P1:0 P2:0. Còn: mục 9 (iPhone thật), đáp án trắc nghiệm suy luận (B11/B12/B33/B34), lỗi "dải-trống" của khung th-play (đáy panel cách đáy màn 100px, có từ trước, mọi bài), SEO/sitemap/trang Mới/merge/deploy khi chủ site yêu cầu. Chi tiết: docs/STATE-TINHOC-DOT-2026-12-18.md.

## Đang chạy
- [ ] Refactor khung dùng chung mọi lớp (R1–R12), có cổng chọn lớp 10 ô. Theo dõi trong CHECKLIST-TINHOC-MOI-LOP.md. Chưa commit.

## Chờ lệnh (theo thứ tự đề xuất)
1. [ ] Duyệt kết quả refactor + commit (xem ảnh cổng chọn lớp, Lab, B1/B4/B13, redirect /tinhoc10, tiến độ cũ).
2. [ ] Kho widget dùng chung: đếm nhu cầu từ 34 ghi chú; làm trước 6–8 widget (bảng chân trị, ASCII/Unicode, mạng + gói tin, pixel/màu, kéo thả sắp xếp, trắc nghiệm/đúng-sai, mô phỏng thuật toán, bảng chọn Inkscape…).
3. [ ] Trình Python mô phỏng từng bước (biến, if, for, while, danh sách, xâu, hàm, lỗi) — 17/34 bài là Python.
4. [ ] Mẫu bài + bộ kiểm tự động (đủ trường, đáp án đúng, độ dài, hero có hiện).
5. [ ] Soạn 31 bài còn lại theo đợt (3 agent Sonnet song song, mỗi agent một nhóm bài): Đợt 2 = B2,3,5,6,7; Đợt 3 = chủ đề 4 (B12,14,15); … Đợt 6 = B33–34 + ôn tập.
6. [ ] Sửa hero chưa đạt: B5 (cổng lôgic), B6/B9/B14 sát mép, cảnh dãy khối B20, B22–B25 mảnh, B13/B33 đơn giản; kiểm hero hiện trong thẻ chiến thắng.
7. [ ] Đối chiếu chỗ OCR mờ với sách thật (cần ảnh chụp trang): B3 bảng giấy phép lái xe; B5 Bảng 5.3, Hình 5.4–5.6; B6 Hình 6.9; B11 Hoạt động 5; B12; B14 Hình 14.7; B17 Hoạt động 2; B19 thụt lề; B22 A[1]; B24 `% 2 != 0`; B25 `ten[i]`; B28 `.upper()`; B30 `while j > 1`; B29 câu d; B32 `year % 4`; B33 Hình 33.1 + ghép c/e; B33–34 đáp án trắc nghiệm.
8. [ ] Quét tên "Cyber Fox"/"cáo" còn sót → "Bit" (try-main.js, pay-i18n.js, vocab-icons.js, rp-report.js, rp-welcome.js, rp-chat.js, rp-lesson-end.js, rp-level.js, rp-mood.css) — nhiều chỗ chỉ là chữ "cáo" thường, cần xem từng chỗ.
9. [ ] Nghe thử âm thanh trên iPhone thật; kiểm tra khung trên thiết bị thật.
10. [ ] Chạy lại check-persona-diff, check-inclusive (#b01, #b13), check-mobile.js cho cả bộ.
11. [ ] Cải thiện nhỏ: cổng chọn lớp (icon "Sắp có" nhạt, khoảng trống dưới), trang "Sắp có" thêm linh vật; vùng trống dưới sân chơi bản tối; chữ nhấn ở tiêu đề phụ đang gần màu chữ thường (đánh đổi tương phản).
12. [ ] Các lớp khác (3–9, 11, 12): quy trình ở PLAN-TINHOC-MOI-LOP.md mục "Thêm một lớp mới" (OCR SGK bằng Vision → Haiku tóm tắt → config + bài).
13. [ ] Hoàn tất: SEO/sitemap, thêm vào trang Mới, merge `tin-hoc` vào `main`, bump sw.js, deploy — chỉ khi chủ site yêu cầu.

## Dọn dẹp
- [ ] Tắt server tĩnh cổng 3000 (scratchpad/srv.js) nếu còn chạy.
- [ ] docs/cyber-fox-vs-ref.png (chưa add vào git) — xoá được.
- [ ] th-play.js từng vượt 300 dòng; vài dòng >200 ký tự trong scripts/ngoaingu/th10-hero-scenes-*.js và rp-bg-th10.js.
- [ ] Bản OCR SGK nằm ngoài repo: ~/Downloads/sgk-tin-hoc-10-ocr/ (không commit).
