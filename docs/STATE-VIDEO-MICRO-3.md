# Video MICRO-3 (nặn mụn) - trạng thái (29/12/2026)
Lời: [VIDEO-MICRO-3-NAN-MUN.md](VIDEO-MICRO-3-NAN-MUN.md) · Mã: `scripts/video/social/giai-thich-micro-3/` (`make.sh giong|nhap|net|tiep-*|ghep-*`)
Trung gian: `luu-phien-24-12/giai-thich-3d/micro-3/` · Ra: `luu-phien-24-12/dang-video-giai-thich/micro-3/`
- [x] 1. Giọng am_michael speed 0.92: 32,17 s, mốc phụ đề (wav2vec2) lệch <= 0,12 s
- [x] 2. Khung tĩnh ba cảnh (`stills.sh <ra.jpg> <giây...>`): mặt da + hai ngón tay, nang lông nửa bổ, bạch cầu đã tắt
- [x] 3. Nháp `micro-3/nhap.mp4` + `anh-tung-giay-nhap.jpg` + `chuyen-canh-nhap.jpg`; 32,2 s, -14,3 LUFS, đỉnh -1,5 dBTP; asr 90 từ (chỉ nghe "Pus" thành "Plus", wav2vec nghe "Poss")
- [x] 3b. `bia.jpg` + `MO-TA.txt`
- [x] 4. Duyệt hướng; sửa 4 chỗ (ô định vị, đẩy hai chiều, hạt trắng, nửa dưới mặt da + gốc ngón)
- [x] 5. Bản nét `micro-3/video.mp4` 1080x1920 30 khung/giây, 32,2 s, 24 MB, -14,3 LUFS, đỉnh -1,5 dBTP + `anh-tung-giay.jpg`, `chuyen-canh.jpg`, `bia.jpg`
- [ ] 6. Chờ user xem bản nét (chưa commit)

Mã cảnh: `skin.py`, `finger.py`, `pore.py`, `contents.py`, `field.py`; dòng thời gian `timeline.py`; chữ và chuyển cảnh `post.py`.
`make.sh nhap|net` xoá khung cũ rồi dựng lại; `tiep-nhap` dựng tiếp khung còn thiếu.
