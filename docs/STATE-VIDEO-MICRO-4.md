# Video MICRO-4 (ve trên mặt) - trạng thái (29/12/2026)

## LÀM TIẾP (ghi lúc 16:43 ngày 29/12)
- XONG bản nét: dang-video-giai-thich/micro-4/video.mp4 (29,9 s, 1080x1920, -14,3 LUFS, đỉnh -1,5 dBTP, 18 MB), anh-tung-giay.jpg, bia.jpg.
- khung-5.jpg: đạt (tự duyệt). Đủ 897 khung trong giai-thich-3d/micro-4/net/raw; không còn gì phải dựng.
- Đã kiểm: mép ghép 20,07/24,08 s, không đứng hình, vòng lặp đạt. Còn lại: chờ duyệt bản nét rồi mới dọn khung trung gian.
- Nếu cần ghép lại: `cd scripts/video/social/giai-thich-micro-4 && sh make.sh ghep-net` (không chạy `make.sh net`: xoá khung).

## Vòng sửa 2-3 (29/12)
- Đã duyệt: con ve, nang lông, cảnh đêm. Em bé: đầu người thật biến dạng sơ sinh + mũ khăn, máy quay cận hai má (`baby.py`).
- Đã giao `nhap-2.mp4`, `anh-tung-giay-nhap-2.jpg`, `chuyen-canh-nhap-2.jpg`, `bia.jpg`, `khung-2.jpg` (khung cũ, trước khi đổi em bé).
- DỪNG chờ duyệt. Chưa chạy `make.sh net`. `make.sh` ghi ra `nhap.mp4` (đổi tên tay thành nhap-2).
- Bìa: `mite_top.py -- <png> 100 62` rồi `cover.py <png> bia.jpg`.

## Vòng sửa sau duyệt nháp 2
- Đã duyệt: 0-11 s, 13-20 s, 25-30 s (giữ nguyên). Sửa: bé quay lưng (baby.py viết lại), ve 11,5-12,8 s ở sẵn ngoài lỗ (timeline.py night_mite out = 1).
- Gửi khung-3.jpg, DỪNG chờ duyệt. Chưa dựng lại nhap, chưa dựng nét (khi duyệt: sh make.sh net).
- Sau khung-3: đã duyệt ve và bố cục mẹ con. Sửa em bé xong -> khung-4.jpg (chờ duyệt).
- Đang dựng nét nền 777 khung ngoài cảnh mẹ con: luu-phien-24-12/giai-thich-3d/micro-4/net/ (nen.sh, nen.pid; xong có tệp XONG, lỗi có LOI).
- Khi duyệt khung-4: dựng khung cảnh mẹ (20-24,1 s) vào net/raw, `sh make.sh ghep-net`, kiểm mép ghép/đứng hình/LUFS/vòng lặp, làm lại bia + anh-tung-giay. Chưa dọn khung.
