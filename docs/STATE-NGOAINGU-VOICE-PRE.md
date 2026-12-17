# Giọng thật sinh sẵn cho nút loa Ngoại Ngữ

Trạng thái 2026-12-17: giọng mặc định (en af_sarah, ja jf_alpha, ko KR) ĐÃ SINH XONG; ~26.800/27.023 mp3 ĐÃ ĐẨY R2, đang đẩy nốt ~200 tệp rồi mới đẩy 3 index (index lên thì clip bật ngay, không cần deploy lại). am_michael en: 4.617/6.617 từ vựng, sinh nền ĐANG TẠM DỪNG (chạy lại: `nohup scripts/ngoaingu/voice-pre-supervisor.sh > /dev/null 2>&1 & disown`). Bản deploy v2026.12.17-2 (sw v1005) đã lên. P1 chưa sinh. vi không sinh.

## ĐỪNG viết lại: đẩy R2 và trạng thái (cập nhật 2026-12-17)
- Lệnh đẩy R2 (trong repo): `scripts/ngoaingu/voice-pre-r2-push.sh [<ngôn-ngữ>/<thư-mục-giọng> ...]`. Mặc định (không tham số): `en/af-sarah ja/jf-alpha ko/kr`. Giọng khác: `en/am-michael` (đẩy cả mp3 lẫn `index.en.am-michael.json`). Luồng song song: biến `PARALLEL` (mặc định 14). Con đẩy 1 tệp: `scripts/ngoaingu/voice-pre-r2-put.sh <đường dẫn tương đối trong landing/ngoaingu/audio/voice/>`.
- **Sau khi đẩy index mới: tăng `INDEX_VER` trong `landing/ngoaingu/js/learn/voice-pre-key.js` rồi deploy** (Cloudflare phục vụ index max-age 1 năm; trình duyệt gọi `index.<lang>.<giọng>.json?v=<INDEX_VER>`, sw.js khoá index gồm ?v; tên tệp trên R2 không đổi).
- Chạy nền: `nohup scripts/ngoaingu/voice-pre-r2-push.sh > landing/ngoaingu/audio/voice/r2-upload.log 2>&1 & disown`.
- Tệp trạng thái (đều trong .gitignore): `r2-done.txt` (đã đẩy, chạy lại bỏ qua), `r2-errors.log` (lỗi 4 lần thử), `r2-upload.log` (nhật ký). Index chỉ đẩy khi mọi mp3 của cặp đó đã có trong r2-done.txt.
- Xem tiến độ: `grep -c . landing/ngoaingu/audio/voice/r2-done.txt`; `tail -n 5 landing/ngoaingu/audio/voice/r2-upload.log`; `pgrep -f voice-pre-r2-push`.
- Chạy lại sau khi dừng/lỗi: chạy lại đúng lệnh trên; tệp đã đẩy tự bỏ qua. Dòng LỖI cũ trong r2-errors.log không chặn việc chạy lại.
- Lưu ý: `r2-done.txt` trong repo bắt đầu trống. Danh sách đã đẩy của đợt 2026-12-17 nằm ở scratchpad (`done.txt`, chỉ đọc); muốn bỏ qua những tệp đó thì chép vào `r2-done.txt` trước khi chạy. `scripts/ngoaingu/voice-r2-upload.sh` là bản cũ (ghi sổ `.r2-done.txt`), dùng `voice-pre-r2-push.sh` thay cho nó.
- Lệnh sinh giọng và supervisor: xem các mục Lệnh và Supervisor bên dưới.

## Thiết kế
- Khoá: `<lang>/<voice-slug>/<hash16>.mp3`; hash16 = djb2 + fnv1a của `"<lang>|<norm(text)>"` (KHÔNG chứa giọng) → đổi/thêm giọng chỉ thêm thư mục, hash giữ nguyên. Một nguồn duy nhất: `landing/ngoaingu/js/learn/voice-pre-key.js` (UMD, dùng cho node + trình duyệt; cấu hình `DEFAULT_VOICE` cũng ở đây).
- Index: `index.<lang>.<voice-slug>.json` = `{v,n,h}`, h = nối token 8 hex (~8 byte/clip; 6.600 clip ≈ 52 KB).
- Runtime: `js/learn/voice-pre.js` (`load/has/play/stop/setBase/setVoiceResolver`), đã được speak-best.js gọi. Gốc URL mặc định `https://voice.nightplay.vn/ngoaingu/` (R2), đổi bằng `window.NG_VOICE_PRE_BASE`/`setBase`. KHÔNG precache sw.js. mp3 bị loại khỏi git (.gitignore) và dist (build.js).
- Giọng sinh = gọi chính tts-server `/tts.wav` (cùng đường nút loa dùng), mp3 32 kbps mono, cắt lặng, chuẩn hoá (như Học Vui).

