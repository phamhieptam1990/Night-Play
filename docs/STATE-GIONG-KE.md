# Giọng kể (nhánh giong-ke), cập nhật 2026-12-24 — chưa commit/deploy/R2
- [x] Component landing/giong-ke/ (giong-ke.js logic + phụ đề theo mốc, giong-ke-ui.js + .css)
- [x] Titanic: tt-audio-url/narrate/role/audio-ui; gen-shell thêm 3 tệp; sw.js KHÔNG đổi (audio/ke cùng máy chủ tự lưu khi dùng)
- [x] Mốc giọng cũ: scripts/shared/do-moc-cau.py (chép từ repo chính) -> audio/{vi,en}/manifest.json; vi 124/124, en 119/124
      (5 clip en chia theo chữ: zone-crows-nest night-t-15-0005 night-t-15-0830 voyage-route role-hang-ba-3)
- [x] Kiểm: scripts/titanic/check-giong-ke.js (server landing/ cổng 8126) đạt; check-contrast 3 theme fs1/fs4 đạt
- [ ] Chép audio/ke từ repo chính: vi 124/124, en 60/124 (cả manifest.json); chép xong chạy check --only=lechUI,lechMoiClip
- [ ] R2: node scripts/titanic/audio-r2.js --go (đã quét audio/ke/*.mp3; manifest.json phát cùng máy chủ, phải deploy kèm)
- [ ] Thử iPhone thật; bump sw.js khi deploy

## Gắn vào 4 trang (rung-xanh, bau-troi, long-dat, dai-duong)
1. xx-audio-url.js: import { nguon } từ '../../giong-ke/giong-ke.js'. HTMLAudio: list = nguon(file, { bases: base ? [base, ''] : [''] });
   sự kiện 'error' thì sang list[i+1], hết danh sách thì chỉ phụ đề. (WebAudio: dùng taiGiong(file, { bases }).)
2. xx-narration.js: onDoi(() => đang kể thì play(lại các mục còn dở)); tải trước cũng qua nguon().
3. Phụ đề: moc = await mocCau(file, giong); chayPhuDe(phuDe(text, ms, moc, chia), () => audio.currentTime, hien).
4. Cài đặt: hopGiong({ lang, nghe(giong, onHet) -> 'phat'|'thieu'|'huy', dung(), tat }); CSS tự nạp, màu lấy biến --fill/--tint-ink/--label-2/--separator.
5. Mốc: do-moc-cau.py <trang> cho giọng cũ; thêm 3 tệp giong-ke vào danh sách offline của trang nếu có.
