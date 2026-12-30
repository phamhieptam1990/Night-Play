# Video Micro 1 (Glass Micro 3D) - trạng thái
Mã: scripts/video/social/giai-thich-micro/ · trung gian: luu-phien-24-12/giai-thich-3d/micro-1/ · ra: dang-video-giai-thich/micro-1/ và kenh/
- [x] 1. Giọng: voice.py (am_michael, speed 1.03) -> voice.wav 32,07 s + timing.json; chép ngược whisper-base.en đúng chữ
- [x] 2. Cảnh + khung tĩnh duyệt 4 vòng (stills.sh <ra.jpg> <giây...>)
- [x] 3. Bản nháp xem từng giây, đã sửa nhịp
- [x] 4. Dựng nét: sh make.sh net (chạy lại được; raw ở micro-1/net/)
- [x] 5. Ảnh kênh: art.py (cell hand cluster astro body) rồi art_post.py
- [ ] 6. Kiểm cuối + bia.jpg, anh-tung-giay.jpg, MO-TA.txt

Phụ đề đã hạ (SUB_Y=1370 trong post.py); đổi chữ chỉ cần: sh make.sh ghep-net
BLENDER XONG