## Hành vi giọng (từ 2026-12-16)
Giọng clip sinh sẵn = giọng bé CHỌN ở popup (localStorage `ng-rp-voice-<lang>`) nếu nằm trong cặp đã chốt (`VOICES` ở voice-pre-key.js), không thì MẶC ĐỊNH (af_sarah / Trúc Ly / jf_alpha / KR). Giọng theo linh vật KHÔNG còn quyết định clip sinh sẵn. Hệ quả: nút loa phát clip af_sarah dù linh vật là giọng khác; nếu bé chọn giọng ngoài cặp (vd af_heart, Mỹ Duyên) thì không có clip → rơi về đường máy chủ như cũ. Lưu ý: popup chọn giọng (rp-voice-list.js) chưa liệt kê am_michael và Minh Quân → bé chưa thể chọn nam trong UI; cần thêm vào danh sách đó (việc của agent UI).
Nút loa (speak-btn) phát theo ngôn ngữ ĐANG HỌC (en/ja/ko); phần Việt trên thẻ không có nút loa trong các màn course/lesson → chưa cần sinh vi.

## (lịch sử) Giọng mặc định cũ
Nút loa (rp-tts-play.js `voiceFor`) chọn THEO LINH VẬT (persona) nếu người học không tự chọn: EN buddy = af_heart (Kokoro), VI mặc định = Trúc Ly (VieNeu), JA jf_alpha, KO KR (MeloTTS). Bảng theo linh vật: EN af_heart/af_bella/am_fenrir/af_sarah/bf_alice/am_adam/am_liam; VI nữ Trúc Ly/Mỹ Duyên/Thùy Dung/Kim Thanh/Thục Đoan, nam Hải Đăng/Quốc Tuấn/Thái Sơn. Clip sinh sẵn chỉ có cho MỘT giọng/ngôn ngữ (`DEFAULT_VOICE`); linh vật khác giọng → `has()` false → rơi về máy chủ như cũ. Có thể nối `setVoiceResolver(lang => voiceFor(lang))` để bám theo linh vật nếu sinh thêm giọng.

## Số liệu (node scripts/ngoaingu/voice-pre-list.js)
| lang | P0 | P1 | P2 |
|---|---|---|---|
| en | 6.617 (cefr, ielts, exam, chủ đề, khoá) | 11.131 (câu mẫu, cụm, thoại, ngữ pháp, nghe/đọc) | 56.586 (từ điển 41.5k mục + câu từ điển + đồng/trái nghĩa) |
| vi | – | 5.333 (nghĩa) | 11.478 (câu dịch) |
| ja | 3.462 | 3.573 | – |
| ko | 5.473 | 5.619 | – |
Tổng 109.272 clip, ước ~690–850 MB, ~40 giờ sinh → VƯỢT ngưỡng; chỉ en P0 (6.617 clip, ~25 MB thực tế ít hơn: từ đơn ~2 KB, ~2 s/clip với 2 luồng ≈ 3 giờ) và en P1 là hợp lý.

