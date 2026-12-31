# STATE Rubik: hướng chuẩn (31/12)

Chưa commit, chưa deploy, chưa bump sw.js. `landing/rubik/shell.json` đã sinh lại (có rb-huong.js, rb-settings-hold.js).

## Quy ước
- Một nguồn: `landing/rubik/js/rb-huong.js` (`RB.home`). Mặc định vàng trên, trắng đáy, xanh lá trước, mọi cỡ 2-5.
- `RB.state.SOLVED` (trắng trên) không đổi nghĩa: bộ giải, kiểm hợp lệ, quét, bịt mắt.
- Cài đặt "Cách cầm khối" (`hold`) áp cho chơi tự do, xáo, thư viện, luyện công thức, hẹn giờ trên khối ảo, thử thách ngày, chữ thập.
- Bài học, khoá học: luôn `RB.home.LESSON` (vàng trên); người chọn cách khác thấy một dòng báo.
- Còn trắng trên: quét camera, nhập màu tay (tab Giải), bịt mắt, xáo WCA ở Hẹn giờ, bài "Cầm khối đúng cách" lúc đầu.
- Cỡ chẵn không có tâm: `anim.faces()` theo dõi nước x y z, đọc thật khi khối đã giải; lưu cùng khối đang chơi (`rb-resume.faces`).
- Lời giải 2×2/4×4 có thể về đích ở hướng khác: `RB.home.keep` thêm nước x y z.

## Cài đặt thêm
- `keycolor` (theo màu khối / một màu), `spin` (khối tự xoay khi chờ, mặc định tắt).
- "Đặt lại mặc định": `rb-defaults.js` KEYS + LOCAL; giữ ngôn ngữ, tiến độ, khối đang chơi dở (và cỡ khối của nó).

## Giới hạn đã biết
- Thanh "Công thức nhanh" vẽ hình gợi ý theo hệ của phương pháp học (trắng đáy), không theo "Cách cầm khối".
- Chưa thử trên iPhone thật.

## Kiểm
Máy chủ tĩnh cổng 8131 phục vụ `landing/` và `/shared/`.
`NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-huong-chuan.js` (ONLY=sizes|lessons|alg|hold|shots, SHOTS=<thư mục>)
`... node scripts/rubik/check-dat-lai.js` (đặt lại mặc định, công tắc tự xoay, khoá cài đặt mới chưa khai báo).
Ảnh: `/Users/lap60775/a4b/luu-phien-24-12/anh/rubik-huong-chuan/`.

## Kết quả kiểm (31/12)
- Đạt: mọi check-*.js đã chạy (kể cả nut-che, kp-khong-che, huong-chuan, dat-lai), trừ case-gen.
- case-gen: chỉ lỗi giới hạn thời gian (< 50 ms) khi máy bận; bản HEAD cũng lỗi.
- Máy chủ tĩnh phải trả 204 cho `/api/t`, nếu không nhiều bài báo lỗi 404 giả.
