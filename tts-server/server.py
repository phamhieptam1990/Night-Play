#!/usr/bin/env python3
"""Dịch vụ giọng đọc THỬ trên máy: Kokoro (tiếng Anh) + VieNeu v3 Turbo (tiếng Việt), STREAM theo đoạn. Chạy: tts-server/.venv/bin/python tts-server/server.py  (cổng 8787)
   Mô hình (kokoro-v1.0.onnx + voices-v1.0.bin): thư mục KOKORO_DIR (mặc định ~/Downloads). Xem tts-server/README.md.
   API:  POST /tts  {"text","lang":"en"|"vi","voice":"af_heart"|"Trúc Ly","speed":1.0}  → audio/L16 (PCM 16-bit mono 24 kHz) CHUNKED: mỗi câu xong là gửi ngay, không đợi hết.
         POST /tts.wav (cùng thân) → một tệp WAV đầy đủ (để nghe thử/đo).   GET /health, GET /voices.
   Header trả về: X-Sample-Rate, X-First-Chunk-Ms (độ trễ tới câu đầu, ở dòng cuối của trailer không có nên gửi qua log).
   Giấy phép: Kokoro Apache-2.0; espeak-ng (GPL-3) do kokoro-onnx dùng để đổi chữ → âm vị: cân nhắc trước khi chạy thương mại. VieNeu: Apache-2.0, bản fp32 CPU (ONNX), tự tải mô hình từ Hugging Face lần đầu; SDK mặc định chèn watermark vào âm thanh (apply_watermark=True). """
import io, json, os, re, struct, sys, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import numpy as np
import espeakng_loader
os.environ.setdefault("ESPEAK_DATA_PATH", os.path.dirname(str(espeakng_loader.get_data_path()).rstrip("/")))   # cách sửa lỗi đường dẫn dữ liệu espeak-ng (gói loader trỏ cứng về máy build)
from kokoro_onnx import Kokoro

DIR = os.path.expanduser(os.environ.get("KOKORO_DIR", "~/Downloads"))
PORT = int(os.environ.get("PORT", "8787"))
LT = os.environ.get("LT_URL", "http://127.0.0.1:8081")   # LanguageTool (kiểm lỗi ngữ pháp)
TR = os.environ.get("TR_URL", "http://127.0.0.1:5005")   # LibreTranslate (dịch đoạn văn, launchd vn.nightplay.libretranslate)
OCR = os.environ.get("OCR_URL", "http://127.0.0.1:8790")   # PaddleOCR (đọc chữ trong ảnh, launchd vn.nightplay.ocr, tts-server/ocr_server.py)
MELO = os.environ.get("MELO_URL", "http://127.0.0.1:8788")   # dịch vụ giọng Hàn (melo_ko.py)
HOST = os.environ.get("HOST", "127.0.0.1")   # đặt 0.0.0.0 khi chạy trên VPS (kèm TTS_KEY)
KEY = os.environ.get("TTS_KEY", "")   # có đặt thì mọi yêu cầu /tts* phải kèm header x-tts-key
K = Kokoro(os.path.join(DIR, os.environ.get("KOKORO_MODEL", "kokoro-v1.0.onnx")), os.path.join(DIR, "voices-v1.0.bin"))   # KOKORO_MODEL=kokoro-quant-convinteger.onnx: bản lượng tử (nhẹ hơn)
VOICES = sorted(K.get_voices())
LOCK_K = threading.Lock()
LOCK_V = threading.Lock()   # mỗi mô hình chạy một yêu cầu một lúc
VN = None
VN_VOICES = []
if os.environ.get("VIENEU", "on") != "off":
    from vieneu import Vieneu
    VN = Vieneu()
    VN_VOICES = [v[1] for v in VN.list_preset_voices()]
    VN_DEFAULT = "Trúc Ly" if "Trúc Ly" in VN_VOICES else VN_VOICES[0]
    for _ in VN.infer_stream("Xin chào.", voice=VN_DEFAULT): pass   # chạy thử một lần cho nóng máy
