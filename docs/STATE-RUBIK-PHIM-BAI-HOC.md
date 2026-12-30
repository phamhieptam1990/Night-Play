# Rubik: phím xoay trong bài học (user yêu cầu 30/12/2026 tối)
User: "rubik bài học cũng có các phím giống lúc xoay, hiện đang thiếu rất nhiều button hỗ trợ xoay".
Đo ở 414x715 (ảnh luu-phien-24-12/cong-cu/rubik/rb.jpg): pha "Tới bạn" chỉ có 5 nút tròn, không có phím R L U D F B dù lời bảo bấm;
bàn phím ẩn sau nút nhỏ; mở ra thì mất Gợi ý, Làm lại, Khối kính, VS, Tốc độ, Về hướng chuẩn, còn hàng "Khối đã giải xong / Thư viện" không liên quan bài.
**User 30/12 tối: "xong thì commit push deploy đừng hỏi lại" (cho đợt Rubik này). Opus duyệt ảnh + kiểm đạt thì làm trọn: bump sw.js, commit, gộp main, push, kiểm web thật. Kèm yêu cầu nút ngôi nhà = về trang chủ.**
## LÀM TIẾP TỪ ĐÂY
30/12: code xong cả hai yêu cầu (bàn phím trong bài + nút trang chủ), bài kiểm mới và cũ đã xanh, ảnh ghép đã xong: Opus đã duyệt, deploy 30/12 sw v1091. Chờ user thử iPhone 11.

### Đã làm
- `js/rb-kp-lesson.js` (tự mở, hàng nút của bài, nhớ ẩn `kp-lesson` trong rb-set), `js/rb-kp-layout.js` (B/B', nước lạ vào ô M/M'), `css/rb-kp-lesson.css`.
- ← trong bài = đóng bài (trước đây ← rời hẳn trang); ✕ giữ nguyên. Ẩn phím bằng nút "Ẩn phím", mở lại bằng nút "Bàn phím".
- Nút nhà: `js/rb-home.js` (góc trái = nhà ở màn gốc tab, ← khi còn cấp; cột nút khi bàn phím mở; /en/ khi tiếng Anh). Về hướng chuẩn đổi hình khối trong mũi tên vòng.
- Rời trang không mất: rb-resume không ghi khối của bài đè khối đang chơi; bài tự do dở lưu `lrun`. Hẹn giờ đang quan sát/giữ/chạy khoá nút góc trái.
- Kiểm mới: `scripts/rubik/check-phim-bai-hoc.js ui <cỡ> <theme> <fs> <vi|en> | phase | keys | hide | home | course`.
- Máy chủ kiểm: cần trả 204 cho /api/ (srv.js trả 404 cho /api/t làm vài bài kiểm cũ đỏ giả).

### Kết quả 30/12
- check-phim-bai-hoc ui (10 tổ hợp cỡ/theme/fs/ngôn ngữ), phase, keys, hide, home, course: đạt.
- Bài cũ (lessons, course, sizes, bld, timer, rubik, queue, lesson-glass, goi-y-buoc, sfx, xray-back, practice play/flow, intro-lessons, hoc-tiep, keypad, khoi-that, gestures, rubi-noi, suggest, lbl, case-gen, nut-che, tương phản 3 theme): đạt. case-gen đỏ khi máy tải >17 (quá giờ 50 ms), đạt khi tải thấp.
- Cạnh khối trong bài so với tab Chơi: 414x715 92–97%, 375x553 69–81% (fs4 65–76%), 390x844 108–114%, 844x390 81%, iPad 88–95%.
- Ảnh bàn giao: /Users/lap60775/a4b/luu-phien-24-12/anh/rubik-phim-bai-hoc.jpg
- Chưa kiểm: iPhone 11 thật; bài khối 2x2/4x4/5x5 khi mở phím (chưa nhìn ảnh); Làm lại ở bài "trường hợp" của khoá; bài chơi/trường hợp của khoá không nhớ giữa bước khi về trang chủ (chỉ nhớ theo bài).

## 31/12: v1092
Khối không còn bị bàn phím che ở màn rộng (cửa sổ thấp: phím sang cột phải); phím máy tính chạy ở mọi màn mở bàn phím, hai kiểu Đúng chữ / Chơi tốc độ (kb-map). Kiểm: check-kp-khong-che.js, check-phim-may.js. Chưa thử Safari thật, Telex thật.
