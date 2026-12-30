# Video 5 Glass Cosmos 3D (bay trên Titan): trạng thái (29/12/2026)
Lời/hình: [VIDEO-COSMOS-5-TITAN.md](VIDEO-COSMOS-5-TITAN.md). Hạn: bản nét trước 6 giờ sáng 30/12.

## LÀM TIẾP

**XONG BẢN NÉT 30/12 00:30 (đã sửa gò cát đè bóng ở 21,3-22,9 s và lưới chân ở cảnh mở, cuối, bìa), CHỜ DUYỆT:** `dang-video-giai-thich/cosmos-5/video.mp4` (35,4 s; 73 MB; 1080x1920; -14 LUFS; đỉnh -1,7 dBTP;
phụ đề lệch tối đa 0,14 s; không khung đứng, không ô hỏng, không nhấp nháy; nối cuối-đầu mượt: chênh bằng hai khung liền nhau).
Đã có `bia.jpg`, `MO-TA.txt`, `anh-tung-giay.jpg`, `chuyen-canh.jpg`. "nhảy khối" mà qa.py báo đều là chỗ cắt cảnh.
CHƯA xoá khung trung gian (`giai-thich-3d/cosmos-5/`) tới khi được duyệt.

Sửa thêm: đổi shots/shader thì xoá đúng khung trong `net/fg`, `net/bg`, `net/jpg` rồi `sh make.sh net` (khung đã có được bỏ qua).
Chỉ đổi hậu kỳ (chữ, giọt, chuyển cảnh) thì chỉ cần xoá `net/jpg`.

Mã: `scripts/video/social/giai-thich-cosmos-5/` (`base.py`, `shots.py`, `shots_b.py`, `wing.py`, `frost.py`, `fx.py`, `post.py`, `sound.py`,
`web/land|orbit|cold.frag`). Trung gian: `/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-5/`.