SR = 24000
MAXC = 300

def chunks(text):
    """Cắt thành các đoạn để stream: câu đầu xả SỚM ở dấu phẩy nếu đã ≥ 25 ký tự; các câu sau theo dấu chấm."""
    text = re.sub(r"\s+", " ", text).strip()
    parts = [p.strip() for p in re.findall(r"[^.!?…。！？]+[.!?…。！？]*", text) if p.strip()]
    if parts and len(parts[0]) >= 40:
        m = re.search(r"^(.{25,}?[,;:—])\s+(.+)$", parts[0])
        if m: parts[0:1] = [m.group(1), m.group(2)]
    return parts

def pcm16(a):
    return (np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()

def to24k(a, sr):
    a = np.asarray(a, dtype=np.float32).reshape(-1)
    if sr == SR: return a
    if sr == 48000: n = len(a) // 2 * 2; return (a[:n:2] + a[1:n:2]) / 2   # 48 kHz → 24 kHz (trung bình hai mẫu)
    return np.interp(np.linspace(0, len(a) - 1, int(len(a) * SR / sr)), np.arange(len(a)), a).astype(np.float32)

_JA = None
def ja_g2p():
    global _JA
    if _JA is None:
        from misaki import ja
        _JA = ja.JAG2P()
    return _JA

def synth(text, voice, speed, lang):
    if lang == "vi":
        if VN is None: raise RuntimeError("no_vieneu")
        with LOCK_V:
            for a in VN.infer_stream(re.sub(r"\s+", " ", text).strip(), voice=voice):
                yield pcm16(to24k(a, 48000))
        return
    if lang == "ko":   # tiếng Hàn: dịch vụ MeloTTS riêng (tts-server/melo_ko.py, cổng 8788, Python 3.11) trả PCM 24 kHz theo từng câu
        for c in chunks(text):
            r = urllib.request.Request(MELO + "/pcm", data=json.dumps({"text": c, "speed": speed}).encode(), headers={"content-type": "application/json"})
            with urllib.request.urlopen(r, timeout=60) as f: yield f.read()
        return
    for c in chunks(text):
        with LOCK_K:
            if lang == "ja":   # tiếng Nhật: đổi chữ (cả chữ Hán) → âm vị bằng misaki rồi đưa thẳng vào Kokoro (espeak-ng không đọc được chữ Hán)
                a, _ = K.create(ja_g2p()(c), voice=voice, speed=speed, lang="ja", is_phonemes=True)
            else:
                a, _ = K.create(c, voice=voice, speed=speed, lang=lang)
        yield pcm16(a)

def wav(data):
    h = b"RIFF" + struct.pack("<I", 36 + len(data)) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, SR, SR * 2, 2, 16) + b"data" + struct.pack("<I", len(data))
    return h + data

