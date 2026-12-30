#!/usr/bin/env python3
"""Sinh giọng "Kể chuyện" (ke) cho Titanic + 4 thế giới động vật. Cách làm như scripts/vutru/voice-gen.py. Chạy bằng tts-server/.venv/bin/python:
  gen-giong-ke.py <trang> <vi|en> [--ids a,b] [--out DIR] [--limit N] [--force] [--gap giây] [--dry]
Đọc landing/<trang>/data/narration-<lang>.json; ghi landing/<trang>/audio/ke/<lang>/<id>.mp3 + manifest.json {id:{d, m:[[đầu,cuối] mỗi câu], h}}.
--out DIR: ghi vào DIR/<trang>/<lang>/. Chạy lại được: bỏ qua clip đã có, trừ khi chữ/giọng/nhịp đổi hoặc --force. --dry chỉ đếm, không gọi TTS."""
import argparse, hashlib, io, json, os, plistlib, sys, time, urllib.request
from giong_text import paragraphs, spoken

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
PAGES = ["titanic", "dai-duong", "rung-xanh", "bau-troi", "long-dat"]
CFG = {"en": {"voice": "bm_george", "lang": "en-gb", "speed": 0.93}, "vi": {"voice": "Mỹ Duyên", "lang": "vi", "speed": 1.0}}
URL = os.environ.get("TTS_URL", "http://127.0.0.1:8787/tts.wav")
GAP_PARA = 0.32

def key():  # khoá dịch vụ: biến TTS_KEY hoặc plist launchd (không lưu vào repo, không in ra)
    if os.environ.get("TTS_KEY"): return os.environ["TTS_KEY"]
    try:
        with open(os.path.expanduser("~/Library/LaunchAgents/vn.nightplay.tts-server.plist"), "rb") as f:
            return plistlib.load(f)["EnvironmentVariables"]["TTS_KEY"]
    except Exception: return ""

def call(text, lang, k):
    c = CFG[lang]; body = json.dumps({"text": text, "lang": c["lang"], "voice": c["voice"], "speed": c["speed"]}).encode()
    for _ in range(3):
        try:
            req = urllib.request.Request(URL, body, {"content-type": "application/json", "x-tts-key": k})
            with urllib.request.urlopen(req, timeout=180) as r: data = r.read()
            a, sr = sf.read(io.BytesIO(data), dtype="float32")
            return (a if a.ndim == 1 else a.mean(axis=1)), sr
        except Exception as e: err = e; time.sleep(2)
    raise err

def tidy(a, sr):  # cắt lặng đầu/cuối, chuẩn hoá RMS, vuốt 10 ms
    m = np.abs(a) > 0.01 * max(1e-6, np.abs(a).max())
    if m.any(): i, j = np.argmax(m), len(m) - np.argmax(m[::-1]); pad = int(sr * .05); a = a[max(0, i - pad):j + pad]
    a = np.clip(a * (0.12 / max(1e-6, float(np.sqrt((a ** 2).mean())))), -0.95, 0.95); f = int(sr * .01)
    a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f); return a

def odd(a, sr, text):  # độ lạ của một câu (0 = ổn): kéo dài/lặng giữa câu/bị cụt. VieNeu đọc ngẫu nhiên, thỉnh thoảng lỗi
    n = len(text.split()); d = len(a) / sr; w = int(sr * .02); run = best = 0
    for i in range(0, len(a) - w, w):
        run = run + 1 if np.sqrt((a[i:i + w] ** 2).mean()) < .008 else 0; best = max(best, run)
    return max(0, d - (n / 2.2 + 0.8)) + max(0, best * .02 - 0.8) + max(0, n / 5.5 - d)

def say(text, lang, k):  # đọc một câu, lạ thì đọc lại (tối đa 5 lần), giữ bản ít lạ nhất
    best = None
    for _ in range(5 if lang == "vi" else 1):  # bm_george đọc cố định, đọc lại không đổi
        a, sr = call(text, lang, k); a = tidy(a, sr); score = odd(a, sr, text)
        if best is None or score < best[0]: best = (score, a, sr)
        if score == 0: break
    if best[0] > 0: print("NGHE LẠI (câu đọc lạ):", text, flush=True)
    return best[1], best[2]

def mp3(a, sr):
    e = lameenc.Encoder(); e.set_bit_rate(48); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    return bytes(e.encode((a * 32767).astype(np.int16).tobytes()) + e.flush())

