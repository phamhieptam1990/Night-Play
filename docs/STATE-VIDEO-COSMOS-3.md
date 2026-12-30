# Video 3 Glass Cosmos 3D (rơi vào Sao Mộc): trạng thái (29/12/2026)
Lời/hình: [VIDEO-COSMOS-3-SAO-MOC.md](VIDEO-COSMOS-3-SAO-MOC.md).

## LÀM TIẾP

**XONG BẢN NÉT 29/12 19:14, CHỜ DUYỆT:** `dang-video-giai-thich/cosmos-3/video.mp4` (71,5 MB; -14 LUFS; đỉnh -1,6 dBTP; phụ đề lệch tối đa 0,08 s; không ô đen, không đứng hình).
Đã có anh-tung-giay.jpg, MO-TA.txt khuôn TITLE/DESCRIPTION/PINNED COMMENT, bia.jpg đã duyệt. CHƯA xoá khung trung gian (`giai-thich-3d/cosmos-3/`) tới khi được duyệt. Các dòng 'việc còn lại' phía dưới là cũ.

Mã: `scripts/video/social/giai-thich-cosmos-3/`. Trung gian: `/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-3/`.
Giao: `/Users/lap60775/a4b/luu-phien-24-12/dang-video-giai-thich/cosmos-3/` (đã có `MO-TA.txt`).
- [x] 1. Giọng 34,9 s, asr đúng chữ, mốc trong `timing.json` (đừng thu lại).
- [x] 2. Khung tĩnh 9 cảnh: `sh make.sh tinh` (bỏ qua khung đã có); sửa shots/shader thì `sh make.sh lam <giây...>`.
- [x] 3. Nháp 540x960 15 khung/giây: `sh make.sh nhap` -> `nhap-1.mp4`, `anh-tung-giay-nhap.jpg`, `chuyen-canh-nhap.jpg`, `bia.jpg`.
  34,9 s, -14,0 LUFS, đỉnh -1,7 dBTP, phụ đề lệch tối đa 0,08 s.
- [x] 4. Sửa theo góp ý nháp 1: `sh make.sh khung2`. Cảnh đã đạt (0-5,4 s, gió, 30,2-34,9 s) ĐÃ dựng nét 393 khung trong `net/bg`, `net/fg`.
- [ ] 5. Khi duyệt khung-2: `sh make.sh net` (bỏ qua khung nét đã có, ra `video.mp4`). Đổi shader/shots thì xoá đúng khung đó trong `net/`.
  Muốn xem nháp chuyển động trước: xoá `cosmos-3/nhap/` rồi `sh make.sh nhap`.

## Mã
- `shots.py` 9 cảnh + `STILLS`; `space.py` xoay hành tinh, chiếu điểm, diễn viên; `director.py` sinh frames.json.
- `web/planet.frag` (bản đồ Cassini PIA07782 ở `cosmos-3/nguon/`), `web/air.frag` (ba tầng mây, gió, chớp, tàu + dù),
  `web/ocean.frag`, `web/core.frag`. `actor*.py` chép từ cosmos-1.

## Còn yếu
- Lúc bừng ở "hydrogen" (29,2 s) người mờ trong quầng vàng. Hẻm mây của cảnh tàu có đáy tối gần như đen.
- Chuyển động của các góc mới chưa được xem chạy (chỉ có khung tĩnh).
