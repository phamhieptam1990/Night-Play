**30/12: XONG, đã duyệt, nằm ở DANG-VIDEO-THEO-KENH/1 Glass Human 3D/MOI 4. Khung đã xoá. Khối LÀM TIẾP bên dưới hết hiệu lực.**

# Video HUMAN-9 (sỏi amidan) - trạng thái (30/12/2026)
## LÀM TIẾP TỪ ĐÂY
XONG BẢN NÉT (30/12, 15:30), CHỜ DUYỆT: `luu-phien-24-12/dang-video-giai-thich/video-9/` = video.mp4, bia.jpg, MO-TA.txt, to-anh.jpg.
Đo tệp cuối: 1080x1920 30fps 34,3 s; -14,0 LUFS; đỉnh -1,5 dBFS; giải mã sạch; asr 106/106; phụ đề lệch tối đa 0,08 s (wav2vec2);
nối cuối-đầu lệch 1,6/255 (ngoài vùng phụ đề); check.py: nhảy 31,6 s (cú ho) và nhấp nháy 24,5 s (vi khuẩn bay sát máy) là cố ý.
Chưa chuyển vào DANG-VIDEO-THEO-KENH (chờ duyệt). Sau khi duyệt: xoá `luu-phien-24-12/giai-thich-3d/human-9/net/`.
Nếu cần sửa: `cd scripts/video/social/giai-thich-9 && ./make.sh net` (chỉ dựng khung còn thiếu); sửa tệp 3D thì mã băm đổi:
đổi tên `net/raw-<cũ>` thành `raw-<mới>`, xoá riêng khung của cảnh đã sửa rồi chạy lại. Chỉ sửa hậu kỳ: `./make.sh ghep-net`.

## Lịch sử
ĐÃ SỬA 7 CHỖ (30/12, lượt 2), CHỜ DUYỆT ảnh tĩnh: `video-9/duyet-2.jpg` (10 khung), `khung-tinh/`, `bia.jpg`.
CHƯA dựng lại nháp/nét: `nhap.mp4` cùng ảnh từng giây/dải khung là BẢN CŨ (lượt 1). Đã đổi máy cảnh cut, breath, still.
Bìa: `./stills.sh bia 100 -1` -> `post.light(.../-0030.png, -1.0, under=False)` -> `cover.py`.
Sau khi duyệt: `./make.sh nhap` kiểm chuyển động (vụn trong hốc, vi khuẩn trên sỏi, tên mí mắt), rồi `./make.sh net`.

Lượt 1:
Nháp lượt 1 (30/12): `luu-phien-24-12/dang-video-giai-thich/video-9/nhap.mp4` (34,3 s, -14,0 LUFS, đỉnh -1,5 dBFS,
asr khớp 106/106 chữ, mốc phụ đề lệch tối đa 0,08 s). Chưa dựng bản nét.
Lời: [VIDEO-HUMAN-9-SOI-AMIDAN.md](VIDEO-HUMAN-9-SOI-AMIDAN.md) · Mã: `scripts/video/social/giai-thich-9/`
Trung gian: `luu-phien-24-12/giai-thich-3d/human-9/` · Bàn giao: `luu-phien-24-12/dang-video-giai-thich/video-9/`
- [x] 1. Giọng am_michael speed 1.16 (34,3 s), mốc phụ đề align.py (`./make.sh giong`)
- [x] 2. Khung tĩnh: `./stills.sh still 35 <giây...>`; hậu kỳ `post.py 30 <raw> <ra>`
- [x] 3. Nháp: `./make.sh nhap` -> `video-9/nhap.mp4`, `anh-tung-giay-nhap.jpg`
- [x] 4. bia.jpg, MO-TA.txt, check.py (nhảy 16,5 s = nhãn 3 IN 10; 31,6 s = cú bật; đều cố ý)
Sau khi duyệt: `./make.sh net` -> video.mp4, rồi xoá khung trung gian.
Ghi công: Human Base Meshes (CC0); các mô hình khác tự dựng.
