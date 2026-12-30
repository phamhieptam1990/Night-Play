#!/usr/bin/env python3
"""Thu giọng (dùng lại voice.py của Video 1) -> voice.wav + timing.json trong thư mục trung gian.
  tts-server/.venv/bin/python voice.py"""
import json, os
import numpy as np, soundfile as sf
import paths, importlib.util

spec = importlib.util.spec_from_file_location("v1voice", os.path.join(paths.SHARED, "voice.py"))
v = importlib.util.module_from_spec(spec); spec.loader.exec_module(v)
TAIL = .30
FIX = {"because something slams shut.": 4.70}  # DTW lệch ở chỗ đọc liền; đã đo lại bằng năng lượng + whisper

def main():
    v.CFG = json.load(open(os.path.join(paths.HERE, "script.json")))
    defs, prev = [], None
    for s in v.CFG["body"]:
        gap = s.get("gap", 0.0 if prev is None else (0.16 if s["seg"] != prev else 0.09))
        defs.append((s["chunks"], gap, s["seg"])); prev = s["seg"]
    a, chunks, sents = v.block(defs, v.key())
    for i, c in enumerate(chunks):
        if c["text"] in FIX: c["start"] = chunks[i - 1]["end"] = FIX[c["text"]]
    a = np.concatenate([a, np.zeros(int(v.SR * TAIL), dtype="float32")])
    n = int(round(len(a) / v.SR * 30)) * v.SR // 30
    a = np.pad(a, (0, max(0, n - len(a))))[:n]
    sf.write(os.path.join(paths.WORK, "voice.wav"), a, v.SR)
    res = {"dur": round(len(a) / v.SR, 3), "chunks": chunks, "sents": sents}
    json.dump(res, open(os.path.join(paths.WORK, "timing.json"), "w"), indent=1)
    print("dài", res["dur"])
    for c in chunks: print(c["seg"], c["start"], c["end"], c["text"])

if __name__ == "__main__": main()
