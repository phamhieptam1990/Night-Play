# STATE: Tin học T1 (nhánh tinhoc-va, worktree game-tinhoc) - DỪNG 24/12
Người dùng đã xem và BÁC hướng giao diện: toàn khung viền, không hiệu ứng, giống bài thi. Lỗi ở đặc tả.
KHÔNG làm tiếp giao diện này; chờ đặc tả mới. Chưa commit/push/deploy.

## Dùng lại được
- Chuyển nhiệm vụ thành bước: bài khai `steps:` (lop-10/lessons/b03|b05|b20.js); mỗi bước `{learn:i}` hoặc `{view, m:[nhiệm vụ], text}`;
  say/hint/card lấy từ `missions`. Khung: engine/js/th-steps.js `TH.steps.build(id, def, {onBack, onDone, onLab})`.
  Chưa tự chuyển cho 31 bài còn lại (khai tay).
- Hợp đồng view (engine/js/th-sv-*.js): `TH.stepView[tên](hộp, bước, {def, changed})` → `{ready, check, fix, demo, wrong, next, explore}`.
- Lưu tiến độ tới bước: `th-progress-lop-10[id].st = {i, got}`; sao cũ giữ (lấy max).
- Cờ: `/tinhoc/lop-10/?kieu=moi#b03` (nhớ trong phiên; `?kieu=cu` tắt). Không cờ hoặc bài không có `steps` → kiểu cũ.
- Phòng thí nghiệm: `TH.play.build(..., {lab:true})`.
- Robot: `NODE_PATH=<puppeteer-core> node scripts/ngoaingu/check-tinhoc-steps.js [--fs=4] [--theme=dark] [--size=440x956] [--shots=dir]`
  (phép đo: th-steps-measure.js; đáp án đọc từ view.demo()/wrong()).
- Server: `python3 scripts/ngoaingu/serve-tinhoc.py 8124` (điện thoại cùng Wi-Fi: thêm `0.0.0.0`).
- Sửa danh sách JS/CSS ở build-tinhoc.js rồi `node scripts/ngoaingu/build-tinhoc.js all`.

## Trạng thái kiểm
Robot mới đạt: fs1 sáng/tối, fs4 tối, 440x956. Robot kiểu cũ đạt. Sửa cuối (h1 ẩn, inert khi mở tấm, .th-kw inline-block,
ngắt dòng dài, chip p/q) CHƯA chạy lại robot.
