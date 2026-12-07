# Kế hoạch: sinh sẵn giọng đọc cho Học Vui (không VPS, không tải mô hình ở máy người dùng)

Cập nhật: 2026-12-07 · Trạng thái: **SINH GIỌNG XONG (P0–P3, P2a, P2b); CÒN NGHE DUYỆT + KIỂM TRÌNH DUYỆT THẬT** · Liên quan: docs/PLAN-NGOAINGU-TTS-GIONG-THAT.md (Ngoại Ngữ dùng server riêng, không dính plan này)

## 1. Giọng đã chốt (2026-12-07)
- Tiếng Anh: **Kokoro `af_bella`** (nữ Mỹ).
- Tiếng Việt: **VieNeu "Mỹ Duyên"** (nữ, giọng Nam, đọc truyện).
- Một cặp giọng cho cả Học Vui (Toán/Tiếng Việt/Tiếng Anh, Vườn, Kho, Lớp truyện…). Không phân giọng theo nhân vật.

## 2. Vì sao sinh sẵn
Người dùng chỉ phát file `<audio>`: tức thì, không tốn RAM, không crash máy yếu/iPhone, không cần server. Mọi thứ chạy MỘT LẦN trên máy chủ site (Mac) rồi commit file mp3.

## 3. Hạ tầng đã có (tái dùng, không viết lại)
- `learn/voice.js`: `Voice.say/speak/sayMix`; tìm file `shared/audio/voice/<who>/<key>.mp3` theo `index.json`, **không có thì lui về giọng máy**. `splitMix` đã tách câu Việt+Anh thành từng đoạn, mỗi đoạn một giọng.
- `scripts/learn/voice-list.js` (liệt kê câu → csv), `voice-index.js` (tạo index.json).
- `tts-server/server.py`: Kokoro + VieNeu chạy trên Mac, `POST /tts.wav {text,lang,voice}`; mô hình Kokoro đã có ở `~/Downloads`.

## 4. Thay đổi thiết kế cần làm
1. **Khoá file theo (ngôn ngữ, văn bản), bỏ nhân vật.** Hiện `key(who,text)` nên cùng một câu của 3 nhân vật thành 3 file. Đổi thành `<lang>/<hash(text)>.mp3` → số file giảm ~3 lần, từ vựng dùng chung mọi môn. `voice.js` vẫn tương thích: nếu không thấy khoá mới thì lui về giọng máy.
2. **Chia nhỏ index.json theo ngôn ngữ/nhóm** (đừng một tệp khổng lồ): tải lười khi vào mục cần. Không đưa toàn bộ mp3 vào precache của `sw.js`; chỉ cache khi đã phát.
3. **Đọc lẫn Việt+Anh**: gen theo ĐOẠN do `splitMix` tách (đúng cách trình duyệt sẽ ghép), nên bộ sinh phải gọi chính `Voice.splitMix` để mã trùng khớp. Đoạn Anh dùng chung clip với từ vựng.
4. Văn bản đưa cho VieNeu đi qua `Voice.spoken(text,"vi")` (âm ghép "ch"→"chờ", chữ "ă/â"…) nhưng **mã file tính theo văn bản gốc**.

## 5. Nội dung cần giọng (ưu tiên giảm dần)
| Ưu tiên | Nguồn | Số lượng ước | Ghi chú |
|---|---|---|---|
| P0 | Câu cố định: `voice-list.js` hiện 72 câu (lời linh vật Kho, Adventure, chào theo trí nhớ, Sen Sen) | ~72 (sau bỏ nhân vật còn ít hơn) | làm trước để thử cả đường ống |
| P1 | Từ vựng + câu mẫu Tiếng Anh/Tiếng Việt trong `learn/lang/data-*.js` (colors, themes, sentences, v1*, readVi, stories…) | ~500 chuỗi Anh + vài trăm chuỗi Việt | dùng nhiều nhất, lợi nhất |
| P2 | Lời truyện/lời thoại: `learn/story/data`, `learn/lop`, `learn/quan-kem/data`, `learn/nha-bi`, `learn/khu-cho` | vài trăm–vài nghìn | cần viết bộ rút văn bản riêng từng nơi |
| P3 | Đề Toán/Tiếng Việt sinh ngẫu nhiên (số thay đổi) | không hữu hạn | KHÔNG sinh trước; giữ giọng máy, hoặc ghép từ clip số (0–1000) + khung câu (xem mục 8) |

