# STATE: Tin học v3 "lướt để hiểu", bài b05 "Căn nhà mất điện" (nhánh tinhoc-va, worktree game-tinhoc)
Chưa commit/push/deploy, không bump sw.js, không gắn menu. Trang noindex: /tinhoc/luot/b05/ (V1 chờ người dùng thử trên điện thoại).
## Đã dựng (robot chạm thật đạt, đã xem ảnh)
- [x] 1 Đúng/Sai  [x] 2 AND (nối tiếp)  [x] 3 OR (song song)  [x] 4 NOT (kéo mặt trời)  [x] 5 XOR (cầu thang 2 chiều thật)
- [x] 6 bảng chân trị bóng đèn, ô "?" tua lại đúng tầng  [x] 7 cửa hầm (A và B) hoặc C  [x] 8 tự chế + ảnh 9:16, clip 5s, link thách
- [x] "Ghi lại" (đủ ý SGK) cuối bài; bản phẳng khi không WebGL (?flat=1 để thử); cỡ chữ theo ng-rp-fs; giảm chuyển động
## Mã
landing/tinhoc/luot/core/ = khung dùng chung (stage, pager, mat, geo, wire, fx, sound, ui). b05/ = cảnh (floors1, floors2, table,
door, mine, gates, house, props, actors, bulbs, logic, export, notes, flat). Three dùng lại /vu-tru/lib/three.module.min.js.
Lời trong cảnh ở b05/logic.js. Lưu tiến độ: localStorage th-luot-b05.
## Kiểm
Máy chủ: python3 scripts/ngoaingu/serve-tinhoc.py 8124 0.0.0.0
Robot (trong scratchpad phiên 221197755476/luot/, mất thì viết lại): walk.js <w> <h> <fs> <tag> (đi 8 cảnh), extra.js, perf.js.
Số đo (Chrome headless trên Mac): 57-60 fps, 32-78 lệnh vẽ (cảnh 7: 77, quá mốc 60), 17-24k tam giác, tải 797 KB chưa nén (~218 KB gzip).
## Còn
Chưa thử iPhone/Android thật (fps, quay clip, chia sẻ cần https), chưa cho học sinh thật chơi. Điểm nhạt: cảnh 6 vẫn là dạng bảng,
thanh nút cảnh 8 còn giống app, phòng chỉ chiếm ~40% chiều cao ở 390×844.
