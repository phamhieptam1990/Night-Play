#!/usr/bin/env python3
"""Âm thanh Video 8: giọng + nhạc nền nhỏ + gió tuyết, răng lập cập, tim đập, tiếng xung cơ, bừng ấm -> mix.wav 48 kHz."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put = S.SR, S.put

def main():
    D, C, st = tl.DUR, tl.C, tl.start
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32); t = np.arange(n) / SR
    # gió đêm: nhiễu dải thấp, phập phồng; nhỏ đi khi vào trong người (nối vòng khít)
    for k, (lo, hi, vol) in enumerate(((160, 620, .050), (700, 1500, .014))):
        w = S.noise(D, lo, hi)[:n]; w = np.pad(w, (0, n - len(w)))
        w /= max(1e-6, float(np.abs(w).max()))
        swell = .65 + .35 * np.sin(2 * np.pi * t / D * (5 + 2 * k) + k)
        amp = np.interp(t, [0, st("brain") - .1, st("brain") + .3, st("power") - .1, st("power") + .2, C[19] + .8,
                            st("fear"), st("tonight") - .1, st("tonight") + .2, D],
                        [1, 1, .2, .12, 1, .15, .1, .1, 1, 1])
        put(fx, 0, (w * swell * amp).astype(np.float32), vol * 3.2, pan=(-.3, .3)[k])
    # răng lập cập: tiếng gõ nhỏ theo đợt run
    for a, b, v in ((.05, st("brain"), .055), (st("tonight") + .1, D - .1, .045)):
        s = a
        while s < b:
            burst = max(0.0, np.sin(2 * np.pi * .72 * (s - D if a > 1 else s) + 1.2))
            if burst > .25: put(fx, s, S.click(), v * burst * (1.5 if st("jaw") <= s < st("side") else 1.0))
            s += 1 / 9.4
    put(fx, C[4] + .3, S.chime(74), .06); put(fx, st("dive") - .2, S.whoosh(1.4), .16)
    for k in range(5): put(fx, C[7] + .25 + .42 * k, S.chime(84 - 3 * k), .030)
    put(fx, st("cord") - .2, S.whoosh(1.0), .12)
    for k in range(7): put(fx, st("cord") + .2 + .22 * k, S.chime(66 + 2 * k), .018)
    s = st("pec") + .1
    while s < st("quiet"):
        put(fx, s, S.thump(74), .20); s += 1 / 2.8
    for s in (st("quiet") + .05, st("quiet") + .40): put(fx, s, S.thump(48), .34)
    put(fx, C[17] + .1, S.whoosh(1.8), .15); put(fx, C[19] - .02, S.thump(44), .40)
    for k in range(4): put(fx, C[19] + .02 + .14 * k, S.chime(72 + (0, 4, 7, 12)[k]), .045)
    s = st("fear") + .02
    while s < st("tonight") - .2:
        put(fx, s + .05, S.thump(56), .30); put(fx, s + .15, S.thump(66), .18); s += 1 / 2.3
    put(fx, st("adrenal") - .2, S.whoosh(1.0), .12); put(fx, st("tonight") - .25, S.whoosh(1.0), .14)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .075 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    q0, q1 = st("quiet"), C[17]
    hush = 1 - np.interp(t, [q0 - .15, q0, q1 - .08, q1], [0, .9, .9, 0])      # im trước điều bất ngờ
    mix = fx * .85 * (1 - .25 * (1 - duck))[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .3, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