## Lệnh
```
node scripts/ngoaingu/voice-pre-list.js                      # bảng số liệu
node scripts/ngoaingu/voice-pre-list.js --csv --lang en --max-prio 0 [--voice am_adam]   # → landing/ngoaingu/audio/voice/danh-sach-en.csv
export TTS_KEY=$(/usr/libexec/PlistBuddy -c "Print :EnvironmentVariables:TTS_KEY" ~/Library/LaunchAgents/vn.nightplay.tts-server.plist)
tts-server/.venv/bin/python scripts/ngoaingu/voice-pre-gen.py landing/ngoaingu/audio/voice/danh-sach-en.csv --only P0 [--limit N] [--workers 2]   # chạy lại được, bỏ qua tệp có sẵn; lỗi → voice-pre-errors.log
node scripts/ngoaingu/voice-pre-index.js
node scripts/ngoaingu/test-voice-pre.js
```
Thêm P1/P2: chạy lại `--csv --max-prio 1` (hoặc 2) rồi gen (không `--only` hoặc `--only P1`) + index. Thêm giọng mới: `--voice <tên>` ở cả hai bước → thư mục voice-slug mới; sau đó đổi `DEFAULT_VOICE`.
Đẩy R2: bucket `nightplay-voice`, tiền tố `ngoaingu/`: `wrangler r2 object put nightplay-voice/ngoaingu/<đường dẫn> --file landing/ngoaingu/audio/voice/<đường dẫn> --content-type audio/mpeg --remote` (mẫu: scripts/learn/voice-r2-put.sh; index.json dùng application/json). [LỖI THỜI 2026-12-17: đã đẩy R2 bằng scripts/ngoaingu/voice-pre-r2-push.sh, xem mục ĐỪNG viết lại.]

## Việc còn lại
- [CẬP NHẬT 2026-12-17: en/ja/ko P0 đã sinh và đẩy R2; còn lại: chờ 3 index lên, thử trên Chrome/Safari iPhone thật, am_michael và P1.]
- Kiểm CORS/Cache-Control của voice.nightplay.vn cho đường `ngoaingu/` (index.json cần cache ngắn).
- vi/ja/ko: chưa rõ nút loa có đọc phần Việt không; ja/ko chỉ khi cần. Câu có số/ký hiệu: kiểm phát âm một mẫu trước khi sinh P1.
- Chưa có `voice-fix.json` (sửa phát âm) như Học Vui.

## Nhóm bài học / tình huống / nghe-đọc + hàng đợi 2 (2026-12-16 tối)
Nguồn thêm trong `scripts/ngoaingu/voice-pre-sources.js`, tách bằng prio: lesson 10–16 (A1→C2→luyện thi: từ+câu+ngữ pháp+thoại+đề nghe+AI mở/mẫu+bài mẫu của course/<lang>, plans, lessons.<lang>.json), situations 20 (tình huống en/ja/ko + lời giải trợ lý ngữ pháp), readlisten 30 (bài nghe, câu nghe kiểm tra trình độ, từ chú giải bài đọc; bài đọc nguyên văn KHÔNG có nút loa nên không sinh). Khử trùng với P0 (P1 cũ của khoá/tình huống/nghe-đọc được chuyển sang nhóm mới).
Xuất csv: `node scripts/ngoaingu/voice-pre-list.js --csv --group lesson|situations|readlisten [--lang en] [--voice am_michael]` → `danh-sach-<nhóm>-<lang>-<giọng>.csv` (sắp theo bậc).
Số clip (giọng mặc định): lesson en 2.222 · ja 3.169 · ko 2.677; situations en 670 · ja 651 · ko 646; readlisten en 320. Cộng thêm am_michael: lesson 2.222 + situations 670 + readlisten 320. Tổng queue2 = 10.355 (mặc định) + 3.212 (am_michael).
Hàng đợi: `queue.sh` (en af_sarah → en am_michael → ja → ko, P0) rồi `queue2.sh` (tự đợi queue.sh xong; thứ tự lesson en/ja/ko → situations en/ja/ko → readlisten en → am_michael lesson/situations/readlisten; chạy lại voice-pre-index.js sau mỗi bước). Cả hai ở `/private/tmp/claude-501/s/059481039882/scratchpad/` (`queue.sh`, `queue2.sh`, nhật ký `queue.log`, `queue2.log`; lỗi sinh: `landing/ngoaingu/audio/voice/voice-pre-errors.log`). Script nằm ở thư mục tạm: nếu mất, tự viết lại vòng lặp gen theo mẫu trong mục Lệnh. Chưa có nhóm vi.

### Đổi thứ tự (queue3) — thay queue.sh + queue2.sh (đã dừng)
Một hàng đợi duy nhất `/private/tmp/claude-501/s/059481039882/scratchpad/queue3.sh`, nhật ký `queue3.log` (cuối có DONE), `--workers 2`, index chạy lại sau mỗi bước. Thứ tự: en af_sarah P0 → ja P0 → ko P0 → lesson en/ja/ko → situations en/ja/ko → readlisten en → am_michael (P0 en → lesson → situations → readlisten). Bỏ qua clip đã có nên dừng/chạy lại an toàn: `setsid nohup <queue3.sh> > queue3.log &`.

