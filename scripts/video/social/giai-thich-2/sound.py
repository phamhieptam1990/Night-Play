#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng động tự tổng hợp (dùng lại hàm của Video 1) -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env, tone = S.SR, S.put, S.env, S.tone
rng = np.random.default_rng(11)

def water(d):
    """Dòng nước: tiếng rì + nhiều bọt (hình sin vuốt lên ngắn)."""
    x = env(S.noise(d, 200, 1400), d * .2, d * .5) * .35
    for _ in range(int(d * 45)):
        n = int(SR * rng.uniform(.018, .05)); t = np.arange(n) / SR; f = rng.uniform(350, 1300)
        b = np.sin(2 * np.pi * f * (t + 9 * t * t)) * np.sin(np.pi * np.arange(n) / n) ** 2
        i = int(rng.uniform(0, len(x) - n)); x[i:i + n] += b * rng.uniform(.08, .3) * np.sin(np.pi * i / len(x))
    return x.astype(np.float32)

def gulp():
    t = np.arange(int(SR * .26)) / SR
    f = 260 * np.exp(-t * 5.5) + 90
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 1.5 * np.exp(-t * 4)).astype(np.float32)

def hum(d):
    t = np.arange(int(SR * d)) / SR; f = 128 * (1 + .012 * np.sin(2 * np.pi * 5.2 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return env(sum(a * np.sin(ph * k) for k, a in ((1, 1), (2, .5), (3, .28), (4, .12), (5, .07))), .18, .35).astype(np.float32)

def main():
    D, C = timeline.DUR, timeline.C
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32)
    put(fx, 0, water(1.6), .34); put(fx, .05, S.whoosh(.9), .16); put(fx, 1.6, water(1.9), .28)
    put(fx, C[3] - .1, water(1.3), .14); put(fx, C[4] + 1.03, S.thump(50), .55); put(fx, C[4] + 1.03, S.click(), .22)
    put(fx, C[5] + .9, S.chime(81), .09); put(fx, C[6] - .2, S.whoosh(.8), .18)
    put(fx, C[8], S.chime(84), .08); put(fx, C[9], S.chime(79), .08)
    put(fx, C[10] - .2, S.whoosh(.5), .13); put(fx, C[11] + .1, gulp(), .45); put(fx, C[12] + .7, S.click(), .20)
    put(fx, C[12] + .3, water(2.2), .24); put(fx, C[14] - .15, S.whoosh(.8), .15)
    put(fx, C[14] + .2, S.breath(1.2), .15); put(fx, C[15] + .1, gulp(), .50); put(fx, C[16] - .2, S.breath(.9, True), .12)
    put(fx, C[18] - .5, S.whoosh(.9), .12); put(fx, C[20] - .1, S.chime(76), .07)
    put(fx, C[21] + .35, S.thump(48), .48); put(fx, C[21] + .35, S.click(), .18)
    put(fx, C[22] + .15, hum(C[23] - C[22] - .15), .10); put(fx, C[22] + .3, S.chime(88), .07)
    put(fx, C[23] + .15, S.breath(1.4, True), .17); put(fx, C[24] + .2, S.whoosh(1.1), .17)
    put(fx, D - .9, water(.9), .22)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(np.arange(n) / SR, [C[18] - .65, C[18] - .45, C[18] - .1, C[18]], [0, .85, .85, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