Dung lượng ước: clip trung bình ~2 s, mono 24 kHz, mp3 ~32 kbps ≈ 8 KB → 3.000 clip ≈ 25 MB (opus/webm nhỏ hơn ~2×).

## 6. Quy trình sinh (chạy trên Mac, offline)
1. Bộ rút văn bản: mở rộng `voice-list.js` (hoặc tách `scripts/learn/voice-collect-*.js` theo nguồn, mỗi tệp ≤ 400 dòng) → danh sách `{lang, text, segKey}` đã khử trùng.
2. `scripts/learn/voice-gen.py`: đọc danh sách, bỏ qua clip đã có (chạy lại được), gọi `tts-server` (`/tts.wav`), chuẩn hoá âm lượng, cắt khoảng lặng đầu/cuối, mã hoá mp3/opus, ghi `shared/audio/voice/<lang>/<key>.mp3`. Có `--limit`, `--only P0`, ghi nhật ký lỗi.
3. `voice-index.js` cập nhật theo khoá mới, chia nhỏ.
4. Báo cáo: số clip, tổng MB, câu nào lỗi/quá dài/phát âm lạ.
5. **Nghe duyệt**: trang `learn/voice-test.html` thêm chế độ nghe mẫu ngẫu nhiên theo nhóm; chủ site duyệt câu phát âm sai → đưa vào bảng sửa chính tả riêng (`voice-fix.json`: văn bản → văn bản đọc), chạy lại chỉ các clip đó.

## 7. Việc phải kiểm trước
- Máy chưa có **ffmpeg** (cần `brew install ffmpeg`, hoặc dùng `lameenc`/`pydub` trong venv).
- Kokoro tiếng Anh dùng espeak-ng (GPL-3): chỉ sinh file một lần ở máy chủ site, không chạy làm dịch vụ cho người dùng. Cân nhắc khi dùng thương mại.
- Kiểm VieNeu với số, chữ viết tắt, dấu câu, từ mượn; Kokoro với từ lạ/tên riêng.
- iPhone: phát `<audio>` trong cú chạm (đã có cổng), thử Safari thật.
- Arcade/game Pop không dùng giọng (xem memory: TTS làm lag iPhone): chỉ Học Vui.

## 8. Quyết định của chủ site (2026-12-07)
- Đổi khoá file theo (ngôn ngữ, văn bản): DUYỆT.
- Đề Toán số ngẫu nhiên: LÀM P3 = ghép clip số + khung câu.
- Tốc độ đọc: giữ nguyên, không sinh bản chậm.
- Kokoro sinh bình thường (chấp nhận espeak-ng, chỉ sinh offline một lần).

## 9. Đã làm (2026-12-07) và số đo
- Khoá file `Voice.key(lang, text)` với `norm()` (không phân hoa/thường, bỏ dấu câu): "Hello!", "hello?" dùng chung tệp. Thư mục `shared/audio/voice/<en|vi>/<mã>.mp3`.
- `scripts/learn/voice-csv.js` (khử trùng, ghi csv), `voice-list.js` (P0, 56 câu sau khử trùng), `voice-collect-lang.js` (P1: 1.479 câu = 1.069 Việt + 410 Anh), `voice-gen.py` (mp3 32 kbps mono, cắt lặng, chuẩn hoá -3 dB; chạy lại được; `scripts/learn/voice-fix.json` để sửa phát âm).
- Đo: câu dài ~15 KB/clip (P0 56 câu = 839 KB, 90 s). Từ đơn nhỏ hơn nhiều.
- Dùng pip `lameenc` trong venv của tts-server thay cho ffmpeg (không cần cài gì vào hệ thống).


