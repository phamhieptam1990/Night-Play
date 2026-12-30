# STATE video dài 1 (mắt)

## LÀM TIẾP
- 30/12 sửa 3 điểm (chờ duyệt): short màn thử mới (short_test.py; vá bằng `python short_patch.py`, chỉ khung 92-564),
  bia.jpg canh lề + bia-short.jpg (thumb.py), nhãn retina trong video.mp4 (chỉ 112 khung 1709-1820, tiếng chép nguyên).
  Nhãn retina vá thẳng trên khung đã nén (khung 3D đã xoá); mã (scenes/timeline/video) đã sửa cho lần dựng sau,
  .hash trong seg/ đã cập nhật. Short dựng lại toàn bộ cần khung 3D (short_bl.py), đã xoá.
- BẢN NÉT XONG (30/12), chờ Opus duyệt. Chưa đăng, chưa commit.
- Bàn giao dang-video-giai-thich/dai-1/: video.mp4, short.mp4, phu-de.srt, moc-chuong.txt, bia.jpg, bia-2.jpg,
  to-anh.jpg, to-anh-short.jpg.
- Số đo: video 323,33 s, 76,4 MB, -14,4 LUFS, đỉnh -1,9 dBTP; short 33,63 s, 11,4 MB, -14,4 LUFS, đỉnh -2,1 dBTP.
  Giải mã không lỗi, không khung đen, không đổi cảnh ngoài chỗ cắt; asr short 77/77, video 634/638 (âm gần giống);
  màn xám R=G=B, chấm/tim lệch <= 6 mức sau nén; không phụ đề trong khoảng im.
- Sửa rồi dựng lại: `make.sh net` (build.py chỉ dựng cảnh đổi mã; đoạn cảnh giữ ở trung gian dai-1/seg/1920x1080_30/
  tới khi duyệt). Short: short_bl.py (Blender) rồi short.py; bìa: thumb_bl.py, thumb.py; srt/chương: extras.py;
  kiểm: check.py net, qa.py <giai-ma|dai|den|nhay|asr> <tệp>.
- Còn yếu: các ngón gập (trò 2) hơi dính khối, còn một sợi mảnh giữa ngón út và gốc ngón cái; chưa nghe bằng tai;
  chưa thử 5 trò trên điện thoại/màn thật.

## Số đo
- Nháp 30/12: 5:23,27, -14,4 LUFS, đỉnh -1,9 dBTP. Khung 3D nháp 0,17-1,8 giây/khung; tĩnh 1080p 0,5-4,3 giây/khung.
- Ước bản nét: 3840 khung 3D, khoảng 1,7 giờ kết xuất + 0,7 giờ ghép. Khung PNG 1080p sẽ vượt 3 GB: trước khi chạy
  make.sh net phải cho dựng-ghép-xoá theo từng cảnh.
- Khung nháp và đoạn mp4 nháp đã xoá (dựng lại: make.sh nhap).
- Khung tĩnh 3D (EEVEE 1080p, 32 mẫu): 0,5-3,7 giây/khung; ghép nền ~0,6 giây/khung.
- asr 638 từ, 3 chỗ lệch đều là âm gần giống (your/you're, this/the, they're/they are).

## Còn yếu
- Mí mắt cận mặt: mép dưới còn một vết hở nhỏ; khớp ngón trỏ/kẽ ngón bàn tay hơi gợn khi nhìn kỹ.
- Mắt trong gương ở cảnh rộng (f) nhỏ, mắt đảo rõ ở cảnh cận.
- Chưa thử 5 trò trên điện thoại và màn máy tính thật (nhất là khoảng cách trò 1, ảnh dư trò 4).

## 30/12: ĐÃ GIAO
Bản cuối nằm ở DANG-VIDEO-THEO-KENH/1 Glass Human 3D: MOI 1 (Short điểm mù), MOI 3 (video dài). Giữ `giai-thich-3d/dai-1/seg`, mix.wav, voice tới khi user xem và đăng, rồi xoá seg.
