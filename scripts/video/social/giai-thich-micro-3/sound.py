#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng động tự tổng hợp (dùng lại hàm của Video 1) -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env = S.SR, S.put, S.env

def main():
    D, C = tl.DUR, tl.C
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32)
    put(fx, .2, env(S.noise(.9, 250, 1400), .5, .4), .10)                       # ép
    for k in range(5): put(fx, C[2] + .3 + .13 * k, S.click(), .16)             # hạt trồi ra
    for k in range(4): put(fx, C[4] + .15 + .2 * k, S.chime(70 - 2 * k), .05)   # đi xuống
    put(fx, tl.CUT1 - .45, S.whoosh(.85), .26)
    put(fx, C[7], S.chime(79), .06); put(fx, C[8], S.click(), .14); put(fx, C[9], S.chime(64), .06)
    for k in range(6): put(fx, C[9] + .15 + .16 * k, S.click(), .08)
    for k in range(4): put(fx, C[11] + .1 * k, S.chime(84 + 2 * k), .035)
    put(fx, C[12] + .1, S.thump(70), .34); put(fx, C[13] + .5, S.thump(56), .30)
    put(fx, C[14] + .1, S.whoosh(1.1), .12); put(fx, C[17], S.thump(48), .36)
    put(fx, C[18] + .2, env(S.noise(1.6, 120, 600), .6, .8), .12)
    put(fx, tl.CUT2 - .4, S.whoosh(.75), .22); put(fx, C[21], S.chime(86), .05); put(fx, C[23], S.thump(44), .30)
    put(fx, tl.CUT3 - .4, S.whoosh(.9), .22)
    for k in range(7): put(fx, C[24] + .2 + .48 * k, S.click(), .08)            # qua ngày
    put(fx, C[27], S.whoosh(1.2), .14)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(np.arange(n) / SR, [C[20] - .7, C[20] - .5, C[20] - .1, C[20]], [0, .85, .85, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