def onset(a, sr):  # mẫu đầu tiên thật sự có tiếng (đầu câu máy đọc hay có đoạn gần như lặng): phụ đề bám vào đây
    w = int(sr * .01); e = np.array([np.sqrt((a[i:i + w] ** 2).mean()) for i in range(0, len(a) - w, w)])
    return int(np.argmax(e >= np.percentile(e, 95) * 10 ** (-35 / 20))) * w if len(e) else 0

def render(paras, lang, gap, k):  # paras = [[câu đã chuẩn hoá]]
    segs, marks, n, sr = [], [], 0, 24000
    for p, sents in enumerate(paras):
        for s, sent in enumerate(sents):
            a, sr = say(sent, lang, k)
            if segs:
                z = np.zeros(int(sr * (GAP_PARA if s == 0 else gap)), dtype="float32"); segs.append(z); n += len(z)
            marks.append([round((n + onset(a, sr)) / sr, 2), round((n + len(a)) / sr, 2)]); segs.append(a); n += len(a)
    return np.concatenate(segs), sr, marks

def write(path, data):
    with open(path + ".part", "wb") as f: f.write(data)
    os.replace(path + ".part", path)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("trang", choices=PAGES); ap.add_argument("lang", choices=list(CFG))
    ap.add_argument("--ids"); ap.add_argument("--out"); ap.add_argument("--limit", type=int, default=0)
    ap.add_argument("--force", action="store_true"); ap.add_argument("--gap", type=float, default=0.12); ap.add_argument("--dry", action="store_true")
    o = ap.parse_args()
    site = os.path.join(ROOT, "landing", o.trang)
    with open(os.path.join(site, "data", f"narration-{o.lang}.json"), encoding="utf8") as f: items = json.load(f)["items"]
    total = len(items)
    if o.ids:
        want = o.ids.split(","); missing = set(want) - {i["id"] for i in items}
        if missing: sys.exit("Không có id: " + ", ".join(sorted(missing)))
        items = [i for i in items if i["id"] in want]
    d = os.path.join(o.out, o.trang, o.lang) if o.out else os.path.join(site, "audio", "ke", o.lang)
    mpath = os.path.join(d, "manifest.json"); man = {}
    if os.path.exists(mpath):
        with open(mpath, encoding="utf8") as f: man = json.load(f)
    speak = spoken([paragraphs(i["text"], i.get("doan")) for i in items], o.lang)
    todo, skip = [], 0
    for it, paras in zip(items, speak):
        h = hashlib.sha1(json.dumps([CFG[o.lang], o.gap, paras], ensure_ascii=False).encode()).hexdigest()[:10]
        if not o.force and man.get(it["id"], {}).get("h") == h and os.path.exists(os.path.join(d, it["id"] + ".mp3")): skip += 1
        else: todo.append((it["id"], paras, h))
    if o.limit: todo = todo[:o.limit]
    if o.dry:
        words = sum(len(i["text"].split()) for i in items); n = sum(len(p) for x in speak for p in x)
        print(f"{o.trang} {o.lang}: {total} mục, chọn {len(items)}, {n} câu, {words} từ, đã có {skip}, sẽ sinh {len(todo)} -> {d}"); return
    global np, sf, lameenc
    import numpy as np, soundfile as sf, lameenc
    os.makedirs(d, exist_ok=True); k = key(); done = fail = 0; t0 = time.time()
    for cid, paras, h in todo:
        try:
            a, sr, marks = render(paras, o.lang, o.gap, k)
            write(os.path.join(d, cid + ".mp3"), mp3(a, sr))
            man[cid] = {"d": round(len(a) / sr, 2), "m": marks, "h": h}
            write(mpath, json.dumps(man, ensure_ascii=False, separators=(",", ":")).encode()); done += 1
            if done % 20 == 0: print(f"[{o.trang} {o.lang}] {done}/{len(todo)}, {int(time.time() - t0)}s", flush=True)
        except Exception as e:
            fail += 1; print("LỖI", cid, str(e)[:100], flush=True)
    print(f"[{o.trang} {o.lang}] HẾT: {done} mới, {skip} đã có, {fail} lỗi, {int(time.time() - t0)}s -> {d}")
    if fail: sys.exit(1)

if __name__ == "__main__": main()
