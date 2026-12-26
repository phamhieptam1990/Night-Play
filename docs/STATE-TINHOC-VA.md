# STATE: vá lỗi chặn học sinh Tin học lớp 10 (pha T0), nhánh tinhoc-va, worktree game-tinhoc
Không commit/push/deploy, không bump sw.js. Không đụng /Users/lap60775/a4b/game.
[x] robot viết xong, chạy trên mã CHƯA sửa: 87 lỗi (KẸT 4, SAY-CHE 16, BỊ-ĐÈ 48 (một phần dương tính giả svg), CHỮ-RÁC 4, TƯƠNG-PHẢN 15)
[x] 1 truth.js sel.el   [x] 2 engine/js/th-memo.js + th-play.js (mới, đã thêm vào build-tinhoc.js, đã build all)
[x] 3 TH.redoBtn (th-core) cho sortmatch, quiz-pick   [x] 4 th-stage.css: lời linh vật nằm ở ô nhiệm vụ
[x] 5 th-cine.css bỏ lớp phủ trên nút đang chọn   [x] 6 bỏ trừ sao (th-play.js)
[x] thêm: bài 26/27 có 5 tab, tab thứ 5 bị nút toàn màn hình đè → nút chuyển vào ⋯
[x] sửa thêm tương phản ô đang chọn widget cells (bài 22-25, bản tối)
[x] sau sửa fs1 sáng+tối: robot ✓ tất cả đạt; contrast/squeeze b01 b03 b05 b26 ✓; inclusive giống hệt bản cũ (b03 P1:2 có sẵn: nhãn tab bị cắt ở 150%)
[x] tách th-ask.js khỏi th-play.js; sửa truth 8 bit cỡ chữ 4 (thanh phép toán cao 0)
[x] kiểm cuối: robot fs1 + fs4, sáng + tối ✓; config/lessons ✓; contrast, fs-squeeze, mobile-layout ✓; ảnh trước/sau xong
ĐÃ XONG mục 1-6. Chờ người điều phối duyệt. Còn lỗi CÓ SẴN (không sửa): check-inclusive b03 P1:2 (nhãn tab bị cắt khi phóng chữ 150%); check-console.js không quét trang tinhoc (0 trang).
## Lệnh
Server (phải có /shared): python3 -I /private/tmp/claude-501/s/221197755476/scratchpad/srv8124.py  (cổng 8124; mất tệp thì viết lại: phục vụ landing/ + ./shared)
NODE_PATH=/private/tmp/claude-501/s/513309733242/scratchpad/node_modules node scripts/ngoaingu/check-tinhoc-robot.js [--fs=4] [--only=walk|scan] [--shots=dir]
node scripts/ngoaingu/check-tinhoc-config.js ; node scripts/ngoaingu/check-tinhoc-lessons.js
## Dễ vấp
Sửa danh sách JS thì sửa build-tinhoc.js rồi `node scripts/ngoaingu/build-tinhoc.js all`. http.server trong landing/ sẽ 404 /shared (đo sai).
