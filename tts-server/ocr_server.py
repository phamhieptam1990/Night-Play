#!/usr/bin/env python3
"""Đọc chữ trong ảnh (OCR) cho "Chụp ảnh → dịch" của Từ điển Ngoại Ngữ: PaddleOCR (Apache-2.0) tự chạy trên Mac, launchd vn.nightplay.ocr, 127.0.0.1:8790.
   API: POST /ocr {"image": "<base64 JPEG/PNG>", "lang": "en"|"vi"|"ja"|"ko"} → {"text": "...", "lines": n}.  GET /health.
   Mô hình: phát hiện PP-OCRv5_mobile_det + nhận dạng theo ngôn ngữ: en/vi → latin_PP-OCRv5_mobile_rec, ja → PP-OCRv5_mobile_rec, ko → korean_PP-OCRv5_mobile_rec. Tải lười, giữ trong bộ nhớ.
   Không lưu ảnh. Node gọi qua server/ng-ocr.js (OCR_SERVER_URL hoặc TTS_SERVER_URL/ocr qua tts-server/server.py). Venv: ~/Library/Application Support/nightplay/ocr/venv."""
import base64, io, json, os, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
os.environ.setdefault("PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK", "True")
import numpy as np
from PIL import Image
from paddleocr import PaddleOCR

PORT = int(os.environ.get("PORT", "8790"))
HOST = os.environ.get("HOST", "127.0.0.1")
MAXB = 3_000_000
LATIN, JA, KO = "latin_PP-OCRv5_mobile_rec", "PP-OCRv5_mobile_rec", "korean_PP-OCRv5_mobile_rec"   # PP-OCRv5_mobile_rec: Trung/Nhật/Anh; latin: Anh + Việt có dấu
LANG = {"en": LATIN, "vi": LATIN, "ja": JA, "ko": KO}
MODELS, LOCK = {}, threading.Lock()

def model(code):
    with LOCK:
        if code not in MODELS:
            MODELS[code] = PaddleOCR(text_detection_model_name="PP-OCRv5_mobile_det", text_recognition_model_name=code, use_doc_orientation_classify=False,
                                     use_doc_unwarping=False, use_textline_orientation=False)
        return MODELS[code]

def read(img_bytes, lang):
    im = Image.open(io.BytesIO(img_bytes)).convert("RGB")
    im.thumbnail((1600, 1600))
    res = model(LANG.get(lang, LATIN)).predict(np.array(im)[:, :, ::-1])
    lines = []
    for r in res:
        for t, s in zip(r["rec_texts"], r["rec_scores"]):
            if t.strip() and s >= 0.5: lines.append(t.strip())
    return lines

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _json(self, code, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        self._json(200, {"ok": True, "loaded": sorted(MODELS)}) if self.path == "/health" else self._json(404, {"error": "not_found"})
    def do_POST(self):
        if self.path != "/ocr": return self._json(404, {"error": "not_found"})
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAXB: return self._json(413, {"error": "too_large"})
        try:
            b = json.loads(self.rfile.read(n) or b"{}")
            lines = read(base64.b64decode(str(b.get("image") or "")), str(b.get("lang") or "en"))
            self._json(200, {"text": "\n".join(lines), "lines": len(lines)})
        except Exception as e:
            self._json(500, {"error": "ocr_failed"})

if __name__ == "__main__":
    if os.environ.get("OCR_PRELOAD"): [model(LANG[c]) for c in os.environ["OCR_PRELOAD"].split(",") if c in LANG]
    ThreadingHTTPServer((HOST, PORT), H).serve_forever()
