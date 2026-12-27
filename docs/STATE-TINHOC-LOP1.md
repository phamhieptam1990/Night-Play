# STATE Tin học lớp 1 (nhánh tinhoc-lop1, worktree /Users/lap60775/a4b/game-tinhoc1)
**TẠM DỪNG 27/12 theo lệnh user ("agent tin học xong thì dừng"). Xong 11/16 bài. Chỉ làm tiếp khi user bảo; việc kế là P5 (b12, b13), rồi P6 (b14-b16), P7. Chưa push, chưa deploy, chưa thử iPhone 11 thật.**
Đọc docs/PLAN-TINHOC-LOP1.md + docs/TINHOC-BE-KIT.md. Mục 7 của kế hoạch là danh sách việc.
## P1 XONG (27/12), chờ Opus duyệt ảnh; chưa commit
- [x] A mở lớp 1 ở khung (lop-1/config.js, build-tinhoc, cổng chọn lớp, đường tắt /tinhoc1, check-tinhoc-*)
- [x] B lõi be/core  - [x] C căn nhà  - [x] D b01, b02  - [x] E walk.js  - [x] F TINHOC-BE-KIT.md
- [x] Cổng mục 6: walk nha/b01/b02 ở 375x553, 414x896, 896x414, 768x1024, 1280x800 (fs1+fs4, sáng+tối) fail [] errs []; contrast đạt; inclusive P1:0 P2:0 (P3: nút loa ở trên)
## Opus duyệt P1 (27/12): đạt phần lớn, đã sửa trong P2
- b02 cảnh 3: bỏ hẳn phích cắm/ổ điện, thay bằng nút nguồn. - Cảnh bài lơ lửng giữa trời: thêm phòng.
- Đuôi chuột máy tính là chuỗi hạt rời: làm dây liền. - Điện thoại ngang: cảnh to hơn.
## P2 XONG (27/12), đã duyệt, đã commit
- [x] A sửa P1: b02 cảnh 3 dùng nút nguồn (bỏ phích, ổ, dây); cảnh có phòng/sân (core/phong.js); dây chuột liền; máy ngang cảnh to hơn; xoay máy giữ việc (ctx.mem)
- [x] B b03 (nút nguồn, chờ khởi động, tua lại tranh, gọi người lớn sạc pin, tàu bốn việc)  - [x] b04 (Bit ngồi/vận động trong cảnh)  - [x] b05 (chạm, kéo, đường cong, vuốt, dán tự do)
- [x] Cổng: walk nha/b01-b05 5 cỡ x fs1/4 x sáng/tối 120/120; xoay 414x896 5/5; 60 fps; contrast, fs-squeeze, inclusive (P1:0 P2:0), tinhoc-config đạt
## P3 XONG (27/12), đã duyệt, đã commit
- [x] A sửa khung dọc (core/world.js; cảnh b01-b05 xếp lại), b04 cửa sổ tối có trăng sao, mái nhà cỡ chữ 4
- [x] B b06 (chuột), b07 (bàn phím), b08 (vẽ) + loi.js, READY, món đồ 6-8
- [x] Cổng mục 6: walk nha, b01-b08 (5 cỡ x fs1/4 x sáng/tối) đạt; xoay, fs-squeeze, contrast, inclusive P1:0 P2:0, config đạt; 60 fps (59-60, Chrome trên Mac)
- Còn: vùng chạm chưa đủ 55% chiều cao ở vài cảnh (b03 s1-s2 48-54%, b04 s4-s5 46-50%, b05 s4-s5 49-54%, b08 s3 48-50%)
- Giọng: bộ sinh mp3 cần đọc thêm loi.js của b06, b07, b08

## Opus duyệt P3 (27/12): b07, b08 và lời đạt; phải sửa trong P4
- b06: con chuột máy tính không nhận ra (cục xanh có hai lá cờ). - b07 cảnh 5: phím xuống dòng đè phím H, M, V.
- Khung dọc: b05 cảnh 4 sách bị kéo dài, b04 cảnh 3 mặt trời và mây méo. BỎ mức 55%: không kéo giãn hình để đạt số đo.
- Trang trí tường (cửa sổ, kệ) nằm sau nút và vật ở khung dọc: rối, phải ẩn hoặc dời.
## P4 XONG (27/12), đã duyệt, đã commit
- [x] A chuột máy tính dựng lại (core/mouse3d.js), màn b06 to hơn; b07 phím xuống dòng tách riêng; b05 sách và b04 trời không méo; trang trí tường tự ẩn/dời (core/phong.js arrange); b08 LOI.s1 đổi đúng câu
- [x] B b09, b10, b11 + loi.js, READY, món đồ 9-11; lõi dùng chung core/robot.js, nut3d.js, san.js, lenh.js, vong.js, bit-canh.js
- [x] Cổng: walk nha/b01-b11 (5 cỡ x fs1/4 x sáng/tối) đạt; xoay 414x896 đạt sau khi sửa b05, b09; 60 fps (60-61, Chrome trên Mac); contrast, fs-squeeze (b05-b08 cảnh 5, b09-b11 cả 5 cảnh), inclusive P1:0 P2:0, config đạt
- walk.js/lib.js có thêm phép kiểm hai vật chạm che nhau.
## Bước kế
Opus duyệt P4 (27/12). MP3 b01-b11 + căn nhà ĐỦ trên R2 (342 câu: 336 tệp thu riêng, tải ngược khớp; 6 câu "Đi học." "Một."…"Năm." dùng lại tệp cũ của web, nghe thử xem có lệch giọng không).
## Còn chưa ưng (để đợt sau)
- Chưa thử trên iPhone 11 thật (vẽ b08, đẩy chuột b06).
## Lỗi đã gặp (đã sửa)
- Vùng chạm đè nhau (cả b01, b02): touch.js tự tách. Nhãn trùng làm check-inclusive báo kẹt Tab: đánh số nhãn.
- Đã thêm `busy()` vào luot/core/kit-nha-may.js (chỉ thêm, không đổi hành vi).
- Cổng 8131 đang bị máy chủ khác (game-deploy) giữ: dùng cổng khác, không tắt.
## Để sau
- P7: sinh giọng mp3 (đang giọng máy), trang Mới, chữ "Tin học lớp 3-12" ở landing/index.html.
