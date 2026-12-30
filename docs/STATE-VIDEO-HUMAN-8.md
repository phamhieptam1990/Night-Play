# Video HUMAN-8 (vì sao cơ thể run) - trạng thái (29/12/2026)
## LÀM TIẾP
ĐÃ SỬA đợt 2 (29/12), CHỜ DUYỆT: `luu-phien-24-12/dang-video-giai-thich/video-8/video.mp4` (32,2 s, -14,1 LUFS, đỉnh -1,4 dBFS),
`bia.jpg`, `anh-tung-giay.jpg`. Chỉ dựng lại khung 0-133, 395-567, 886-965; khung khác giữ từ `net/raw-9979ab7900`.
Khung mới ở `net/raw-228d65237f`. Khung trung gian CHƯA xoá: duyệt xong thì xoá.
Ngực, thang, delta nay là tấm cơ trơn tự vẽ (`sheets.py`, không còn lấy lưới BodyParts3D); răng/hàm lấy từ BodyParts3D.
Còn yếu: mũi dưới cơ delta nhọn; cảnh đặc hóa toàn hệ cơ 18,9-19,4 s giữ như cũ; độ run/chớp chưa xem phát thật.

Lời: [VIDEO-HUMAN-8-RUN.md](VIDEO-HUMAN-8-RUN.md) · Mã: `scripts/video/social/giai-thich-8/` · Trung gian: `luu-phien-24-12/giai-thich-3d/human-8/`
- [x] 1. Giọng am_michael speed 1.0: 32,2 s; asr khớp đủ 86 chữ; mốc phụ đề đã ghi (lệch wav2vec2 <= 0,2 s)
- [x] 2. Mô hình: `./mk.sh` -> `human-8/model.blend` (đổi model.py, parts.py, rig.py thì dựng lại). Khung tĩnh: `./stills.sh`
- [x] 3. Sửa 7 điểm sau duyệt (gai, tay, mắt, cơ ngực, độ sáng, chữ đè, run); nháp `video-8/nhap.mp4`
- [x] 4. Bản nét · bìa · kiểm (`check.py`: chỉ nhảy ở chỗ cắt cảnh 19,4 s; asr khớp đủ 86 chữ trên tiếng của mp4)

## Mô hình và ghi công
BodyParts3D 4.0 (`mo-hinh/bp3d/`), giấy phép CC BY 4.0 (dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html, cập nhật 27/2/2025).
"BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International" (có chỉnh sửa).
Bộ này không có cơ lưng rộng (tự dựng, parts/model `lats`) và không có cơ thẳng bụng riêng. Cơ ngực: một bên, lật gương.
