#!/usr/bin/env python3
"""Nghe lại giọng bằng whisper-base.en có sẵn trên máy, theo từng đoạn cắt ở chỗ lặng (tránh lặp chữ khi dài).
  <venv asr>/bin/python asr.py [tệp wav]"""
import json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths
os.environ["HF_HUB_OFFLINE"] = "1"
from transformers import pipeline, logging
logging.set_verbosity_error()

def norm(s): return re.findall(r"[a-z0-9']+", s.lower().replace("’", "'").replace("10", "ten"))

def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(paths.WORK, "voice.wav")
    a, sr = sf.read(path, dtype="float32"); a = a if a.ndim == 1 else a.mean(1)
    a = resample_poly(a, 16000, sr).astype(np.float32)
    T = json.load(open(os.path.join(paths.WORK, "timing.json")))
    p = pipeline("automatic-speech-recognition", model="openai/whisper-base.en")
    segs = sorted({c["seg"] for c in T["chunks"]})
    want, heard = [], []
    for s in segs:
        cs = [c for c in T["chunks"] if c["seg"] == s]
        t0, t1 = max(0, cs[0]["start"] - .12), cs[-1]["end"] + .1
        r = p({"raw": a[int(t0 * 16000):int(t1 * 16000)], "sampling_rate": 16000})["text"]
        w = [x for c in cs for x in norm(c["text"])]
        print(s, "OK " if w == norm(r) else "KHAC", r.strip())
        want += w; heard += norm(r)
    print("số từ lời", len(want), "nghe", len(heard), "khớp chữ", want == heard)

if __name__ == "__main__": main()
