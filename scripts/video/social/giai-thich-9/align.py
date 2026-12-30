#!/usr/bin/env python3
"""Mốc phụ đề bằng wav2vec2 + CTC Viterbi vector hoá.
  <venv asr>/bin/python align.py [--ghi] [mix.wav]"""
import json, os, re, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths
os.environ["HF_HUB_OFFLINE"] = "1"

def viterbi(lp, st, blank):
    T, N = len(lp), len(st); st = np.array(st)
    skip = np.zeros(N, bool); skip[2:] = (st[2:] != blank) & (st[2:] != st[:-2])
    V = np.full(N, -np.inf); V[0], V[1] = lp[0, st[0]], lp[0, st[1]]
    B = np.zeros((T, N), np.int8)
    for t in range(1, T):
        c = np.full((3, N), -np.inf); c[0] = V; c[1, 1:] = V[:-1]; c[2, 2:] = V[:-2]; c[2, ~skip] = -np.inf
        B[t] = c.argmax(0); V = c.max(0) + lp[t, st]
    n = N - 1 if V[N - 1] > V[N - 2] else N - 2; route = np.zeros(T, int)
    for t in range(T - 1, -1, -1): route[t] = n; n -= int(B[t, n])
    return route

def starts(x, sr, chunks):
    import torch
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
    torch.set_num_threads(2)
    a = resample_poly(x, 16000, sr).astype(np.float32)
    name = "facebook/wav2vec2-base-960h"
    proc, model = Wav2Vec2Processor.from_pretrained(name), Wav2Vec2ForCTC.from_pretrained(name).eval()
    with torch.no_grad():
        lp = model(proc(a, sampling_rate=16000, return_tensors="pt").input_values).logits[0].log_softmax(-1).numpy()
    vocab = proc.tokenizer.get_vocab(); blank = vocab["<pad>"]
    text, first = "", []
    for c in chunks:
        first.append(len(text)); text += re.sub(r"[^A-Z' ]", "", c["text"].upper()).strip().replace(" ", "|") + "|"
    st = [blank]
    for ch in text: st += [vocab[ch], blank]
    route = viterbi(lp, st, blank); dt = len(a) / 16000 / len(lp)
    return [int(np.argmax(route >= 2 * s + 1)) * dt for s in first]

def main():
    """Ghi/đo mốc "sub" trong timing.json (tham số: tệp wav khác để đo lại trên bản trộn)."""
    args = [a for a in sys.argv[1:] if a != "--ghi"]; mix = args[0] if args else None
    jp = os.path.join(paths.WORK, "timing.json"); T = json.load(open(jp))
    x, sr = sf.read(mix or os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    x = x if x.ndim == 1 else x.mean(1)
    got = starts(x, sr, T["chunks"])
    if not mix and "--ghi" in sys.argv:
        firsts = [s["start"] for s in T["sents"]]
        for c, t in zip(T["chunks"], got):
            # đầu câu: mốc thật (tệp câu đã cắt sát tiếng) chính xác hơn CTC
            c["sub"] = c["start"] if c["start"] in firsts else round(t, 3)
        json.dump(T, open(jp, "w"), indent=1)
    every = []
    for c, t in zip(T["chunks"], got):
        d = c.get("sub", c["start"]) - t; every.append(abs(d))
        if abs(d) > .15: print(f"  {c.get('sub', c['start']):6.2f} lệch {d:+.2f} {c['text']}")
    print("cụm", len(every), "lệch lớn nhất", round(max(every), 3), "trung vị", round(float(np.median(every)), 3),
          "quá 0,15 s:", sum(d > .15 for d in every))

if __name__ == "__main__": main()
