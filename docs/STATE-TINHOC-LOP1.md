# STATE Tin học lớp 1 (nhánh tinhoc-lop1, worktree /Users/lap60775/a4b/game-tinhoc1)
Đọc docs/PLAN-TINHOC-LOP1.md + docs/TINHOC-BE-KIT.md. Mục 7 của kế hoạch là danh sách việc.
## P1 XONG (27/12), chờ Opus duyệt ảnh; chưa commit
- [x] A mở lớp 1 ở khung (lop-1/config.js, build-tinhoc, cổng chọn lớp, đường tắt /tinhoc1, check-tinhoc-*)
- [x] B lõi be/core  - [x] C căn nhà  - [x] D b01, b02  - [x] E walk.js  - [x] F TINHOC-BE-KIT.md
- [x] Cổng mục 6: walk nha/b01/b02 ở 375x553, 414x896, 896x414, 768x1024, 1280x800 (fs1+fs4, sáng+tối) fail [] errs []; contrast đạt; inclusive P1:0 P2:0 (P3: nút loa ở trên)
## Opus duyệt P1 (27/12): đạt phần lớn, đã sửa trong P2
- b02 cảnh 3: bỏ hẳn phích cắm/ổ điện, thay bằng nút nguồn. - Cảnh bài lơ lửng giữa trời: thêm phòng.
- Đuôi chuột máy tính là chuỗi hạt rời: làm dây liền. - Điện thoại ngang: cảnh to hơn.
## P2 XONG (27/12), chờ Opus duyệt ảnh và lời, CHỜ MP3; chưa commit
- [x] A sửa P1: b02 cảnh 3 dùng nút nguồn (bỏ phích, ổ, dây); cảnh có phòng/sân (core/phong.js); dây chuột liền; máy ngang cảnh to hơn; xoay máy giữ việc (ctx.mem)
- [x] B b03 (nút nguồn, chờ khởi động, tua lại tranh, gọi người lớn sạc pin, tàu bốn việc)  - [x] b04 (Bit ngồi/vận động trong cảnh)  - [x] b05 (chạm, kéo, đường cong, vuốt, dán tự do)
- [x] Cổng: walk nha/b01-b05 5 cỡ x fs1/4 x sáng/tối 120/120; xoay 414x896 5/5; 60 fps; contrast, fs-squeeze, inclusive (P1:0 P2:0), tinhoc-config đạt
## Bước kế
Opus duyệt ảnh + lời -> sinh mp3 cho LOI của b01-b05, house-loi và Góc bố mẹ (mục 7 kế hoạch) -> P3: b06, b07, b08.
## Còn chưa ưng (để đợt sau)
- Điện thoại dọc và iPad dọc còn trống nhiều sàn bên dưới cảnh (cảnh bị giới hạn bề ngang).
- Chữ cỡ 4 ở căn nhà: dòng chữ thứ hai sát đỉnh mái. Góc bố mẹ cuộn trong tờ khi chữ cỡ 4 / máy ngang.
- Bản tối: cửa sổ lớn của b04 (cảnh 2, 3) vẫn là trời ban ngày.
- Giọng đọc đang là giọng máy; chưa thử trên iPhone 11 thật.
## Lỗi đã gặp (đã sửa)
- Vùng chạm đè nhau (cả b01, b02): touch.js tự tách. Nhãn trùng làm check-inclusive báo kẹt Tab: đánh số nhãn.
- Đã thêm `busy()` vào luot/core/kit-nha-may.js (chỉ thêm, không đổi hành vi).
- Cổng 8131 đang bị máy chủ khác (game-deploy) giữ: dùng cổng khác, không tắt.
## Để sau
- P7: sinh giọng mp3 (đang giọng máy), trang Mới, chữ "Tin học lớp 3-12" ở landing/index.html.
