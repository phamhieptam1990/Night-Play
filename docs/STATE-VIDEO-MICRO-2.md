# Video MICRO-2 - trạng thái (bắt đầu 28/12/2026)
Mã: scripts/video/social/giai-thich-micro-2/ · trung gian: luu-phien-24-12/giai-thich-3d/micro-2/ · ra: dang-video-giai-thich/micro-2/
- [x] 0. Lời + nguồn
- [x] 1. Giọng am_michael speed 1.0, 34,87 s (giữ nguyên lời); mốc phụ đề đo wav2vec2
- [x] 2. Khung tĩnh tự duyệt
- [x] 3. Bản nháp + tờ ảnh (28/12) -> Opus duyệt, yêu cầu sửa 5 điểm
- [x] 4. Sửa 5 điểm (đám tế bào + mắt/gan xếp chéo; người to hơn + sợi xoắn kép kéo căng; búi tròn vào nhân; vòng gen + hạt thủy tinh; sợi trong nhân mảnh + đoạn xoắn kép), dựng nét
- [x] 5. video.mp4, bia.jpg, anh-tung-giay.jpg, MO-TA.txt trong dang-video-giai-thich/micro-2/. CHỜ user duyệt, chưa đăng, chưa commit

- [x] 6. Opus duyệt đạt; sửa nhãn EYE/LIVER dính đúng tế bào (tags.py, chỉ hậu kỳ). Đã xoá nhap/, net/jpg, net/ca.mov; giữ net/raw

## Lệnh
- Nét: `sh scripts/video/social/giai-thich-micro-2/make.sh net` -> dang-video-giai-thich/micro-2/video.mp4
- Nháp: `make.sh nhap` -> giai-thich-3d/micro-2/nhap/nhap.mp4; khung tĩnh: `stills.sh <ra.jpg> <tỉ lệ %> <giây...>`
- Chỉ ghép lại tiếng/hậu kỳ: `make.sh ghep-net`; bìa: cover.py; kiểm nối lặp: check_loop.py <thư mục jpg>
- Sửa hình: xoá giai-thich-3d/micro-2/net/raw/<cell|tall|dna|fold|twins> rồi chạy lại make.sh
