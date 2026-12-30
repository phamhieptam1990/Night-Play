#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng thở êm theo đúng nhịp hình + vài tiếng động nhẹ -> mix.wav 48 kHz stereo."""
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
    # tiếng thở: nhiễu lọc, hít vào sáng hơn thở ra
    ts = np.arange(0, D, .01); b = np.array([tl.breath_at(t) for t in ts])
    db = np.gradient(b, .01); t = np.arange(n) / SR
    inn = np.interp(t, ts, np.clip(db, 0, None)); out = np.interp(t, ts, np.clip(-db, 0, None))
    for gain, curve, lo, hi in ((.050, inn, 300, 1600), (.035, out, 150, 800)):
        x = S.noise(D + .1, lo, hi)[:n]; x = x / max(1e-6, np.abs(x).max())
        put(fx, 0, (x * curve / max(1e-6, curve.max())).astype(np.float32), gain * 4)
    put(fx, C[3] - .1, S.whoosh(1.3), .16)
    for s in [s for s in tl.STARTS if C[3] + .5 < s < C[6]]: put(fx, s + .1, S.chime(76), .05)
    for k in range(4): put(fx, C[6] + .1 + .42 * k, S.chime(79 + 2 * k), .03)
    put(fx, C[8] - .05, S.thump(52), .22); put(fx, C[10] - .1, S.whoosh(1.0), .14)
    for k in range(3): put(fx, C[13] + .2 + .45 * k, S.chime(84 + 2 * k), .04)
    put(fx, C[15] - .2, S.chime(67), .06); put(fx, C[16], S.whoosh(1.0), .12)
    put(fx, C[18] + .1, S.thump(70), .16); put(fx, C[19] + .1, S.thump(60), .16); put(fx, C[21], S.chime(81), .06)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .080 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(t, [C[15] - .7, C[15] - .5, C[15] - .1, C[15]], [0, .8, .8, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
