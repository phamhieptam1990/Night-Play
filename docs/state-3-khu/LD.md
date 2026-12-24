## LÀM TIẾP TỪ ĐÂY (D1b XONG 16:00 24/12, chờ Opus duyệt; CHƯA commit/deploy)
- Đã làm mục 1-9. Ảnh: /Users/lap60775/a4b/luu-phien-24-12/anh/d1b-{desk,mobile,ipad,loai,fs4}.jpg
- Đỉnh tam giác: điện thoại 130k (nhảy/kéo), iPad 127k, máy tính 280k; lệnh vẽ tối đa 47; contrast + mobile-layout đạt.
- Kiểm lại: C=/Users/lap60775/a4b/luu-phien-24-12/cong-cu; NODE_PATH=$C/node_modules node $C/longdat/{shot.js <ra> 390x844 z0,mam,rex,sea | jump.js | low.js <ra>}
- Còn hở: hang sâu/nước ngầm vẫn một loài mỗi nơi (không có mô hình CC đúng loài; đã loại olm GigaScience 512fe731, d63d27ee chỉ có đầu); chưa thử iPhone/iPad thật.
- Sửa mô hình lại: TT_TOOLS=<node_modules gltf-transform,meshoptimizer,sharp> node scripts/longdat/build-models.js (picks: cutBase, tris 16000)

# Lòng Đất điện ảnh: mốc (pha D1 = look + env 4 tầng) — CHƯA commit
- [x] 1. Rà mô hình (bảng cận cảnh), tìm mô hình sống CC0/CC BY, ảnh bề mặt CC0
- [x] 2. js/look (đèn đội đầu, bụi, hậu kỳ, nước)
- [x] 3. js/env (giếng hang có khối, 4 tầng), tổ cắt ngang 3D
- [x] 4. Con vật: một chủ thể, đóng khung; hoá thạch + 3 cảnh thời đại "Dựng lại"
- [x] 5. Kiểm: ảnh, số đo, contrast, mobile-layout, fs1/fs4, q=low, reduceMotion

## Kết quả (2026-12-24)
- Ảnh: scratchpad/ba-khu/ld-{mobile,desk,hoathach,loai}.jpg. Nguồn: docs/LONGDAT-ENV-NGUON.md.
- Chưa đạt/chưa kiểm: chưa thử iPhone thật; nhảy xa giữa tầng có vài khung vượt 150k (~170-200k);
  HUD che một phần chủ thể (nhất là fs4); hang sâu chỉ có dơi, nước ngầm chỉ có cá hang; bọ ba thuỳ trong cảnh biển khó thấy.

## D1b (bắt đầu 2026-12-24)
- [x] 1. Lửng: cắt bệ thạch cao, chân chạm đất
- [x] 2. Cá hang mù: có khối, bơi giữa nước, trong mờ hồng
- [x] 3. Ba cảnh thời đại có khối (đất, sương, sáng, cây, lớp xa); Phấn Trắng không cỏ; bọ ba thuỳ rõ
- [x] 4. Thêm (đã tìm, không có mô hình đúng) · mô hình đúng loài cho hang sâu, nước ngầm
- [x] 5. Nhãn "Dựng lại" + HUD không che chủ thể (fs4)
- [x] 6. Không khung nào vượt 150k tam giác (điện thoại)
- [x] 7. Trình xem 3D trong thẻ dùng đúng mô hình của cảnh
- [x] 8. Dựng lại trang loai/
- [x] 9. Kiểm mọi thiết bị, contrast, số đo, ảnh ghép d1b-*.jpg
