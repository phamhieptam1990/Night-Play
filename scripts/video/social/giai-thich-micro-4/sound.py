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
    for k in range(3): put(fx, .15 + .33 * k, S.chime(84 + 3 * k), .030)          # đốm sáng
    put(fx, tl.CUT1 - .55, S.whoosh(.95), .24)                                  # lao vào lỗ chân lông
    put(fx, C[3], S.chime(76), .055)
    for k in range(5): put(fx, C[8] + .2 + .22 * k, S.click(), .09)              # ăn dầu
    put(fx, C[9], S.chime(67), .045)
    put(fx, tl.CUT2 - .4, S.whoosh(.8), .20)
    for k in range(3): put(fx, C[11] + .35 * k, S.chime(64 + 3 * k), .045)       # thức dậy
    for k in range(14): put(fx, C[12] + .3 * k, S.click(), .045)                 # bò
    for k in range(5): put(fx, C[15] + .2 * k, S.chime(86 + 2 * k), .030)        # melatonin
    put(fx, tl.CUT3 - .4, S.whoosh(.75), .18)
    for k in range(5): put(fx, C[18] + .9 + .35 * k, S.chime(79 + 2 * k), .032)  # đốm truyền sang bé
    put(fx, tl.CUT4 - .4, S.whoosh(.85), .20)
    put(fx, C[24], S.chime(72), .05)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(np.arange(n) / SR, [C[18] - .75, C[18] - .55, C[18] - .1, C[18]], [0, .85, .85, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
