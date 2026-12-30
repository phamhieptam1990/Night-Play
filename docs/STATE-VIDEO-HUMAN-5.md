# Video HUMAN-5 (dạ dày) - trạng thái (bắt đầu 29/12/2026)
Lời: [VIDEO-HUMAN-5-DA-DAY.md](VIDEO-HUMAN-5-DA-DAY.md) · Mã: `scripts/video/social/giai-thich-5/` (`make.sh giong|nhap|net|ghep-*`)
Trung gian: `luu-phien-24-12/giai-thich-3d/human-5/` · Ra: `luu-phien-24-12/dang-video-giai-thich/video-5/`
- [x] 1. Giọng am_michael speed 0.965: 32,17 s, asr khớp 90/90 từ, mốc phụ đề (wav2vec2) lệch <= 0,17 s
- [x] 2. Khung tĩnh mỗi cảnh (`stills.sh <ra.jpg> <giây...>`), đã tự sửa 2 vòng
- [x] 3. Nháp vòng 1 (đã thay; `nhap.mp4` bị ghi đè khi dựng vòng 2)
- [x] 4. Vòng 2 (29/12): dựng lại phần 4-30 s (vòm gờ + hồ axit, mặt cắt nhìn chếch, mối nối, thay lớp mặt, hõm loét).
      `video-5/nhap-2.mp4` + `anh-tung-giay-nhap-2.jpg`; 32,2 s, -14,2 LUFS, đỉnh -1,5 dBTP
- [x] 5. Vòng 3 (29/12): đổi vật liệu và màu phần giữa theo cảnh người thủy tinh. Giao khung tĩnh `video-5/khung-3.jpg`
      (`sh stills3.sh <ra.jpg>`, giây 5, 9, 10.7, 14, 16.5, 19.5, 24, 29.5)
- [x] 6. Vòng 4 (29/12): vòm khép kín, axit hổ phách, mép loét trên đỉnh tế bào, nhãn SEALED vào rãnh, tế bào mới sáng hơn.
      `video-5/nhap-3.mp4` + `anh-tung-giay-nhap-3.jpg` + `chuyen-canh-3.jpg`; 32,2 s, -14,2 LUFS, đỉnh -1,5 dBTP
- [x] 7. `video-5/bia.jpg` (`cover.py <khung nét 2.2s> <ra.jpg>`) + `MO-TA.txt`
- [x] 8. Nháp 3 được duyệt. Chỉnh: lớp axit trên gel ám hổ phách; đầu tế bào không nhô giữa vũng axit ở hõm loét
- [x] 9. Bản nét XONG (29/12): `video-5/video.mp4` 1080x1920, 30 fps, 32,2 s, 16,7 MB, -14,2 LUFS, đỉnh -1,5 dBTP;
      `anh-tung-giay.jpg`, `bia.jpg` (từ khung nét), `MO-TA.txt`. Đã dọn khung trung gian. Chờ user xem và đăng.

Mã hai cảnh trong: `cave.py`, `wall.py`, `cells.py`, `shaders.py`; chuyển cảnh loá màu và nhãn: `post.py`.

## Chạy lại
Khung có sẵn trong `human-5/nhap/raw` được bỏ qua: đổi hình thì xoá khung liên quan trước `make.sh nhap`.
