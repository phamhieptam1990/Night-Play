# Video 2 Glass Human 3D (nuốt nước) - trạng thái
Mã: scripts/video/social/giai-thich-2/ · trung gian: luu-phien-24-12/giai-thich-3d/human-2/ · ra: dang-video-giai-thich/video-2/
- [x] 1. Giọng: voice.py (am_michael, speed 1.04) -> voice.wav 32,33 s + timing.json; asr.py (venv luu-phien-24-12/cong-cu/asr) khớp 97/97 chữ
- [x] Tiếng: sound.py -> mix.wav
- [x] 2. Khung tĩnh duyệt 5 vòng (stills.sh)
- [x] 3. Bản nháp xem từng giây, đã sửa
- [x] 4. Dựng nét xong (970 khung, ~0,9 s/khung); sửa hình: xoá khung trong human-2/net/raw rồi sh make.sh net
- [x] 5. Kiểm cuối: 32,40 s, -14,2 LUFS, đỉnh -1,3 dBFS; bia.jpg (cover.py net/raw/00162.png 5.4), anh-tung-giay.jpg, MO-TA.txt

## Vòng sửa 2 (7 điểm, 27/12 đêm) - đã dựng lại, video-2.mp4 lúc 22:09
- Mốc phụ đề: align.py (venv asr, wav2vec2) ghi "sub" vào timing.json; chạy lại voice.py thì phải chạy `align.py --ghi` (trên mix/voice).
- Nước: water.py (giọt bắn, bọt, tuần hoàn). Tay: hand.py. Nhãn/vòng "Feel it move"/giảm sáng dưới phụ đề: post.py.
- Vòng 3: tay thả lỏng (hand.py), giây 4-8 góc nghiêng; bìa dựng riêng: cover_shot.py -> human-2/stills/cover-raw.png rồi cover.py <raw> 0 <ra.jpg>
