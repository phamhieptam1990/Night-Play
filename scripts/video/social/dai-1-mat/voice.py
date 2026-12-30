#!/usr/bin/env python3
"""Thu giọng theo chương (song song) -> voice/<chương>.wav + <chương>.json (cụm chữ, khoảng im, mốc).
  tts-server/.venv/bin/python voice.py [chương...]"""
import importlib.util, json, os, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
import paths

spec = importlib.util.spec_from_file_location("v1voice", os.path.join(paths.SHARED, "voice.py"))
v = importlib.util.module_from_spec(spec); spec.loader.exec_module(v)
CFG = json.load(open(os.path.join(paths.HERE, "script.json")))
v.CFG = CFG
SR = v.SR
HEAD, SENT, PARA = .8, .60, 1.45
TAIL = {"open": .9, "t1": 1.4, "t2": 1.4, "t3": 1.4, "t4": 1.4, "t5": 1.4, "end": 8.0}

def chapter(name, key):
    audio, chunks, sils, n = [], [], [], 0
    def quiet(d):
        nonlocal n
        k = int(SR * d); audio.append(np.zeros(k, np.float32)); n += k
    quiet(HEAD)
    prev_on = None; after_sil = True
    for it in CFG["chapters"][name]:
        if "sil" in it:
            quiet(.25); t0 = n / SR; quiet(it["sil"]); sils.append([round(t0, 3), round(n / SR, 3)])
            quiet(.15); after_sil = True; continue
        tag = it.get("tag", "")
        if tag in ("c2", "c1"): quiet(max(.05, prev_on + 1.0 - n / SR))      # đếm đúng nhịp 1 giây
        elif not after_sil: quiet(PARA if it.get("p") else SENT)
        after_sil = False; prev_on = n / SR
        cl = it["c"]; full = v.say(" ".join(cl), key)
        starts = v.align(full, [v.say(c, key) for c in cl]) if len(cl) > 1 else [0.0]
        t0, dur = n / SR, len(full) / SR
        for i, c in enumerate(cl):
            chunks.append({"text": c, "start": round(t0 + starts[i], 3), "sent": i == 0,
                           "end": round(t0 + (starts[i + 1] if i + 1 < len(cl) else dur), 3), "tag": tag if i == 0 else ""})
        audio.append(full); n += len(full)
    quiet(TAIL[name])
    spf = SR // paths.FPS
    a = np.concatenate(audio); a = np.pad(a, (0, -len(a) % spf))
    sf.write(os.path.join(paths.VOICE, name + ".wav"), a, SR)
    json.dump({"dur": len(a) / SR, "chunks": chunks, "sils": sils},
              open(os.path.join(paths.VOICE, name + ".json"), "w"), indent=1)
    return name, len(a) / SR

def main():
    key = v.key(); names = sys.argv[1:] or paths.CHAPTERS
    with ThreadPoolExecutor(2) as p:
        for name, d in p.map(lambda c: chapter(c, key), names): print(name, round(d, 2))
    print("tổng", round(sum(json.load(open(os.path.join(paths.VOICE, c + ".json")))["dur"] for c in paths.CHAPTERS), 1))

if __name__ == "__main__": main()
