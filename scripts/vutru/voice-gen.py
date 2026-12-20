#!/usr/bin/env python3
"""Sinh giọng lời kể Vũ Trụ: voice-tts.json -> landing/vu-tru/audio/<lang>/<id>.mp3 + audio/<lang>/manifest.json {id:{d:giây, m:[[bắt đầu,kết thúc],...]}}.
Giọng: en = Kokoro bm_george (en-gb, nam trầm ấm), vi = VieNeu "Mỹ Duyên" (như Học Vui). Chạy lại được (bỏ qua id đã có mp3 + manifest), không cần ffmpeg.
  tts-server/.venv/bin/python scripts/vutru/voice-gen.py vi|en [--limit N] [--force]   (tts-server phải đang chạy: curl 127.0.0.1:8787/health)"""
import io, json, os, plistlib, re, sys, time, urllib.request
import numpy as np, soundfile as sf, lameenc

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "landing", "vu-tru", "audio"))
URL = os.environ.get("TTS_URL", "http://127.0.0.1:8787/tts.wav")
CFG = {"en": {"voice": "bm_george", "lang": "en-gb", "speed": 0.93}, "vi": {"voice": "Mỹ Duyên", "lang": "vi", "speed": 1.0}}
def key():  # khoá dịch vụ: biến TTS_KEY hoặc đọc từ plist launchd (không lưu vào repo)
    if os.environ.get("TTS_KEY"): return os.environ["TTS_KEY"]
    try: return plistlib.load(open(os.path.expanduser("~/Library/LaunchAgents/vn.nightplay.tts-server.plist"), "rb"))["EnvironmentVariables"]["TTS_KEY"]
    except Exception: return ""
KEY = key()
lang = sys.argv[1]; FORCE = "--force" in sys.argv
LIMIT = next((int(sys.argv[i + 1]) for i, a in enumerate(sys.argv) if a == "--limit"), 0)
tts = json.load(open(os.path.join(HERE, "voice-tts.json"), encoding="utf8"))[lang]
land = json.load(open(os.path.join(OUT, "..", "data", "countries.json"), encoding="utf8"))["landing"]
mpath = os.path.join(OUT, lang, "manifest.json")
man = json.load(open(mpath, encoding="utf8")) if os.path.exists(mpath) else {}

def prio(k):  # câu dẫn/đặt chân -> thiên thể -> 20 nước landing -> còn lại
    if k.startswith("x-"): return 0
    if k.startswith("b-"): return 1
    return 2 if k[2:] in land else 3
ids = sorted(tts, key=lambda k: (prio(k), k))

def chunks(text, mx=280):
    parts = []
    for s in re.split(r"(?<=[.!?…])\s+", text.strip()):
        while len(s) > mx:
            k = max(s.rfind(", ", 0, mx), s.rfind(" ", 0, mx)); k = k if k > 40 else mx
            parts.append(s[:k + 1].strip()); s = s[k + 1:].strip()
        if s: parts.append(s)
    return parts

def call(text):
    c = CFG[lang]; body = json.dumps({"text": text, "lang": c["lang"], "voice": c["voice"], "speed": c["speed"]}).encode()
    for _ in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(URL, body, {"content-type": "application/json", "x-tts-key": KEY}), timeout=180) as r: data = r.read()
            a, sr = sf.read(io.BytesIO(data), dtype="float32"); return (a if a.ndim == 1 else a.mean(axis=1)), sr
        except Exception as e: err = e; time.sleep(2)
    raise err

def tidy(a, sr):
    m = np.abs(a) > 0.01 * max(1e-6, np.abs(a).max())
    if m.any(): i, j = np.argmax(m), len(m) - np.argmax(m[::-1]); pad = int(sr * .05); a = a[max(0, i - pad):j + pad]
    a = np.clip(a * (0.12 / max(1e-6, float(np.sqrt((a ** 2).mean())))), -0.95, 0.95); f = int(sr * .01); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); return a

def mp3(a, sr):
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    return bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush())

os.makedirs(os.path.join(OUT, lang), exist_ok=True)
done = fail = skip = size = 0; t0 = time.time()
for k in ids:
    out = os.path.join(OUT, lang, k + ".mp3")
    if os.path.exists(out) and k in man and not FORCE: skip += 1; continue
    if LIMIT and done >= LIMIT: break
    try:
        segs, marks, t, sr0 = [], [], 0.0, 24000
        for sent in tts[k]:
            parts = []
            for c in chunks(sent): a, sr0 = call(c); parts.append(tidy(a, sr0)); parts.append(np.zeros(int(sr0 * .12), dtype="float32"))
            a = np.concatenate(parts[:-1]); d = len(a) / sr0; marks.append([round(t, 2), round(t + d, 2)])
            segs += [a, np.zeros(int(sr0 * .32), dtype="float32")]; t += d + .32
        a = np.concatenate(segs[:-1]); b = mp3(a, sr0)
        open(out, "wb").write(b); man[k] = {"d": round(len(a) / sr0, 2), "m": marks}; done += 1; size += len(b)
        json.dump(man, open(mpath, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    except Exception as e:
        fail += 1; print("LỖI", k, str(e)[:100], flush=True)
    if done % 20 == 0 and done: print(f"[{lang}] {done} xong, {skip} bỏ qua, {fail} lỗi, {size/1e6:.1f} MB, {int(time.time()-t0)}s", flush=True)
print(f"[{lang}] HẾT: {done} mới, {skip} đã có, {fail} lỗi, {size/1e6:.1f} MB, {int(time.time()-t0)}s · tổng manifest {len(man)}/{len(ids)}", flush=True)
