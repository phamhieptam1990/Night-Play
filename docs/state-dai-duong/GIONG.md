# Mốc: giọng kể "ke" (docs/PLAN-GIONG-KE-TUY-CHON.md), cập nhật 2026-12-24
- [x] Script scripts/shared/gen-giong-ke.py + giong_text.py (--dry khớp plan: 124/27/50/55/57 x vi/en)
- [x] G0: 6 clip + bản nghỉ 0,25 s; trang: /private/tmp/claude-501/s/221197755476/scratchpad/giong/nghe-thu.html (thư mục tạm, mất thì chạy lại lệnh dưới với --ids --out)
- [x] User chốt giọng 24/12, nhịp mặc định 0,12 s.
- [x] Lời chốt vào dữ liệu: scripts/{daiduong,rungxanh,bautroi}/narration-loi.json (mảng = đoạn) -> narration-*.json (text nối "\n\n", doan:1; gen-giong-ke không chia lại). Đại Dương 52, Rừng 68, Trời 58.
- [x] Giọng cũ đọc từng đoạn ≤300 ký tự: scripts/shared/tts-wav.js (server chỉ nhận 300).
- [x] Sinh xong 24/12 (ke + nhe, 4 trang, vi+en đủ). Giọng cũ: gen-voice.js cần env TTS_KEY (thiếu thì 401/400).
- [x] Mốc: do-moc-cau.py <4 trang> rồi do-moc-ref.py <4 trang> (34 clip cũ chia theo tỉ lệ câu của giọng ke). Mốc ke kéo về lúc tiếng bắt đầu (gen-giong-ke.py đã tự làm). Lệch theo dữ liệu -0,10..+0,02 s, 470 clip mỗi giọng.
- [x] Component: landing/giong-ke/ (chép nguyên từ nhánh giong-ke, không sửa); kham-pha/engine/js/kp-{voice,narr,narr-subs}.js + css/kp-narr.css; mục Cài đặt nằm trong kp-settings.js; rx/bt/ld-narration.js còn 7 dòng; phụ đề 2 dòng cho 3 trang.
- [x] dd-audio-url.js thêm ?v=20261224 cho URL R2 (mp3 nhe đổi chữ mà giữ tên, R2 cache immutable). PHẢI đẩy R2 Đại Dương cùng lúc deploy, nếu không R2 còn bản lời cũ.
- [x] Kiểm xong; trang nghe: /private/tmp/claude-501/s/221197755476/scratchpad/giong/nghe-lai.html (4 clip số đo lạ + clip có từ khó đọc).
- [ ] Chờ user nghe; R2 (audio-r2.js 4 trang --go) + deploy; thử iPhone thật.

ID thử: titanic zone-boat-deck · dai-duong zone-sang · rung-xanh zone-tham-la

## Sinh hàng loạt (từ gốc repo; thêm --gap 0.25 nếu user chọn nhịp chậm, dùng cùng giá trị cho mọi trang)
P=tts-server/.venv/bin/python; S=scripts/shared/gen-giong-ke.py
$P $S titanic vi && $P $S titanic en
$P $S dai-duong vi && $P $S dai-duong en   # CHỜ chốt lời văn (G3) rồi mới chạy
$P $S rung-xanh vi && $P $S rung-xanh en
$P $S bau-troi vi && $P $S bau-troi en
$P $S long-dat vi && $P $S long-dat en
Ra: landing/<trang>/audio/ke/<lang>/<id>.mp3 + manifest.json {id:{d,m:[[đầu,cuối] mỗi câu],h}}. Đếm: thêm --dry.

## Dữ liệu
5 trang cùng dạng: data/narration-<lang>.json = {lang, items:[{id,text,file:"audio/<lang>/<id>.mp3"}]}; Titanic thêm cert/soft/nocap.
Sinh từ scripts/{titanic,daiduong,rungxanh,bautroi,longdat}/build-narration.js (+ narration-src.js). Chưa chia đoạn: script gom 2-3 câu.

## Dễ vấp
- TTS: curl 127.0.0.1:8787/health; không sống thì báo, KHÔNG kickstart/restart. Không chạy 2 tiến trình sinh cùng lúc. Không in TTS_KEY.
- VieNeu đọc ngẫu nhiên (có câu 5 từ ra 4,5 s): script đọc lại tối đa 5 lần; dòng log "NGHE LẠI" là câu cần nghe.
- Chạy lại được: bỏ qua clip trùng chữ+giọng+gap (h); đổi một trong số đó thì tự sinh lại.

## Titanic (24/12): mã XONG, commit trên nhánh giong-ke (worktree game-titanic)
- [x] (xong, commit trên nhánh giong-ke, check đạt) Khi titanic en sinh đủ 124: chép landing/titanic/audio/ke sang worktree, chạy `check-giong-ke.js --only=lechUI,lechMoiClip`, commit mp3.
- [ ] 5 clip en giọng cũ chưa có mốc: zone-crows-nest, night-t-15-0005, night-t-15-0830, voyage-route, role-hang-ba-3.
- [x] Đẩy R2 496/496 mp3 + sw v1074 + deploy main 1be4bf69 (24/12). wrangler cần Node ≥20.
- [ ] Gắn landing/giong-ke/ vào 4 trang động vật: hướng dẫn ở game-titanic/docs/STATE-GIONG-KE.md; đợi B2 xong.
