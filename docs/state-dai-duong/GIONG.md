# Mốc: giọng kể "ke" (docs/PLAN-GIONG-KE-TUY-CHON.md), cập nhật 2026-12-24
- [x] Script scripts/shared/gen-giong-ke.py + giong_text.py (--dry khớp plan: 124/27/50/55/57 x vi/en)
- [x] G0: 6 clip + bản nghỉ 0,25 s; trang: /private/tmp/claude-501/s/221197755476/scratchpad/giong/nghe-thu.html (thư mục tạm, mất thì chạy lại lệnh dưới với --ids --out)
- [ ] BƯỚC KẾ: user nghe và duyệt giọng + nhịp (--gap). CHƯA DUYỆT thì KHÔNG sinh hàng loạt.
- [ ] Sau duyệt: sinh hàng loạt -> G1 hàm giongUrl -> UI -> R2 (chưa kiểm audio-r2.js có đẩy audio/ke/ không)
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
