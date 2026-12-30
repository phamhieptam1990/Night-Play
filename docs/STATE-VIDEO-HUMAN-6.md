# Video HUMAN-6 (ngủ vẫn thở) - trạng thái (bắt đầu 29/12/2026)
Lời: [VIDEO-HUMAN-6-NGU-VAN-THO.md](VIDEO-HUMAN-6-NGU-VAN-THO.md) · Mã: `scripts/video/social/giai-thich-6/` (`make.sh giong|nhap|net|ghep-*`)
Trung gian: `luu-phien-24-12/giai-thich-3d/human-6/` · Ra: `luu-phien-24-12/dang-video-giai-thich/video-6/`
- [x] 1. Giọng am_michael speed 0.935: 33,0 s, asr khớp 82/82 từ, mốc phụ đề (wav2vec2) lệch <= 0,12 s
- [x] 2. Khung tĩnh (`stills.sh <ra.jpg> <giây...>`), đã tự sửa 4 vòng
- [x] 3. Nháp `video-6/nhap.mp4` (33,1 s, -14,3 LUFS, đỉnh -1,5 dBTP, asr 82/82) + `anh-tung-giay-nhap.jpg` + `chuyen-canh.jpg`
- [x] 4. `video-6/bia.jpg` (`cover.py <khung nét giây 0> <ra.jpg>`) + `MO-TA.txt`
- [x] 5. Nháp duyệt; sửa mắt nhắm (`eyes.py`), nối đại não - thân não, chấm SENSORS và góc máy đoạn máu
- [x] 6. Bản nét `video-6/video.mp4` 1080x1920 30 khung/giây, 33,1 s, 24 MB, -14,3 LUFS, đỉnh -1,5 dBTP
      + `anh-tung-giay.jpg`, `mat-nham.jpg`, `bia.jpg` (từ khung nét). Khung trung gian đã dọn.

Một thế giới duy nhất, máy bay liên tục (không cắt cảnh): `body.py` `pose.py` `organs.py` `brain.py` `blood.py` `room.py`; mốc và máy ở `timeline.py`.
Khung trung gian đã xoá: sửa hình thì `make.sh net` dựng lại toàn bộ (991 khung).
