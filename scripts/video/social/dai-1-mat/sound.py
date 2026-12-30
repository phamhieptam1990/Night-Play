#!/usr/bin/env python3
"""Giọng + nhạc rất nhỏ (S.music), nhạc lùi khi nói, gần tắt trong khoảng im -> mix.wav 48 kHz."""
import importlib.util, os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR = S.SR

def main():
    voice, sils, cuts, off = [], [], [], 0.0
    for name in paths.CHAPTERS:
        a, _ = sf.read(os.path.join(paths.VOICE, name + ".wav"), dtype="float32"); voice.append(a)
        C = timeline.Chapter(name)
        sils += [(off + x, off + y) for x, y in C.sils if y - x >= 1.0]
        if name == "t1": cuts.append(off + C.at["dive"] - 1.2)
        if name in ("t2", "t3", "t4", "t5", "end"): cuts.append(off + .1)
        off += C.dur
    voice = resample_poly(np.concatenate(voice), 2, 1).astype(np.float32)
    n = len(voice); t = np.arange(n) / SR
    mus = S.music(n / SR)[:n]; mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .042 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = np.ones(n)
    for a, b in sils:
        hush = np.minimum(hush, np.interp(t, [a - .6, a, b, b + .6], [1, .07, .07, 1]))
    fx = np.zeros((n, 2), np.float32)
    for c in cuts: S.put(fx, c, S.whoosh(.9), .045)
    mus *= (duck * hush * np.clip(t / 1.5, 0, 1) * np.clip((n / SR - t) / 2.5, 0, 1))[:, None]
    mix = voice[:, None] + mus + fx
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(n / SR, 2), "s,", len(sils), "khoảng im")

if __name__ == "__main__": main()
