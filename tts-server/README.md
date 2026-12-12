# Dịch vụ giọng đọc thử (Kokoro tiếng Anh + VieNeu tiếng Việt) — có stream
Chạy trên máy để thử độ trễ. Chưa nối vào Học thử.

## Cài (một lần)
    python3 -m venv tts-server/.venv
    tts-server/.venv/bin/pip install kokoro-onnx soundfile vieneu
VieNeu tự tải mô hình từ Hugging Face lần đầu (tắt bằng `VIENEU=off`).
Kokoro cần 2 tệp mô hình (Apache-2.0, ~350 MB) trong `~/Downloads` (hoặc đặt `KOKORO_DIR`): `kokoro-v1.0.onnx`, `voices-v1.0.bin`
(tải ở https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).

## Chạy
    tts-server/.venv/bin/python tts-server/server.py        # http://127.0.0.1:8787, tắt: Ctrl+C

## Gọi
    curl -X POST localhost:8787/tts.wav -H 'content-type: application/json' -d '{"text":"Hello there!","voice":"af_heart"}'  # tiếng Việt: '{"text":"Chào bạn!","lang":"vi","voice":"Trúc Ly"}' -o a.wav
    POST /tts  → PCM 16-bit mono 24 kHz, Transfer-Encoding: chunked, mỗi câu xong là gửi ngay (câu đầu xả sớm ở dấu phẩy nếu ≥ 25 ký tự)
    GET /voices (en + vi), GET /health      Mỗi lần gọi in dòng "[tts] … câu đầu X ms · xong Y ms".

## Đo trên Mac (2026-12-06, giọng af_heart)
câu 5 ký tự: câu đầu 1,09 s · 62 ký tự: 1,34 s (xong 2,3 s cho 3,5 s âm thanh) · 105 ký tự: 1,15 s (xong 3,5 s cho 5,7 s âm thanh).
Giấy phép: espeak-ng (GPL-3) do kokoro-onnx dùng để đổi chữ → âm vị; cân nhắc trước khi chạy thương mại.
VieNeu (giọng Trúc Ly, đã khởi động nóng): câu đầu ra sau ~0,17–0,25 s; 4,6 s âm thanh xong sau 1,4 s (nhanh hơn thời gian thực ~3×). Lần gọi đầu sau khi bật chậm hơn nhiều (đã tự chạy thử một lần lúc khởi động).

## Stream (2026-12-06)
`POST /tts` trả PCM theo mẩu; cổng Worker `/api/roleplay/tts` với `{"stream":true}` chuyển tiếp từng mẩu (audio/L16) và trình duyệt phát ngay bằng WebAudio (rp-tts-play.js).
Đo qua cổng trên Mac: tiếng Việt (VieNeu) byte đầu ~0,8 s; tiếng Anh (Kokoro fp32) ~1,5–2,2 s; với `KOKORO_MODEL=kokoro-quant-convinteger.onnx` (bản lượng tử) ~1,1 s (chất giọng chưa nghe duyệt).

## Tiếng Nhật + tiếng Hàn (2026-12-08)
- **Nhật (`lang:"ja"`)**: Kokoro (giọng jf_alpha, jf_gongitsune, jf_nezumi, jf_tebukuro, jm_kumo). espeak-ng không đọc được chữ Hán → server đổi chữ → âm vị bằng `misaki[ja]` (`pip install "misaki[ja]"` trong `.venv`, dùng fugashi + unidic-lite, không cần biên dịch) rồi đưa vào Kokoro (`is_phonemes=True`).
- **Hàn (`lang:"ko"`)**: Kokoro KHÔNG có giọng Hàn → dùng MeloTTS (MIT, một giọng "KR") trong `.venv-melo` (Python 3.11: `brew install python@3.11`, `pip install git+https://github.com/myshell-ai/MeloTTS.git`, `pip install "setuptools<81" unidic-lite`).
  Chạy `tts-server/.venv-melo/bin/python tts-server/melo_ko.py` (cổng 8788); `server.py` chuyển lang `ko` sang đó. Lần đầu tải mô hình ~140 s.
  Gỡ `mecab-python3` khỏi `.venv-melo` (đè thư mục `mecab` của python-mecab-ko vì macOS không phân biệt hoa thường) và sửa `melo/text/japanese.py`: `MeCab = None` khi không có, `_TAGGER = MeCab.Tagger() if MeCab else None`.
