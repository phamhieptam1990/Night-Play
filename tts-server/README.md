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
