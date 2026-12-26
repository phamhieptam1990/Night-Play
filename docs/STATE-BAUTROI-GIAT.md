# Bầu Trời giật khi bay — mốc (25/12, chưa commit)

## Đã làm
- [x] Giảm phép tính LAND_FS (js/env/terrain.js, glsl.js btWater, mount-glsl.js)
- [x] DPR máy tính <= 1,5 (kp-quality.js), MSAA 2 (bau-troi/js/look/post.js)
- [x] makeAdapt: máy tính hạ khi > 21 ms (3 đợt), bỏ 6/60 khung chậm nhất; hạ thử không nhanh hơn thì trả lại
- [x] FLAP 1,2 Hz: sếu 0,05, đại bàng biển 0,04
- [x] check-cine.js: thêm 1440x900 DPR2 (p95 <= 20 ms); 375x553 39 loài đạt
- [x] 3 khu kia + 390x844 đã đo; ảnh luu-phien-24-12/anh/bautroi-giat.jpg

## LÀM TIẾP TỪ ĐÂY
- [ ] Máy RẢNH (load < 4): `node scripts/bautroi/check-cine.js --size=1440x900` — lần chạy load 12-17 còn 10 FAIL (p95 22-34 ms)
- [ ] Nếu máy rảnh vẫn FAIL: xem khựng lúc mở phim và cảnh biển (p95 còn 21-27 ms)
