#!/usr/bin/env python3
"""Thu giọng (dùng lại voice.py của Video 1) -> voice.wav + timing.json trong thư mục trung gian.
  tts-server/.venv/bin/python voice.py"""
import json, os
import numpy as np, soundfile as sf
import paths, importlib.util

spec = importlib.util.spec_from_file_location("v1voice", os.path.join(paths.SHARED, "voice.py"))
v = importlib.util.module_from_spec(spec); spec.loader.exec_module(v)

def main():
    v.CFG = json.load(open(os.path.join(paths.HERE, "script.json")))
    defs, prev = [], None
    for s in v.CFG["body"]:
        gap = s.get("gap", 0.0 if prev is None else (0.20 if s["seg"] != prev else 0.11))
        defs.append((s["chunks"], gap, s["seg"])); prev = s["seg"]
    a, chunks, sents = v.block(defs, v.key())
    a = np.concatenate([a, np.zeros(int(v.SR * .55), dtype="float32")])
    dur = len(a) / v.SR
    n = int(round(dur * 30)) * v.SR // 30
    a = np.pad(a, (0, max(0, n - len(a))))[:n]
    sf.write(os.path.join(paths.WORK, "voice.wav"), a, v.SR)
    res = {"dur": round(len(a) / v.SR, 3), "chunks": chunks, "sents": sents}
    json.dump(res, open(os.path.join(paths.WORK, "timing.json"), "w"), indent=1)
    print("dài", res["dur"])
    for c in chunks: print(c["seg"], c["start"], c["end"], c["text"])

if __name__ == "__main__": main()
