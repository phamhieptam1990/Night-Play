#!/usr/bin/env python3
"""Sinh mp3 giọng thật sẵn cho nút loa Ngoại Ngữ. Gọi CHÍNH tts-server /tts.wav (cùng giọng nút loa dùng khi gọi máy chủ).
  node scripts/ngoaingu/voice-pre-list.js --csv [--lang en] [--voice af_heart] [--max-prio 0]
  tts-server/.venv/bin/python scripts/ngoaingu/voice-pre-gen.py landing/ngoaingu/audio/voice/danh-sach-en.csv [--only P0] [--limit N] [--force] [--workers 2]
  node scripts/ngoaingu/voice-pre-index.js
Ghi landing/ngoaingu/audio/voice/<lang>/<voice-slug>/<hash16>.mp3 (đường dẫn lấy từ cột 'tep' của csv; hash/slug do voice-pre-key.js). Bỏ qua tệp đã có. Lỗi → voice-pre-errors.log. Server có khoá thì đặt env TTS_KEY (khoá nằm trong plist launchd vn.nightplay.tts-server).
Bền lỗi mạng: Connection refused/timeout/5xx/429 → đợi /health rồi thử lại backoff 5,15,45,120 s (tối đa 10 lần); chỉ ghi lỗi vĩnh viễn khi 4xx hoặc âm thanh rỗng. Ghi tệp nguyên tử (.part → rename).
  --missing : chỉ in số clip còn thiếu trên đĩa (so csv với mp3) rồi thoát."""
import csv, io, json, os, sys, time, urllib.request, urllib.error
import numpy as np, soundfile as sf, lameenc
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
OUT = os.path.join(ROOT, "landing", "ngoaingu", "audio", "voice")
URL = os.environ.get("TTS_URL", "http://127.0.0.1:8787/tts.wav")
A = sys.argv[1:]
def opt(n, d=None): return A[A.index("--" + n) + 1] if "--" + n in A else d
paths = [a for i, a in enumerate(A) if not a.startswith("--") and (i == 0 or A[i - 1] not in ("--only", "--limit", "--workers"))]
ONLY, LIMIT, FORCE, W = opt("only"), int(opt("limit", 0)), "--force" in A, int(opt("workers", 2))
PRIO = {"P0": 0, "P1": 1, "P2": 2}

def tidy(a, sr):
    """cắt lặng đầu/cuối (chừa 60 ms), chuẩn hoá RMS, mờ vào/ra 8 ms (giống scripts/learn/voice-gen.py)"""
    m = np.abs(a) > 0.01 * max(1e-6, np.abs(a).max())
    if m.any(): i, j = np.argmax(m), len(m) - np.argmax(m[::-1]); pad = int(sr * .06); a = a[max(0, i - pad):j + pad]
    a = np.clip(a * (0.12 / max(1e-6, float(np.sqrt((a ** 2).mean())))), -0.95, 0.95); f = int(sr * .008); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); return a

def mp3(a, sr):
    e = lameenc.Encoder(); e.set_bit_rate(32); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    return bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush())

class Perm(Exception): pass
class Skip(Exception): pass
HEALTH = URL.rsplit("/", 1)[0] + "/health"
def wait_health(maxs=600):
    t = time.time()
    while time.time() - t < maxs:
        try:
            with urllib.request.urlopen(HEALTH, timeout=5) as r:
                if r.status == 200: return True
        except Exception: pass
        time.sleep(5)
    return False
BACKOFF = [5, 15, 45, 120, 120, 120, 120, 120, 120, 120]
def healthy():
    try:
        with urllib.request.urlopen(HEALTH, timeout=5) as r: return r.status == 200
    except Exception: return False
def synth(text, lang, voice):
    bad = 0
    for i in range(len(BACKOFF) + 1):
        try: return synth1(text, lang, voice)
        except Perm: raise
        except urllib.error.HTTPError as e:
            if 400 <= e.code < 500 and e.code not in (408, 429): raise Perm("HTTP %d" % e.code)
            err = e
        except Exception as e: err = e   # refused, timeout, reset, 5xx
        if i == len(BACKOFF): raise err
        m = str(err).lower()
        if ("closed connection" in m or "reset" in m) and "refused" not in m and healthy():
            bad += 1   # lỗi riêng của clip (server vẫn sống): thử lại tối đa 2 lần rồi bỏ qua vĩnh viễn
            if bad > 2: raise Skip(str(err))
            time.sleep(2); continue
        time.sleep(BACKOFF[i]); wait_health()
def synth1(text, lang, voice):
    body = json.dumps({"text": text, "lang": lang, "voice": voice}).encode()
    req = urllib.request.Request(URL, body, {"content-type": "application/json", "x-tts-key": os.environ.get("TTS_KEY", "")})
    with urllib.request.urlopen(req, timeout=120) as r: data = r.read()
    try: a, sr = sf.read(io.BytesIO(data), dtype="float32")
    except Exception as e: raise Perm("wav hỏng: %s" % e)
    if len(a) < 100: raise Perm("âm thanh rỗng")
    return (a if a.ndim == 1 else a.mean(axis=1)), sr

SKIPF = os.path.join(OUT, "voice-pre-skip.txt")
SKIPSET = set(l.strip() for l in open(SKIPF, encoding="utf8")) if os.path.exists(SKIPF) else set()
rows = []
for p in paths: rows += list(csv.DictReader(open(p, encoding="utf8")))
rows = [r for r in rows if r["tep"] not in SKIPSET]
if ONLY: rows = [r for r in rows if int(r["prio"]) <= PRIO[ONLY]]
if "--missing" in A:
    print(len([r for r in rows if not os.path.exists(os.path.join(OUT, r["tep"]))])); sys.exit(0)
todo = [r for r in rows if FORCE or not os.path.exists(os.path.join(OUT, r["tep"]))]
if LIMIT: todo = todo[:LIMIT]
skip = len(rows) - len(todo) if not LIMIT else len([r for r in rows if os.path.exists(os.path.join(OUT, r["tep"]))])
errs = open(os.path.join(OUT, "voice-pre-errors.log"), "a", encoding="utf8")
def one(r):
    try:
        a, sr = synth(r["cau"], r["ngon_ngu"], r["giong"]); b = mp3(tidy(a, sr), sr)
        out = os.path.join(OUT, r["tep"]); os.makedirs(os.path.dirname(out), exist_ok=True); open(out + ".part", "wb").write(b); os.replace(out + ".part", out); return len(b)
    except Exception as e:
        if isinstance(e, Skip): open(SKIPF, "a", encoding="utf8").write(r["tep"] + "\n")
        errs.write("%s\t%s\t%r\t%s\n" % (r["ngon_ngu"], r["tep"], r["cau"][:60], e)); errs.flush(); return -1
if todo: wait_health()
t0 = time.time()
with ThreadPoolExecutor(W) as ex: res = list(ex.map(one, todo))
ok = [x for x in res if x >= 0]
print("✓ sinh %d · đã có %d · lỗi %d · %.1f KB · %.0f s" % (len(ok), skip, len(res) - len(ok), sum(ok) / 1024, time.time() - t0))
