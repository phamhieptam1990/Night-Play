# P3b "Đạo diễn cảnh chung" (nhánh daiduong, KHÔNG commit/stash/push)
Sở hữu: js/{dd-crowd,dd-lanes,dd-whale,dd-fallback}.js, js/life/{cast,body,swim,actor,school,props,rig}.js, js/look/ (chỉ tinh chỉnh). dd-scene.js dùng chung (đã sửa xong vài dòng). Không sửa js/env, js/cine, models/.
Kế hoạch: docs/PLAN-DAI-DUONG-DIEN-ANH.md. Code đã viết đủ và chạy được (trang không lỗi JS); đang ở bước CHỤP KIỂM + tinh chỉnh.

## Trạng thái: XONG (24/12), chờ Opus duyệt
Lỗi brief 1-9 và phát hiện P2 (a máy chúi, b chuỗi hạt đen, c khối giun ống lơ lửng, d giữ máy quanh (0,0,16), e <=150k mobile): đã sửa, đã chụp kiểm.
Máy kiểm: 13 độ sâu desk+mobile không SAI-DO-SAU/CHAM-DAY; GIAO còn 1 lần ở đàn cánh cụt 80 m (đã cho cả đàn chung pha, chạy lại 80 m sạch). check-life.js: chạm đúng con, reduceMotion 0 m, không lỗi console.

## Tam giác trang (mobile ổn định / đỉnh lúc đổi độ sâu)
5:123k 12:112k 30:105k 80:44k 120:51k 300:45k 600:3-45k 900:45k 1500:27k 2500:71k 5000:81k 7000:63k 9000:50k; sinh vật <=57k, <=21 lệnh vẽ.
desk: trang <=320k, sinh vật <=90k.

## Lệnh kiểm (server :8123 đang chạy; export PUPPETEER=/private/tmp/claude-501/s/513309733242/scratchpad/node_modules/puppeteer-core)
node scripts/daiduong/shot-life.js <ra> desk|mobile 5 12 ... 9000 | 12@hai-quy (ép cảnh); node scripts/daiduong/mont-life.js <ra> desk c.png 5 12; node scripts/daiduong/check-life.js

## Còn yếu (không chặn)
Mực 600 m tối; sứa hơi trắng; cánh cụt/mô hình ít mặt thấy cạnh; loài không có mô hình (cá heo trắng, cá mắt thùng) chỉ gặp qua tab Loài; giun ống chỉ là cụm của env (chạm không ra thẻ); fps iPhone chưa đo.
## Dễ vấp
Cảnh chọn theo "lâu chưa hiện nhất" (life/cast TABLE là thứ tự ưu tiên). store.get dùng chung holder: một cảnh không đặt hai loài cùng mô hình. 404 favicon.svg vô hại.