- Đo (Mac): Nhật 1,6 s âm thanh / 0,7 s; Hàn 2,9 s âm thanh / 1,9 s (nhanh ~1,5× thời gian thực).
- launchd: `vn.nightplay.tts-server`, `vn.nightplay.tts-tunnel`, `vn.nightplay.tts-melo` (~/Library/LaunchAgents). Cổng Worker: biến `TTS_LANGS` (mặc định en,vi,ja,ko).

## Kiểm lỗi ngữ pháp (LanguageTool, 2026-12-11)
Dịch vụ launchd `vn.nightplay.lt` (Java 17 Homebrew + LanguageTool 6.6 ở `~/Library/Application Support/nightplay/languagetool/`, cổng 127.0.0.1:8081, không dữ liệu n-gram).
`server.py` chuyển tiếp `POST /lt/v2/check` (form-urlencoded, cùng khoá `x-tts-key`) sang đó → dùng chung đường hầm `tts.nightplay.vn`; Node/Worker gọi `${LT_SERVER_URL || TTS_SERVER_URL}/lt/v2/check` (khoá TTS_SERVER_KEY). Cần khởi động lại `vn.nightplay.tts-server` một lần để có đường chuyển tiếp.
Ngôn ngữ: en-US/GB…, ja-JP (ít luật). KHÔNG có ko, vi.

## Dịch đoạn văn (LibreTranslate, 2026-12-12)
Dịch vụ launchd `vn.nightplay.libretranslate` (LibreTranslate 1.10 AGPL + Argos, venv Python 3.11 ở `~/Library/Application Support/nightplay/libretranslate/venv`, mô hình ở `…/libretranslate/data`,
cổng 127.0.0.1:5005 — 5000 bị AirPlay của macOS chiếm). Chỉ nạp `--load-only vi,en,ja,ko` (ja↔vi, ko↔vi đi vòng qua tiếng Anh). Cài:
`python3.11 -m venv venv && venv/bin/pip install libretranslate`, rồi `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/vn.nightplay.libretranslate.plist` (lần đầu tự tải mô hình ~670 MB).
`server.py` chuyển tiếp `POST /tr/translate` (JSON, cùng khoá `x-tts-key`) sang đó; Node/Worker gọi `${TRANSLATE_SERVER_URL || TTS_SERVER_URL}/tr/translate` (server/ng-translate.js → `/api/ng/translate`).
RAM ~0,9 GB, đĩa ~1,1 GB (venv 432 MB + mô hình 668 MB).

## Đọc chữ trong ảnh (PaddleOCR, 2026-12-12)
`tts-server/ocr_server.py` qua launchd `vn.nightplay.ocr` (PaddleOCR 3.8 + paddlepaddle 3.3 CPU, venv Python 3.11 ở `~/Library/Application Support/nightplay/ocr/venv`, mô hình ở `…/ocr/models`),
cổng 127.0.0.1:8790, nạp sẵn mô hình `OCR_PRELOAD=en,ja,ko` (phát hiện PP-OCRv5_mobile_det + nhận dạng latin / PP-OCRv5_mobile (Nhật) / korean). Cài: `venv/bin/pip install paddlepaddle paddleocr`.
`server.py` chuyển tiếp `POST /ocr` sang đó; Node/Worker gọi `${OCR_SERVER_URL || TTS_SERVER_URL}/ocr` (server/ng-ocr.js → `/api/ng/ocr`). PaddleOCR chưa có mô hình tiếng Việt: ảnh chữ Việt
mất dấu → trình duyệt tự đọc lại bằng Tesseract.js (vie). Dự phòng khi máy chủ bận/tắt: Tesseract.js trong trình duyệt (`/shared/vendor/tesseract/`).
**Bật cho bản thật**: khởi động lại `vn.nightplay.tts-server` một lần (để có `/tr/translate` và `/ocr`) — đường hầm `tts.nightplay.vn` và khoá giữ nguyên, không cần biến môi trường mới trên Netlify.