## 10. P3 — ghép số + khung câu (thiết kế)
- Gen: số 0–100 (vi + en) + mảnh "trăm / nghìn / triệu / linh / lẻ" (vi) và "hundred / thousand / million / and" (en). Số lớn hơn 100 đọc bằng chuỗi mảnh. Clip số khoá theo chính chữ số ("6") để runtime tra thẳng.
- Khung câu: gom mọi mẫu đề trong `learn/content/bank-*.js`, `qtypes*.js` (phần chữ cố định giữa các số: "cộng", "trừ", "bằng mấy", "Có mấy …", "Số liền sau của"…) → clip khung.
- Runtime (`voice.js`): thêm `sayParts(text, lang)`: cắt đề thành [chữ][số][chữ]…; NẾU mọi mảnh đều có trong index thì phát lần lượt (hàng đợi `<audio>`, bắt đầu mảnh sau ngay khi mảnh trước xong), NGƯỢC LẠI lui về giọng máy cho cả câu (không nửa file nửa máy).
- Số thập phân, phân số, đơn vị: làm sau nếu cần; vẫn lui về giọng máy.

## 10a. KẾT QUẢ P2b (2026-12-07): XONG SINH GIỌNG
Khu Chợ 154 clip (2,2 MB) · Vườn Thú 177 (1,1 MB) · Lớp 2.537 (22,3 MB, 85 phút) · Vườn Thú ghép thành 720 (7,2 MB) · 0 lỗi · `index.json` = 7.405 tệp · cả thư mục `shared/audio/voice` = 84 MB. Mục 10b bên dưới chỉ cần khi sinh thêm/sinh lại.

## 10b. TIẾP TỤC SAU KHI DỪNG (cập nhật 2026-12-07; phần sinh giọng đã XONG, chỉ dùng khi thêm câu mới)
Khi chủ site nhắn "start / làm tiếp": làm đúng các bước này, không hỏi lại. `voice-gen.py` bỏ qua clip đã có nên chạy lại an toàn.
1. Kiểm `tts-server`: `curl -s http://127.0.0.1:8787/health`. Chết thì chạy nền `tts-server/.venv/bin/python tts-server/server.py`, đợi `/health` lên.
2. Chạy lần lượt (mỗi lệnh một lần, đợi xong): `voice-gen.py` với các csv trong `shared/audio/voice/`: `danh-sach-khucho.csv`, `danh-sach-vuonthu.csv`, `danh-sach-lop.csv` (≈2.764 câu, lâu nhất), `danh-sach-vuonthu-ghep.csv` (720 câu). Lệnh: `tts-server/.venv/bin/python scripts/learn/voice-gen.py <csv>`.
3. Chạy `/Users/lap60775/.nvm/versions/node/v18.20.8/bin/node scripts/learn/voice-index.js` (node phải gọi bằng đường dẫn đầy đủ; settings.json đã cho phép `node scripts/learn/*` và tts-server python).
4. Báo số clip/MB/lỗi, tích checklist mục P2b, ghi số đo vào mục 9.
Đã xong trước khi dừng: P0, P1, P3, P2a (truyện), Quán Kem (index 3.817 tệp). Mã rút văn bản đã viết xong cho Khu Chợ/Vườn Thú/Lớp; cầu nối `learn/voice-nptts.js` đã gắn vào quan-kem, khu-cho, vuon-thu (+sw.js). Chưa commit.
Còn lại sau khi sinh xong: chủ site nghe duyệt mẫu; kiểm Chrome/iPhone thật (Quán Kem, Khu Chợ, Vườn Thú phát tệp qua cầu nối); `check-filesize.js` cho tệp mới.

