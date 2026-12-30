# Video HUMAN-3 - trạng thái (bắt đầu 28/12/2026)
Mã: scripts/video/social/giai-thich-3/ · trung gian: luu-phien-24-12/giai-thich-3d/human-3/ · ra: dang-video-giai-thich/video-3/
- [x] 0. Lời + nguồn
- [x] 1. Giọng (am_michael, speed 0.98) 32,53 s, asr khớp 91/91, mốc phụ đề align.py lệch <= 0,06 s, mix.wav
- [x] 2. Khung tĩnh tự duyệt (stills.sh <ra.jpg> <tỉ lệ %> <giây...>)
- [x] 3. Bản nháp video-3/nhap.mp4 + anh-tung-giay-nhap.jpg -> Opus duyệt, sửa 6 điểm (nháp vòng 1 ở human-3/nhap/)
- [x] 4. Dựng nét xong: video-3/video-3.mp4 32,6 s, 1080x1920, 30 fps, -14,3 LUFS, đỉnh -1,4 dBTP, phụ đề lệch <= 0,06 s
- [x] 5. Kiểm cuối (so khung liên tiếp: chỉ khác ở chỗ đổi phụ đề), bia.jpg, anh-tung-giay.jpg, MO-TA.txt; chờ duyệt

## Lệnh
- Dựng nét: `sh scripts/video/social/giai-thich-3/make.sh net` (khoảng 1016 khung, ~2 s/khung cảnh mạch, ~35 phút; chạy lại được) -> video-3/video-3.mp4
- Bìa: Blender ... --python cover_shot.py -- human-3/stills/cover-raw.png, rồi cover.py <raw> video-3/bia.jpg
- Chỉ ghép lại (tiếng/hậu kỳ): `make.sh ghep-nhap` | `ghep-net`
- Sửa hình: xoá khung tương ứng trong human-3/<nhap|net>/raw/<hand|vessel>/ rồi chạy lại make.sh
- Đổi giọng: voice.py, rồi (venv luu-phien-24-12/cong-cu/asr/venv) asr.py, align.py --ghi

## Vòng sửa lưới (28/12)
- Lưới co cùng nút, đầu sợi vào nút/thành hoặc thuôn nhọn; ít sợi hơn; nút giữ vàng ấm; máy lên cao hơn ở đoạn mạch lành.
- Đã dựng lại khung vessel 155-210 và từ 735, ghép video-3.mp4; bìa và tờ ảnh làm lại. Chờ duyệt.
