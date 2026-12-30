# Video 1 Glass Cosmos 3D (hố đen): trạng thái (29/12/2026)
Lời/hình: [VIDEO-COSMOS-1-HO-DEN.md](VIDEO-COSMOS-1-HO-DEN.md). Mã: `scripts/video/social/giai-thich-cosmos-1/` (chạy bằng `make.sh`).
Trung gian: `/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-1/`. Sản phẩm: `.../dang-video-giai-thich/cosmos-1/`.

## ĐÃ XONG BẢN NÉT (29/12/2026), chờ người dùng xem và tự đăng
`video.mp4` (1080x1920, 30 khung/giây, 35,8 s, -14,0 LUFS, đỉnh -1,6 dBTP, ~184 MB), `bia.jpg`, `anh-tung-giay.jpg`, `MO-TA.txt`.
Khung gốc giữ ở `cosmos-1/net/` (bg, fg, jpg). Muốn tệp nhẹ hơn chỉ cần nén lại từ `net/jpg` + `mix.wav` (hàm `mux` trong make.sh).
Ảnh bìa: `python cover.py net/bg/00336.jpg bia.jpg`. Khung tĩnh lẻ: `sh duyet.sh <giây...>`.

## Mã
- `actor_model.py` (đồ, mũ, xương), `actor_boots.py` (ủng), `actor_rig.py` (dáng, trọng số), `actor_path.py` (cảnh 5: kéo theo đường cong, hai chân chập một sợi).
- Lưới người: `GEO-body_male_realistic`, Blender Studio Human Base Meshes (CC0).
- Đổi director/shader/actor thì xoá khung cũ trong `net/` trước khi dựng lại (khung đã có được bỏ qua).

## Còn yếu
- Cảnh 5: trước 20 s hai ủng còn tách nhẹ trước khi chập; một bàn tay chạy dọc thân ở khoảng 21 s.
- Cảnh 2: ủng trái ra ngoài mép khung. Mặt thủy tinh sau kính chỉ thấy lờ mờ.
- Cảnh góc nhìn chính mắt (NASA) và ảnh phản chiếu kính mũ là dựng kiểu minh hoạ, không dò tia.
