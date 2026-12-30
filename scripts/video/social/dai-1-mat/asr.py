#!/usr/bin/env python3
"""Chép ngược từng chương bằng whisper-base.en, so chữ và mốc đầu câu.  <venv asr>/bin/python asr.py [chương...]"""
import difflib, json, os, re, sys
from multiprocessing import Pool
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths
os.environ["HF_HUB_OFFLINE"] = "1"
NUM = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "10": "ten"}

def norm(s):
    s = s.lower().replace("’", "'").replace("millimetre", "millimeter")
    return [NUM.get(w, w) for w in re.findall(r"[a-z']+|\d+", s)]

def one(name):
    import torch
    from transformers import pipeline
    torch.set_num_threads(2)
    a, sr = sf.read(os.path.join(paths.VOICE, name + ".wav"), dtype="float32")
    a = resample_poly(a, 16000, sr).astype(np.float32)
    p = pipeline("automatic-speech-recognition", model="openai/whisper-base.en")
    T = json.load(open(os.path.join(paths.VOICE, name + ".json")))
    # chép từng đoạn giữa hai khoảng im: tránh whisper lặp câu / đặt mốc lùi vào chỗ lặng
    cuts = [0.0] + [b - .1 for _, b in T["sils"]] + [len(a) / 16000]
    heard = []
    for x, y in zip(cuts, cuts[1:]):
        r = p({"raw": a[int(x * 16000):int(y * 16000)].copy(), "sampling_rate": 16000}, return_timestamps="word",
              chunk_length_s=30, stride_length_s=5)
        heard += [(w, x + c["timestamp"][0]) for c in r["chunks"] for w in norm(c["text"])]
    want, mark = [], []
    for c in T["chunks"]:
        mark.append((len(want), c)); want += norm(c["text"])
    sm = difflib.SequenceMatcher(None, want, [w for w, _ in heard], autojunk=False)
    diff = [(" ".join(want[i1:i2]), " ".join(w for w, _ in heard[j1:j2])) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"]
    at = {i + k: heard[j + k][1] for i, j, n in sm.get_matching_blocks() for k in range(n)}
    d = [c.get("sub", c["start"]) - at[i] for i, c in mark if i in at]
    return name, len(want), len(want) - sum(b.size for b in sm.get_matching_blocks()), diff, d

def main():
    with Pool(2) as p: res = p.map(one, sys.argv[1:] or paths.CHAPTERS)
    every = []
    for name, n, bad, diff, d in res:
        every += [abs(x) for x in d]
        print(f"{name}: {n} từ, lệch chữ {bad}", diff if diff else "")
    print("tổng từ", sum(r[1] for r in res), "lệch chữ", sum(r[2] for r in res),
          "| mốc whisper: trung vị", round(float(np.median(every)), 3), "p95", round(float(np.percentile(every, 95)), 3),
          "lớn nhất", round(max(every), 3))

if __name__ == "__main__": main()
