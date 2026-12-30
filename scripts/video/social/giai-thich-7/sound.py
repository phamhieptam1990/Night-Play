#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng tim, tiếng đĩa quay (cao thấp theo tốc độ), tiếng mạch -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put = S.SR, S.put

def main():
    D, C = tl.DUR, tl.C
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32); t = np.arange(n) / SR
    for s in (.16, C[23] + .45):
        put(fx, s, S.thump(52), .30); put(fx, s + .16, S.thump(66), .18)
    put(fx, .2, S.whoosh(1.5), .20); put(fx, .5, S.chime(86), .05); put(fx, 1.3, S.chime(79), .06)
    # tiếng đĩa quay: cao độ theo tốc độ
    ts = np.arange(0, D, .02); sp = np.interp(t, ts, [tl.speed(x) / 230 for x in ts])
    ph = 2 * np.pi * np.cumsum(96 * (.55 + .45 * sp)) / SR
    hum = (np.sin(ph) + .35 * np.sin(2 * ph) + .18 * np.sin(4 * ph + .7)).astype(np.float32)
    amp = np.interp(t, [0, 1.2, C[2], C[3], C[5] + .4, C[7], C[13] - .2, C[13] + .2, C[16] - .5, C[16] - .2, C[19],
                        C[19] + .3, C[22], C[22] + .5, D],
                    [0, .25, .5, 1.0, 1.0, .45, .45, 1.0, 1.0, 0, 0, .3, .3, 0, 0])
    put(fx, 0, (hum * amp * (.6 + .4 * sp)).astype(np.float32), .030)
    for k in range(3): put(fx, C[5] + .15 + .5 * k, S.chime(81 + 3 * k), .035)
    put(fx, C[7] - .2, S.whoosh(1.0), .12); put(fx, C[9] - .2, S.whoosh(1.2), .14)
    s = C[16] + .1
    while s < C[19] - .3:
        put(fx, s + .25, S.thump(60), .30); put(fx, s + .25, S.chime(72), .02); s += 1.0
    for k in range(9): put(fx, C[21] + .13 * k, S.chime(76 + k), .022)
    put(fx, C[22] + .1, S.whoosh(1.6), .18)
    for k in range(4): put(fx, C[22] + .3 + .25 * k, S.chime(74 + 4 * k), .04)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .080 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(t, [C[16] - .75, C[16] - .5, C[16] - .1, C[16]], [0, .8, .8, 0])  # im trước "Feel your wrist"
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .3, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
