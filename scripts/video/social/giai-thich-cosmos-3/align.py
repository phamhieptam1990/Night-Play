#!/usr/bin/env python3
"""Mốc phụ đề đo bằng wav2vec2 (ép chữ khớp tiếng, CTC Viterbi) -> ghi "sub"/"sub_end" vào timing.json.
"start" giữ nguyên vì hoạt hình bám theo nó.
  <venv asr>/bin/python align.py [voice.wav hoặc mix đã xuất] [--ghi]"""
import json, os, re, sys
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly
import paths
os.environ["HF_HUB_OFFLINE"] = "1"
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

def starts(path, chunks):
    x, sr = sf.read(path, dtype="float32"); x = x if x.ndim == 1 else x.mean(1)
    a = resample_poly(x, 16000, sr).astype(np.float32)
    name = "facebook/wav2vec2-base-960h"
    proc, model = Wav2Vec2Processor.from_pretrained(name), Wav2Vec2ForCTC.from_pretrained(name).eval()
    with torch.no_grad():
        lp = model(proc(a, sampling_rate=16000, return_tensors="pt").input_values).logits[0].log_softmax(-1).numpy()
    vocab = proc.tokenizer.get_vocab(); blank = vocab["<pad>"]
    text, first = "", []
    for c in chunks:
        first.append(len(text)); text += re.sub(r"[^A-Z' ]", "", c.get("spoken", c["text"]).upper()).strip().replace(" ", "|") + "|"
    st = [blank]  # trạng thái xen kẽ blank
    for ch in text: st += [vocab[ch], blank]
    T, N = len(lp), len(st); V = np.full((T, N), -np.inf); B = np.zeros((T, N), int)
    V[0, 0], V[0, 1] = lp[0, st[0]], lp[0, st[1]]
    for t in range(1, T):
        for n in range(N):
            cand = [(V[t - 1, n], n)]
            if n > 0: cand.append((V[t - 1, n - 1], n - 1))
            if n > 1 and st[n] != blank and st[n] != st[n - 2]: cand.append((V[t - 1, n - 2], n - 2))
            best, arg = max(cand); V[t, n] = best + lp[t, st[n]]; B[t, n] = arg
    n = N - 1 if V[-1, N - 1] > V[-1, N - 2] else N - 2; route = []
    for t in range(T - 1, -1, -1): route.append(n); n = B[t, n]
    route = route[::-1]; dt = len(a) / 16000 / T
    return [route.index(2 * s + 1) * dt for s in first]

def main():
    tj = os.path.join(paths.WORK, "timing.json"); T = json.load(open(tj))
    args = [a for a in sys.argv[1:] if a != "--ghi"]
    got = starts(args[0] if args else os.path.join(paths.WORK, "voice.wav"), T["chunks"])
    worst = []
    for c, t in zip(T["chunks"], got):
        d = c.get("sub", c["start"]) - t; worst.append(abs(d))
        print(f"{c.get('sub', c['start']):6.2f} wav2vec {t:6.2f} lệch {d:+.2f} {c['text']}")
    print("lệch lớn nhất", round(max(worst), 3), "trung vị", round(float(np.median(worst)), 3))
    if "--ghi" in sys.argv:
        for i, (c, t) in enumerate(zip(T["chunks"], got)):
            c["sub"] = 0.0 if i == 0 else round(t, 3)
        json.dump(T, open(tj, "w"), indent=1); print("đã ghi")

if __name__ == "__main__": main()