### queue4 (P1 còn lại, tự chạy sau queue3)
`/private/tmp/claude-501/s/059481039882/scratchpad/queue4.sh` (nhật ký `queue4.log`, có DONE cuối): đợi DONE trong queue3.log rồi sinh `danh-sach-p1-en.csv` → `p1-ja` → `p1-ko` (giọng mặc định) → `p1-en-am` (am_michael), `--workers 2`, index sau mỗi bước, bỏ qua clip đã có (csv chứa cả P0 nhưng đã có sẵn nên bị bỏ qua). Số clip P1 còn lại: xem bảng dưới (cột P1). Không P2, không vi. Chạy lại: `nohup queue4.sh > queue4.log 2>&1 & disown`. csv tạo bằng `voice-pre-list.js --csv --lang <l> --max-prio 1 [--voice am_michael]` rồi đổi tên thành danh-sach-p1-*.csv.

## Cache phía máy khách (sw.js, 2026-12-16)
- `sw.js` có cache riêng `ng-voice-v1` (không bị activate xoá): mp3 `voice.nightplay.vn/ngoaingu/**` và `/ngoaingu/audio/voice/*.mp3` = cache-first, CHỈ lưu clip đã được yêu cầu phát (không precache), chỉ khi tải đủ HTTP 200, tối đa 400 clip (xoá cũ nhất theo thứ tự đặt). `<audio>` gửi Range: bản đã lưu được cắt 206 từ blob; chưa lưu thì đi thẳng mạng, nền tải đủ 1 lần không Range rồi lưu. `index.<lang>.<giọng>.json`: mạng trước (1,5 giây), lỗi thì dùng bản lưu. Cần R2 có CORS (index đã cần sẵn).
- Khuyến nghị Cache-Control trên R2 (chưa chạy lệnh): mp3 `public, max-age=31536000, immutable` (tên tệp = hash nội dung + giọng); `index.*.json` `public, max-age=300`.

## Supervisor tự phục hồi (2026-12-16 đêm) — THAY queue3/queue4
Sự cố: tts-server bị kill -9 rồi tự sống lại; trong lúc chết gen nhận "Connection refused" hàng nghìn clip, queue3 chạy lướt và in DONE sai. Sửa:
- `scripts/ngoaingu/voice-pre-gen.py`: lỗi mạng/timeout/5xx/429 → đợi `/health` rồi thử lại backoff 5,15,45,120… s (tối đa 10 lần); chỉ ghi `voice-pre-errors.log` khi 4xx hoặc âm thanh rỗng/wav hỏng. Ghi nguyên tử (`.part` → rename). Cờ mới `--missing` (chỉ in số clip csv còn thiếu trên đĩa).
- `scripts/ngoaingu/voice-pre-supervisor.sh`: duyệt các bước theo thứ tự ưu tiên (P0 mặc định en→ja→ko, lesson, situations, readlisten, am_michael, rồi P1 en→ja→ko→am_michael en); mỗi bước đợi health → gen → index; cuối vòng ĐẾM thiếu thật (csv so mp3); còn thiếu thì nghỉ 60 s lặp lại, tối đa 20 vòng; chỉ ghi `DONE` khi thiếu = 0, bỏ cuộc thì `DONE_PARTIAL <n>`. Dọn `.part` và mp3 0 byte lúc khởi động.
- Chạy: `nohup scripts/ngoaingu/voice-pre-supervisor.sh > /dev/null 2>&1 & disown` (an toàn chạy lại, bỏ qua clip có sẵn; chỉ chạy MỘT bản). Biến: `MAX_ROUNDS`, `WAIT`, `WORKERS`, `STEPS` (danh sách hậu tố csv), `TTS_URL`.
- Theo dõi: `tail -f landing/ngoaingu/audio/voice/supervisor.log` (trong .gitignore: thêm dòng nếu chưa); `pgrep -f voice-pre-supervisor`; đếm `find landing/ngoaingu/audio/voice -name '*.mp3' | wc -l`.
- Dừng: `pkill -f voice-pre-supervisor.sh; pkill -f voice-pre-gen.py`.
