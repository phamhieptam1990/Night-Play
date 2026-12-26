# STATE C2: vá sổ b26-b32, rồi b13, b14 (đồ hoạ)
Worktree game-tinhoc. KHÔNG commit/push/deploy.

## Mốc
- Việc 1 XONG: nguyên nhân là sổ b26-b32 luôn nền sáng, theme tối thì fn.css đổi #snd và chấm thành trắng mờ (loa nằm ngoài #so nên fn-so.css không đè).
  Sửa ở core/fn-so.css (bỏ 2 dòng vá riêng trong order-so.css), gate.js đo thêm loa + chấm sổ (>= 3:1).
  Đo trước -> sau: loa tối 1.06-1.16 -> 8.6; chấm thường sáng 2.0-2.1 -> 5.07; chấm tối b28-b30 1.0 -> 5.0.
  Script đo tạm: scratchpad b13b14/m-b13.js. CÒN: chưa chạy lại gate trọn b26-b32.
- b13 dựng xong: 7 cảnh + sổ (luot/b13), core/draw-bool.js; walk-b13 375x553 đạt, extra-b13 đạt (hình học 35895 điểm, 0 sai), sotay đạt. CÒN: gate sáng/tối, inclusive, ảnh nộp.
- b14 dựng xong: 7 cảnh + sổ (luot/b14), core/draw-bezier.js + draw-textpath.js. CÒN: walk/extra/sotay/gate/inclusive, ảnh nộp.
- b13, b14: walk 8 cấu hình đạt (320..1440, fs1/fs4, sáng/tối), extra + sotay đạt. Đang chạy gate (scratchpad b13b14/gates-b13.sh).
- gate sáng b13, b14: đạt 10 cỡ (b13 320 fs4 sổ 6 đã đổi tên trang, đo lại cùng lượt tối). Đang chạy gate tối.
- b14 gate tối: sửa đáp án sát mép (core/draw-so.css) + đổi câu đố ngắn. Còn: inclusive, ảnh nộp, gate trọn lần cuối.
- inclusive b13/b14 P1:0 P2:0; ảnh nộp anh/b13-du.jpg, b14-du.jpg xong. Đang chạy lượt kiểm cuối (scratchpad b13b14/final-b13.sh -> final.log).
