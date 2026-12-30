#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng động tự tổng hợp (dùng lại hàm của Video 1) -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env = S.SR, S.put, S.env
rng = np.random.default_rng(23)

def bubbles(d, per=14):
    """Tiếng hồ axit: rì trầm và vài bọt."""
    x = env(S.noise(d, 90, 500), d * .25, d * .3) * .25
    for _ in range(int(d * per)):
        n = int(SR * rng.uniform(.02, .06)); t = np.arange(n) / SR; f = rng.uniform(180, 700)
        b = np.sin(2 * np.pi * f * (t + 7 * t * t)) * np.sin(np.pi * np.arange(n) / n) ** 2
        i = int(rng.uniform(0, len(x) - n)); x[i:i + n] += b * rng.uniform(.08, .28) * np.sin(np.pi * i / len(x))
    return x.astype(np.float32)

def main():
    D, C = tl.DUR, tl.C
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32)
    put(fx, 0, S.whoosh(1.3), .16); put(fx, 1.7, S.thump(64), .34); put(fx, 1.72, S.chime(79), .07)
    put(fx, tl.CUT1 - .45, S.whoosh(.8), .26); put(fx, tl.CUT1, bubbles(tl.CUT2 - tl.CUT1), .28)
    for k in range(4): put(fx, C[8] + .1 + .16 * k, S.chime(76 + 3 * k), .07)
    for k in range(3): put(fx, C[9] + .25 + .27 * k, S.click(), .26)
    put(fx, tl.CUT2 - .4, S.whoosh(.75), .22); put(fx, C[12], S.chime(88), .06)
    for k in range(4): put(fx, C[13] + .25 + .42 * k, S.chime(91 - k), .035)
    put(fx, C[15] - .1, S.whoosh(.8), .14)
    for k in range(4): put(fx, C[16] + .1 + .22 * k, S.click(), .13)
    put(fx, C[18] - .1, env(S.noise(.5, 600, 2600), .1, .35), .12)
    for k in range(7): put(fx, C[20] + .55 + .36 * k, S.chime(72 + (k * 2) % 9), .045); put(fx, C[20] + .25 + .36 * k, S.click(), .09)
    put(fx, C[23] + .05, S.whoosh(1.0), .14); put(fx, C[24] + .1, env(S.noise(1.6, 1500, 5000), .5, .8), .10)
    put(fx, C[25], S.thump(46), .42); put(fx, tl.CUT3 - .4, S.whoosh(.9), .24)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(np.arange(n) / SR, [C[18] - .7, C[18] - .5, C[18] - .1, C[18]], [0, .85, .85, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
