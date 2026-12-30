#!/usr/bin/env python3
"""Mốc phụ đề bằng wav2vec2 + CTC Viterbi vector hoá (numpy), mỗi chương một tiến trình.
  <venv asr>/bin/python align.py --ghi        ghi "sub" vào voice/<chương>.json
  <venv asr>/bin/python align.py <mix.wav>    đo lại phụ đề trên bản trộn cuối (cắt theo chương)"""
import json, os, re, sys
from multiprocessing import Pool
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

def one(job):
    name, mix, offset = job
    jp = os.path.join(paths.VOICE, name + ".json"); T = json.load(open(jp))
    if mix:
        sr = sf.info(mix).samplerate
        x, sr = sf.read(mix, start=int(offset * sr), frames=int(T["dur"] * sr), dtype="float32")
    else: x, sr = sf.read(os.path.join(paths.VOICE, name + ".wav"), dtype="float32")
    x = x if x.ndim == 1 else x.mean(1)
    got = starts(x, sr, T["chunks"])
    if not mix and "--ghi" in sys.argv:
        for c, t in zip(T["chunks"], got):
            # đầu câu: mốc thật (tệp câu đã cắt sát tiếng) chính xác hơn CTC
            c["sub"] = c["start"] if c["sent"] else round(t, 3)
        json.dump(T, open(jp, "w"), indent=1)
    return name, [(c.get("sub", c["start"]) - t, c["text"], c.get("sub", c["start"])) for c, t in zip(T["chunks"], got)]

def main():
    args = [a for a in sys.argv[1:] if a != "--ghi"]; mix = args[0] if args else None
    off, jobs = 0.0, []
    for n in paths.CHAPTERS:
        jobs.append((n, mix, off)); off += json.load(open(os.path.join(paths.VOICE, n + ".json")))["dur"]
    with Pool(2) as p: res = p.map(one, jobs)
    every = [abs(d) for _, r in res for d, _, _ in r]
    for name, r in res:
        for d, text, at in r:
            if abs(d) > .15: print(f"  {name} {at:6.2f} lệch {d:+.2f} {text}")
    print("cụm", len(every), "lệch lớn nhất", round(max(every), 3), "trung vị", round(float(np.median(every)), 3),
          "quá 0,15 s:", sum(d > .15 for d in every))

if __name__ == "__main__": main()