## 11. Checklist
- [x] Chốt giọng: af_bella (Anh) + Mỹ Duyên (Việt); tts-server chạy được cả hai
- [x] Đổi khoá file sang `<lang>/<hash>` (+ norm); sửa voice.js, voice-test.html, voice-list.js, voice-index.js
- [x] `voice-gen.py` + P0 (56 câu) sinh xong, 0 lỗi
- [x] Bộ rút P1 `voice-collect-lang.js` (1.479 câu)
- [x] Sinh P0 + P1: 1.535 clip, 0 lỗi, 9,6 MB, 23 phút
- [x] P3 mã nguồn: `learn/voice-parts.js` (số 0–999.999 → mảnh chữ; `tryParts` ghép tệp, thiếu mảnh thì lui về giọng máy cho cả câu), nối vào `voice.js` (`onStop`, gọi `tryParts` khi chưa có tệp), thêm thẻ script vào 12 trang learn + `sw.js`
- [x] P3 sinh: `scripts/learn/voice-collect-speak.js` (mô phỏng speak.js, 1.231 mục: câu đề cố định + khung chữ giữa các số + mảnh số) → 1.057 clip mới, 0 lỗi, index = 2.592 tệp
- [x] P3 kiểm bằng Node (chủ site chạy 2026-12-07): ghép đúng "6 cộng 3 bằng", "125 trừ 38", "2345 cộng 1005", tiếng Anh OK; số thập phân/từ lạ/câu không số → `false` (lui giọng máy); 0 mảnh số thiếu. Csv sạch, không có ký tự vô hình.
- [ ] P3 kiểm trong Chrome thật; chưa NGHE độ tự nhiên của câu ghép (khoảng ngắt giữa mảnh)
- [x] P2a mã nguồn: `scripts/learn/voice-collect-story.js` (lời kể 71 bản đồ truyện {vi,en} + câu linh vật chạm) → `danh-sach-truyen.csv`; `voice-csv.js` thêm `addFixed` (nguyên câu, chữ số → chữ) và `addUi` (mô phỏng `Voice.speak`). **ĐÃ CHẠY 2026-12-07**: 980 câu (506 Việt, 474 Anh) → sinh 971 clip mới, 0 lỗi, 16,3 MB, 38 phút; index = 3.563 tệp
- [x] P2b Quán Kem XONG 2026-12-07: `voice-collect-quankem.js` (264 câu: lời tĩnh + đơn MỘT món) → 254 clip mới, 0 lỗi, 1,7 MB; index = 3.817 tệp. Quán Kem/Khu Chợ/Vườn Thú gọi thẳng `NPTTS.speak` (không qua `Voice.say`) nên thêm cầu nối `learn/voice-nptts.js` (có tệp → phát tệp, không → giọng máy); MỚI GẮN vào quan-kem/index.html + sw.js, chưa thử trong trình duyệt. Khu Chợ, Vườn Thú cần bộ rút riêng rồi gắn cùng cầu nối.
- [x] P2b mã nguồn 2026-12-07 (đang sinh nền, xem số đo khi xong): `voice-collect-khucho.js` (165 câu: tên món, đơn MỘT món, lời công thức bếp), `voice-collect-vuonthu.js` (181 câu: mẫu câu × 30 tên thú + tên loài lai), `voice-collect-lop.js` (2.764 câu từ 78 bài `learn/content/lessons`: 2.514 Việt + 250 Anh). Cầu nối `voice-nptts.js` gắn vào quan-kem, khu-cho, vuon-thu (PHẢI nạp sau voice.js + voice-parts.js). Nhà Bi: KHÔNG có lời đọc (không gọi Voice/NPTTS), bỏ qua. Chưa thu: đơn nhiều món Khu Chợ, câu hỏi Qbank ngẫu nhiên, "A và B ghép thành …", tên thú + từ chủ đề.
- [x] (cũ, đã thay bằng dòng trên; XONG) P2b còn lại (gốc ghi chú Quán Kem: `learn/quan-kem/data/*.js`: chỉ câu tĩnh say.thanks/retry/table + tên vị; câu gọi món có số + tên món ghép → để giọng máy), Nhà Bi (`learn/nha-bi/js`), Khu Chợ (`learn/khu-cho/js`), Lớp (`learn/lop/js`), Vườn Thú
- [ ] **Nghe duyệt** mẫu ngẫu nhiên P0/P1 (chủ site), ghi câu sai vào `voice-fix.json`
- [ ] Kiểm bằng trình duyệt thật: `Voice.say` phát đúng tệp mới, câu thiếu lui về giọng máy, iPhone Safari (bước này bị chặn quyền trong phiên, cần chủ site cho phép chạy Chrome)
- [x] P2: bộ rút lời truyện/Lớp/Quán Kem/Khu Chợ/Vườn Thú (Nhà Bi không có lời đọc)
- [x] P3: sinh clip số + khung câu, `tryParts` (xem mục 11 dòng P3)
- [ ] Chia nhỏ `index.json` theo ngôn ngữ, tải lười; không precache mp3 trong sw.js
- [ ] Sửa tên cho đúng quy ước tệp: kiểm `scripts/learn/check-filesize.js` với các tệp mới
