#!/usr/bin/env python3
"""Chép ngược giọng bằng whisper-base.en (có sẵn trên máy) và so mốc đầu mỗi cụm phụ đề.
  tts-server/.venv/bin/python asr.py [tệp âm thanh wav]"""
import json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths
os.environ["HF_HUB_OFFLINE"] = "1"
from transformers import pipeline

def norm(s):
    s = s.lower().replace("’", "'").replace("10", "ten").replace("3", "three").replace("they're", "they are")
    return re.findall(r"[a-z']+", s)

def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(paths.WORK, "voice.wav")
    a, sr = sf.read(path, dtype="float32"); a = a if a.ndim == 1 else a.mean(1)
    a = resample_poly(a, 16000, sr).astype(np.float32)
    p = pipeline("automatic-speech-recognition", model="openai/whisper-base.en")
    r = p({"raw": a, "sampling_rate": 16000}, return_timestamps="word", chunk_length_s=30, stride_length_s=5)
    print(r["text"])
    heard = [(norm(w["text"])[0], w["timestamp"][0]) for w in r["chunks"] if norm(w["text"])]
    T = json.load(open(os.path.join(paths.WORK, "timing.json")))
    want = [w for c in T["chunks"] for w in norm(c["text"])]
    print("số từ lời", len(want), "nghe", len(heard), "khớp chữ", want == [w for w, _ in heard])
    i, worst = 0, 0
    for c in T["chunks"]:
        w = norm(c["text"])
        for j in range(max(0, i - 3), min(len(heard), i + 4)):
            if heard[j][0] == w[0]:
                d = c.get("sub", c["start"]) - heard[j][1]; worst = max(worst, abs(d))
                print(f"{c.get('sub', c['start']):6.2f} lệch {d:+.2f} {c['text']}"); break
        else: print(f"{c['start']:6.2f} ???   {c['text']}")
        i += len(w)
    print("lệch lớn nhất", round(worst, 3))

if __name__ == "__main__": main()
