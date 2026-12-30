#!/usr/bin/env python3
"""Sinh giọng Rubi (vi/en) cho Rubik: mỗi câu cố định một mp3 nhỏ (mono 32 kbps). Danh sách câu: voice-lines.js. Giọng và cách đọc: scripts/shared/gen-giong-ke.py.
Chạy (từ gốc repo): <tts-server/.venv/bin/python> scripts/rubik/gen-voice.py [--dry] [--force]
Ghi landing/rubik/audio/voice/<lang>/<hash>.mp3 + landing/rubik/js/data/voice.json {lang:{câu:[hash,giây]}}. Tên tệp theo nội dung nên đổi câu/giọng là địa chỉ mới."""
import hashlib, importlib.util, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(os.path.join(HERE, "..", ".."))
SHARED = os.path.join(ROOT, "scripts", "shared"); sys.path.insert(0, SHARED)
spec = importlib.util.spec_from_file_location("giong_ke", os.path.join(SHARED, "gen-giong-ke.py")); G = importlib.util.module_from_spec(spec); spec.loader.exec_module(G)
from giong_text import spoken
OUT = os.path.join(ROOT, "landing", "rubik", "audio", "voice"); MAN = os.path.join(ROOT, "landing", "rubik", "js", "data", "voice.json")
KBPS = 32

def mp3(a, sr):
    e = G.lameenc.Encoder(); e.set_bit_rate(KBPS); e.set_in_sample_rate(sr); e.set_channels(1); e.set_quality(2)
    return bytes(e.encode((a * 32767).astype(G.np.int16).tobytes()) + e.flush())

def main():
    lines = json.loads(subprocess.check_output(["node", os.path.join(HERE, "voice-lines.js")]))
    dry, force = "--dry" in sys.argv, "--force" in sys.argv
    if not dry:
        import numpy, soundfile, lameenc
        G.np, G.sf, G.lameenc = numpy, soundfile, lameenc
    key = G.key(); man = {}; made = fail = 0
    for lang, sents in lines.items():
        d = os.path.join(OUT, lang); os.makedirs(d, exist_ok=True); man[lang] = {}
        old = {}
        if os.path.exists(MAN):
            with open(MAN, encoding="utf8") as f: old = json.load(f).get(lang, {})
        for s in sents:
            say = s.capitalize() if s.isupper() or s == s.upper() else s
            text = spoken([[[say]]], lang)[0][0][0]
            h = hashlib.sha1(json.dumps([G.CFG[lang], KBPS, text], ensure_ascii=False).encode()).hexdigest()[:10]
            path = os.path.join(d, h + ".mp3")
            if os.path.exists(path) and s in old and not force: man[lang][s] = old[s]; continue
            if dry: made += 1; continue
            try:
                a, sr = G.say(text, lang, key)
                with open(path, "wb") as f: f.write(mp3(a, sr))
                man[lang][s] = [h, round(len(a) / sr, 2)]; made += 1
            except Exception as ex: fail += 1; print("LỖI", lang, s, str(ex)[:100], flush=True)
        keep = {v[0] + ".mp3" for v in man[lang].values()}
        if not dry and not fail:
            for n in os.listdir(d):
                if n.endswith(".mp3") and n not in keep: os.remove(os.path.join(d, n))
    if not dry:
        with open(MAN, "w", encoding="utf8") as f: json.dump(man, f, ensure_ascii=False, separators=(",", ":"))
    size = sum(os.path.getsize(os.path.join(p, n)) for p, _, ns in os.walk(OUT) for n in ns)
    print(f"câu vi {len(lines['vi'])} en {len(lines['en'])} | {'sẽ sinh' if dry else 'mới'} {made}, lỗi {fail} | {size / 1024:.0f} KB")
    if fail: sys.exit(1)

main()
