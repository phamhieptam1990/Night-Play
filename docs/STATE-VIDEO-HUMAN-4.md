# Video HUMAN-4 - trạng thái (bắt đầu 28/12/2026)
Mã: scripts/video/social/giai-thich-4/ · trung gian: luu-phien-24-12/giai-thich-3d/human-4/ · ra: dang-video-giai-thich/video-4/
- [x] 0. Lời + nguồn
- [x] 1. Giọng vòng 2 (am_michael, speed 1.12, lời cuối rút) 18,93 s, asr khớp chữ 42/42, phụ đề lệch <= 0,10 s, mix -14,1 LUFS
- [x] 2. Khung thử + tờ 5 khung/giây không phụ đề đã tự duyệt
- [x] 3. Nháp vòng 2 (sửa 6 điểm nhịp): giai-thich-3d/human-4/nhap/ (nhap.mp4, anh-nua-giay-nhap.jpg, anh-5khung-4-13s-khong-phu-de.jpg) -> DỪNG, chờ Opus duyệt
- [x] 4. Dựng nét 28/12 (sửa 6 lỗi hình sau nháp 2, giữ nguyên chuyển động): video-4/human/ và video-4/micro/
- [x] 5. Kiểm cuối: 1080x1920, 30 fps, 19,00 s, -14,1 LUFS, đỉnh -1,5 dBFS, phụ đề lệch <= 0,03 s, hai bản chỉ khác tên kênh; bìa, MO-TA.txt, anh-tung-giay.jpg

## Lệnh
- `sh scripts/video/social/giai-thich-4/make.sh thu|nhap|net` · `ghep-*` chỉ ghép lại tiếng/hậu kỳ
- Đường chạy, máy quay, địa hình: motion.py; đo hai vai: `python check.py`; khung lẻ: `stills.sh <ra.jpg> 34 <giây...>`
- Bìa: Blender ... --python cover_shot.py -- <ra.png> 11.9, rồi `python cover.py <ra.png> <bia.jpg> "<tên kênh>"`
- Trước khi dựng lại hình phải xoá human-4/<thu|nhap|net>/raw (net/raw đang được giữ)

## Còn yếu (bản nét)
- Thùy chạy 4-8 s nhỏ và nhẹ hơn nháp 2 (đổi để không đè vi khuẩn); 8,6 s mép phần trước thân hơi lởm chởm sát đuôi vi khuẩn.
- Vồ lần 2: hai thùy khép xong thành khối tròn, còn một chấm lỗ tối nhỏ ở 10,7-10,9 s; cú "kẹp" chỉ rõ ở 10,4-10,6 s.
- 17 s tên kênh vừa hiện còn mờ, nằm trên bạch cầu ở góc phải; rõ từ 17,3 s.
- Nối vòng bằng chồng mờ.

## Quyết định user (28/12): một video, hai kênh
- Video 4 đăng CẢ Glass Human 3D và Glass Micro 3D. Cảnh, lời, giọng, màu giữ nguyên, hình chỉ dựng một lần.
- Tên kênh chỉ ở lớp chữ (post.py tham số 4, cover.py tham số 3). Nháp một bản (`KENH="Glass Micro 3D" make.sh ghep-nhap`).
