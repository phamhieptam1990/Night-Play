#!/usr/bin/env python3
"""Thu giọng (dùng lại voice.py của Video 1) -> voice.wav + timing.json trong thư mục trung gian.
  tts-server/.venv/bin/python voice.py"""
import json, os
import numpy as np, soundfile as sf
import paths, importlib.util

spec = importlib.util.spec_from_file_location("v1voice", os.path.join(paths.SHARED, "voice.py"))
v = importlib.util.module_from_spec(spec); spec.loader.exec_module(v)
TAIL = .2

def main():
    v.CFG = json.load(open(os.path.join(paths.HERE, "script.json")))
    pieces, chunks, sents, n, prev = [], [], [], 0, None
    base = v.CFG["speed"]
    for s in v.CFG["body"]:                       # thu từng câu: câu nào khai "speed"/"say" thì đọc riêng như thế
        gap = s.get("gap", 0.0 if prev is None else (0.16 if s["seg"] != prev else 0.09))
        v.CFG["speed"] = s.get("speed", base)
        a, cs, ss = v.block([(s.get("say", s["chunks"]), gap, s["seg"])], v.key())
        t0 = n / v.SR
        for c, text in zip(cs, s["chunks"]):
            c.update(text=text, spoken=c["text"], start=round(c["start"] + t0, 3), end=round(c["end"] + t0, 3))
        for x in ss: x.update(start=round(x["start"] + t0, 3), end=round(x["end"] + t0, 3))
        pieces.append(a); chunks += cs; sents += ss; n += len(a); prev = s["seg"]
    a = np.concatenate(pieces)
    a = np.concatenate([a, np.zeros(int(v.SR * TAIL), dtype="float32")])
    n = int(round(len(a) / v.SR * 30)) * v.SR // 30
    a = np.pad(a, (0, max(0, n - len(a))))[:n]
    sf.write(os.path.join(paths.WORK, "voice.wav"), a, v.SR)
    res = {"dur": round(len(a) / v.SR, 3), "chunks": chunks, "sents": sents}
    json.dump(res, open(os.path.join(paths.WORK, "timing.json"), "w"), indent=1)
    print("dài", res["dur"])
    for c in chunks: print(c["seg"], c["start"], c["end"], c["text"])

if __name__ == "__main__": main()
