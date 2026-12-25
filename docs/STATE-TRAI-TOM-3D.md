# STATE: 3D trại tôm
## Mốc 3 (25/12): sửa cảnh thả ao, chữ in trên bao, 4 bộ màu - CHỜ DUYỆT, chưa commit
- Chặng 5: bao đã mở nằm trên mặt ao (bag-open.js); mặt cắt liền một tấm nước + bùn + đất + rễ (pond-land.js `section`); tôm con toả từ miệng bao (pond-fry.js).
- Chặng 0/1/6 bản dọc và 0/6 bản ngang: lùi máy/dịch tôm cho trọn càng (poses.js).
- Bao chặng 4 in chữ hồng như bao thật (bag.js `labelTexture`, phông /shared/fonts, không QR).
- Dựng cảnh: vẽ nháp một lần sau khi dựng (post.warm) để cuộn tới không khựng.
- Màu (PLAN §14): giá trị ở js/tom3d/mau.js; `setMau(id)`, mount đọc `<html data-mau>` (mặc định duong), chuyển 0,5 s bằng uniform.
- Ảnh tĩnh theo bộ: img/canh/<id>/canh-0..6-{doc,ngang}.webp (<= 90 KB). img/canh-*.webp cũ (nền xanh lá) còn giữ tới khi trang đổi đường dẫn.

## Mốc 2
- Chặng 4: bãi giao tôm sớm mai bên bờ kênh (yard.js, backdrop.js), bao buộc túm, thùng xốp đầy bao.
- Mô hình: models/tom-cang-xanh.glb, nguồn ở models/nguon.json. Trang thử: thu-3d.html.

## Kiểm
`node scripts/tomgiong/3d/server.js <cổng>` rồi `check.js <thư mục ảnh> [kiem|anh] [cổng] [--co=...] [--nhom=chang,nhay,cham,huy,mau] [--mau=duong,...]`.
Chụp ảnh tĩnh 4 bộ: mode `anh`, chia 2 tiến trình (`--mau=duong,ngoc` và `--mau=la,dem`).

## Còn lại
- Trang: gọi `setMau` khi có sự kiện `doi-mau`; đổi ảnh tĩnh sang img/canh/<id>/.
- Đo trên điện thoại/iPad thật (mới đo Chrome trên Mac). 1180x820 có lần đo ra 45-55 fps; đo so cũ/mới liền nhau đều 60, coi là do máy bận.
- Dựng trước cảnh 3, 4, 5 có tác vụ 150-200 ms trong vài giây đầu (lúc đang ở chặng 0).
- Hình vẫn là dựng bằng mã: xe, rặng cây, quạt nước nhìn gần còn đơn giản; bao mở ở chặng 5 chưa in chữ, nhìn hơi giống tấm màng.

## Mốc 4 (25/12): chặng 5 đổi sang bao buộc miệng thả nổi (xong, chưa commit)
- Bỏ bag-open.js. st-pond.js dùng makeBag (chữ HUY HOÀNG), chìm 0,42 chiều cao riêng, nghiêng nhẹ, nhấp nhô, vòng sóng (pond-land waterTop `size`); bag.js thêm tham số `wet` (vạch nước, phần chìm ngả màu).
- Tôm con thành 5 đàn thưa gần đáy và bó chà (pond-fry.js). Hậu cảnh nhoè, nhạt (backdrop `soft`), tăng xoá phông chặng 5; bản dọc đất ngả sớm về --sau.
- Đã chụp lại img/canh/<id>/canh-5-* và img/canh-5-* (bản cũ lấy bộ la). check.js thêm `--chang=`.
- API thêm (không đổi §11): `viTri(id)` -> {x, y, hien} (px trên canvas, neo bám xương, hien=false khi khuất/ngoài khung) và `danKhung()` -> {x, y, w, h} | null; js/tom3d/anchor.js, ~0,35 ms/khung.

## Trang Bệnh dùng 3D (25/12, mốc 5)
- `mount(canvas, {soi: true})` + `soi(n)` (0 cả con, 1..5): máy quay tới chỗ có dấu hiệu (`soi.js`), tô minh hoạ trong shader (`benh-to.js`, thuộc tính `aXet` đuôi..đầu / bụng..lưng tính ở tư thế gốc). Chế độ soi không dựng các chặng phim. Hợp đồng §11 giữ nguyên, phim trang chủ không đổi (uBenh = 0).
- Sườn giáp bị buộc vào xương chân nên shader coi đỉnh chân cao hơn .46 là giáp; neo phụ "mang" ở `anchor.js`.
- Ảnh tĩnh `img/canh/benh-0..5.webp` (khi không WebGL hoặc giảm chuyển động): `scripts/tomgiong/3d/benh-anh.js --cong=...`. Đổi shader hoặc mô hình thì chụp lại.
- Đã chạy 3d/check.js nhóm chang (390x844, 1440x900, 844x390), nhay, cham, huy, mau: đạt, 60-61 fps, 0 lỗi console.
