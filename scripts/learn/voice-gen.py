#!/usr/bin/env python3
"""Sinh giọng Học Vui: đọc csv (nhan_vat,tep,ngon_ngu,cau,doc) → gọi tts-server → shared/audio/voice/<en|vi>/<mã>.mp3.
Giọng chốt 2026-12-07: Anh = Kokoro af_bella, Việt = VieNeu "Mỹ Duyên". Chạy lại được (bỏ qua tệp đã có, trừ khi --force).
Câu tiếng Việt có chữ "o" đứng riêng đọc tại chỗ qua voice_o.py (chạy bằng tts-server/.venv).
  1) tts-server/.venv/bin/python tts-server/server.py        (đợi /health)
  2) node scripts/learn/voice-list.js && tts-server/.venv/bin/python scripts/learn/voice-gen.py [csv...] [--limit N] [--force]
  3) node scripts/learn/voice-index.js
Sửa phát âm: scripts/learn/voice-fix.json  { "<lang>|<câu gốc>": "<chữ cho máy đọc>" } rồi chạy lại với --force --only-fixed."""
import csv, io, json, os, sys, time, urllib.request
import numpy as np, soundfile as sf, lameenc
import voice_o

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT = os.path.join(ROOT, "shared", "audio", "voice")
URL = os.environ.get("TTS_URL", "http://127.0.0.1:8787/tts.wav")
VOICE = {"en": "af_bella", "vi": "Mỹ Duyên"}
args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith("--") and sys.argv[i - 1] != "--limit"]
FORCE, ONLYFIX = "--force" in sys.argv, "--only-fixed" in sys.argv
LIMIT = next((int(sys.argv[i + 1]) for i, a in enumerate(sys.argv) if a == "--limit"), 0)
_IDX = json.load(open(os.path.join(OUT, "index.json"), encoding="utf8")) if os.path.exists(os.path.join(OUT, "index.json")) else {}   # mp3 đã có trên R2 (không còn trong repo) nằm trong index.json
FIX_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voice-fix.json")
FIX = json.load(open(FIX_PATH, encoding="utf8")) if os.path.exists(FIX_PATH) else {}

_K = None
def synth_en(text):
    """Tiếng Anh: đọc NGUYÊN CÂU bằng Kokoro tại chỗ (server tách đoạn rồi nối nên ngữ điệu rời rạc)."""
    global _K
    if _K is None:
        from kokoro_onnx import Kokoro; d = os.path.expanduser("~/Downloads"); _K = Kokoro(d + "/kokoro-v1.0.onnx", d + "/voices-v1.0.bin")
    a, sr = _K.create(text, voice=VOICE["en"], speed=1.0, lang="en-us"); return np.asarray(a, dtype="float32"), sr

def chunks(text, mx=280):
    """tts-server từ chối câu > 300 ký tự: tách theo câu (rồi theo dấu phẩy/khoảng trắng nếu một câu vẫn quá dài), gom tối đa mx ký tự mỗi đoạn."""
    import re
    parts = []
    for s in re.split(r"(?<=[.!?…])\s+", text.strip()):
        while len(s) > mx:
            k = max(s.rfind(", ", 0, mx), s.rfind(" ", 0, mx)); k = k if k > 40 else mx
            parts.append(s[:k + 1].strip()); s = s[k + 1:].strip()
        if s: parts.append(s)
    out = []
    for q in parts:
        if out and len(out[-1]) + 1 + len(q) <= mx: out[-1] += " " + q
        else: out.append(q)
    return out

def synth(text, lang):
    if lang == "vi" and len(text) > 280:
        sr0 = None; segs = []
        for c in chunks(text):
            a, sr0 = synth(c, lang); segs += [tidy(a, sr0), np.zeros(int(sr0 * .3), dtype="float32")]
        return np.concatenate(segs[:-1]), sr0
    if lang == "en" and "--server-en" not in sys.argv: return synth_en(text)
    if lang == "vi" and voice_o.has_lone_o(text): return voice_o.synth(text, VOICE[lang])   # "o" đứng riêng: server đọc thành "ô"
    body = json.dumps({"text": text, "lang": lang, "voice": VOICE[lang]}).encode()
    head = {"content-type": "application/json", **({"x-tts-key": os.environ["TTS_KEY"]} if os.environ.get("TTS_KEY") else {})}
    req = urllib.request.Request(URL, body, head)
    with urllib.request.urlopen(req, timeout=120) as r: data = r.read()
    a, sr = sf.read(io.BytesIO(data), dtype="float32")
    return (a if a.ndim == 1 else a.mean(axis=1)), sr

def tidy(a, sr):
    """cắt khoảng lặng đầu/cuối (chừa 60 ms), chuẩn hoá độ to theo RMS (câu dài không nhỏ hơn từ đơn), mờ vào/ra 8 ms."""
    m = np.abs(a) > 0.01 * max(1e-6, np.abs(a).max())
    if m.any(): i, j = np.argmax(m), len(m) - np.argmax(m[::-1]); pad = int(sr * .06); a = a[max(0, i - pad):j + pad]
    a = np.clip(a * (0.12 / max(1e-6, float(np.sqrt((a ** 2).mean())))), -0.95, 0.95); f = int(sr * .008); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); return a

def mp3(a, sr):
    e = lameenc.Encoder(); e.set_bit_rate(64); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    return bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush())

rows = []
for p in args or [os.path.join(OUT, "danh-sach-cau.csv")]:
    rows += list(csv.DictReader(open(p, encoding="utf8")))
done = fail = skip = size = 0; t0 = time.time()
for r in rows:
    lang, f, text = r["ngon_ngu"], r["tep"], r["cau"]; fx = FIX.get(lang + "|" + text)
    if ONLYFIX and not fx: continue
    out = os.path.join(OUT, lang, f)
    if (os.path.exists(out) or lang + "/" + os.path.splitext(f)[0] in _IDX) and not FORCE: skip += 1; continue
    if LIMIT and done >= LIMIT: break
    try:
        a, sr = synth(fx or r.get("doc") or text, lang); b = mp3(tidy(a, sr), sr)
        os.makedirs(os.path.dirname(out), exist_ok=True); open(out, "wb").write(b); done += 1; size += len(b)
    except Exception as e:
        fail += 1; print("LỖI", lang, f, repr(text[:60]), e, file=sys.stderr)
print("✓ sinh %d · bỏ qua %d (đã có) · lỗi %d · %.1f KB · %.0f s" % (done, skip, fail, size / 1024, time.time() - t0))
