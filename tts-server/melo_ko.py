#!/usr/bin/env python3
"""Dịch vụ giọng TIẾNG HÀN (MeloTTS, MIT, CPU) cho tts-server/server.py. Chạy bằng tts-server/.venv-melo (Python 3.11). Chỉ nghe ở 127.0.0.1:8788.
   POST /pcm {"text","speed"} → PCM 16-bit mono 24 kHz (MeloTTS ra 44,1 kHz nên đổi lại). Một giọng duy nhất "KR". GET /health.
   Mỗi yêu cầu chạy lần lượt (khoá). Xem tts-server/README.md mục Tiếng Hàn."""
import json, os, threading, warnings
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
warnings.filterwarnings("ignore")
import numpy as np
import librosa
from melo.api import TTS

PORT = int(os.environ.get("MELO_PORT", "8788"))
M = TTS(language="KR", device="cpu")
SID = list(M.hps.data.spk2id.values())[0]
LOCK = threading.Lock()

def pcm(text, speed):
    with LOCK:
        a = M.tts_to_file(text, SID, None, speed=speed, quiet=True)
    a = librosa.resample(np.asarray(a, dtype=np.float32), orig_sr=M.hps.data.sampling_rate, target_sr=24000)
    return (np.clip(a, -1, 1) * 32767).astype("<i2").tobytes()

class H(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def log_message(self, *a): pass
    def _send(self, code, body, ctype):
        self.send_response(code); self.send_header("Content-Type", ctype); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        self._send(200 if self.path == "/health" else 404, b'{"ok": true}', "application/json")
    def do_POST(self):
        if self.path != "/pcm": return self._send(404, b"{}", "application/json")
        try:
            n = int(self.headers.get("Content-Length") or 0)
            b = json.loads(self.rfile.read(n) or b"{}")
            text = str(b.get("text") or "").strip()[:400]
            speed = max(0.6, min(1.4, float(b.get("speed") or 1.0)))
            if not text: return self._send(400, b'{"error":"text"}', "application/json")
            self._send(200, pcm(text, speed), "application/octet-stream")
        except Exception as e:
            self._send(500, json.dumps({"error": str(e)[:120]}).encode(), "application/json")

if __name__ == "__main__":
    pcm("안녕하세요.", 1.0)   # chạy thử một lần cho nóng máy
    print(f"MeloTTS tiếng Hàn sẵn sàng · http://127.0.0.1:{PORT}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