class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def _json(self, code, obj):
        b = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path == "/health": return self._json(200, {"ok": True, "sr": SR})
        if self.path == "/voices": return self._json(200, {"en": VOICES, "vi": VN_VOICES})
        self._json(404, {"error": "not_found"})
    def _lt(self):   # chuyển tiếp kiểm lỗi sang LanguageTool trên máy (vn.nightplay.lt, 127.0.0.1:8081) qua cùng đường hầm + cùng khoá x-tts-key
        if KEY and self.headers.get("x-tts-key") != KEY: return self._json(401, {"error": "key"})
        try:
            n = min(int(self.headers.get("Content-Length") or 0), 20000)
            r = urllib.request.Request(LT + "/v2/check", self.rfile.read(n), {"Content-Type": "application/x-www-form-urlencoded"})
            b = urllib.request.urlopen(r, timeout=8).read()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
        except Exception:
            self._json(502, {"error": "lt_down"})
    def _fwd(self, url, cap, err):   # chuyển tiếp JSON sang dịch vụ trên máy qua cùng đường hầm + cùng khoá x-tts-key: /tr/translate (LibreTranslate), /ocr (PaddleOCR)
        if KEY and self.headers.get("x-tts-key") != KEY: return self._json(401, {"error": "key"})
        try:
            n = min(int(self.headers.get("Content-Length") or 0), cap)
            r = urllib.request.Request(url, self.rfile.read(n), {"Content-Type": "application/json"})
            b = urllib.request.urlopen(r, timeout=20).read()
            self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
        except Exception:
            self._json(502, {"error": err})
    def do_POST(self):
        if self.path == "/lt/v2/check": return self._lt()
        if self.path == "/tr/translate": return self._fwd(TR + "/translate", 20000, "tr_down")   # server/ng-translate.js
        if self.path == "/ocr": return self._fwd(OCR + "/ocr", 3000000, "ocr_down")   # server/ng-ocr.js
        if self.path not in ("/tts", "/tts.wav"): return self._json(404, {"error": "not_found"})
        if KEY and self.headers.get("x-tts-key") != KEY: return self._json(401, {"error": "key"})
        try:
            n = int(self.headers.get("Content-Length") or 0)
            b = json.loads(self.rfile.read(n) or b"{}")
            text = str(b.get("text") or "")[:MAXC + 1]
            vi = str(b.get("lang")).lower() == "vi"
            if vi: voice = b.get("voice") if b.get("voice") in VN_VOICES else (VN_DEFAULT if VN else None)
            elif str(b.get("lang")).lower() == "ko": voice = "KR"
            elif str(b.get("lang")).lower() == "ja": voice = b.get("voice") if str(b.get("voice")).startswith("j") and b.get("voice") in VOICES else "jf_alpha"
            else: voice = b.get("voice") if b.get("voice") in VOICES else "af_heart"
            speed = max(0.6, min(1.4, float(b.get("speed") or 1.0)))
            lang = "vi" if vi else ("ko" if str(b.get("lang")).lower() == "ko" else "ja" if str(b.get("lang")).lower() == "ja" else ("en-gb" if str(b.get("lang")).lower() == "en-gb" else "en-us"))
            if vi and VN is None: return self._json(503, {"error": "no_vieneu"})
        except Exception:
            return self._json(400, {"error": "bad_request"})
        if not text.strip() or len(text) > MAXC: return self._json(400, {"error": "text"})
        t0 = time.time(); first = None; total = 0
        if self.path == "/tts.wav":
            data = b"".join(synth(text, voice, speed, lang))
            self.send_response(200); self.send_header("Content-Type", "audio/wav"); self.send_header("Content-Length", str(len(data) + 44)); self.send_header("X-Total-Ms", str(int((time.time() - t0) * 1000))); self.end_headers(); self.wfile.write(wav(data))
            return
        self.send_response(200); self.send_header("Content-Type", "audio/L16; rate=24000; channels=1"); self.send_header("X-Sample-Rate", str(SR)); self.send_header("Transfer-Encoding", "chunked"); self.send_header("Cache-Control", "no-store"); self.end_headers()
        try:
            for pcm in synth(text, voice, speed, lang):
                if first is None: first = int((time.time() - t0) * 1000)
                total += len(pcm)
                self.wfile.write(b"%x\r\n" % len(pcm) + pcm + b"\r\n"); self.wfile.flush()
            self.wfile.write(b"0\r\n\r\n")
        except (BrokenPipeError, ConnectionResetError):
            pass
        print(f"[tts] {voice} {len(text)} ký tự · câu đầu {first} ms · xong {int((time.time()-t0)*1000)} ms · {total/SR/2:.1f}s âm thanh", flush=True)

if __name__ == "__main__":
    print(f"Kokoro sẵn sàng · {len(VOICES)} giọng · http://{HOST}:{PORT}", flush=True)
    ThreadingHTTPServer((HOST, PORT), H).serve_forever()
