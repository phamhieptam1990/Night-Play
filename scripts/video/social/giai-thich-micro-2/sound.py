#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng động tự tổng hợp (dùng lại hàm của Video 1) -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env = S.SR, S.put, S.env

def pop(f=520, d=.16):
    t = np.arange(int(SR * d)) / SR
    return env(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.3 * t / d)) / SR) * np.exp(-t * 18), .004, .04).astype(np.float32)

def main():
    D = tl.DUR
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32)
    put(fx, 0, S.whoosh(1.4), .26); put(fx, tl.SMALL - .2, S.whoosh(1.2), .2)
    put(fx, tl.STRETCH, S.whoosh(1.6), .22); put(fx, tl.TALLER + .2, S.chime(84), .08)
    put(fx, tl.FITS + .12, S.whoosh(.45), .36); put(fx, tl.FITS + .55, S.click(), .3); put(fx, tl.HUNDREDTH + .2, S.chime(88), .08)
    put(fx, tl.FIRST - .3, S.whoosh(.8), .2)
    for k in range(10): put(fx, tl.FIRST + .2 + k * .28, pop(480 + 30 * k, .09), .09, (k % 3 - 1) * .5)
    put(fx, tl.COIL - .2, S.whoosh(.7), .16)
    for k in range(20): put(fx, tl.COIL + .15 + k * .16, pop(620 + 28 * k, .07), .06, (k % 5 - 2) * .25)
    put(fx, tl.SPECK + .4, S.whoosh(1.0), .24); put(fx, tl.SPECK + 1.3, S.chime(91), .09)
    put(fx, tl.UNWIND - .1, S.breath(1.0, True), .16); put(fx, tl.UNWIND + .2, S.chime(79), .07)
    for k in range(9): put(fx, tl.READS - .7 + k * .17, pop(900 + 25 * k, .06), .07, k / 16)
    put(fx, tl.STRANGE + .2, S.chime(72), .06); put(fx, tl.NEARLY + .2, S.whoosh(1.2), .12); put(fx, tl.SAME, S.chime(76), .07)
    put(fx, tl.EYE + .05, S.chime(84), .11, -.5); put(fx, tl.EYE + .45, S.chime(79), .11, .5)
    put(fx, tl.BOOK - .1, S.whoosh(1.1), .22); put(fx, tl.BOOK + .8, S.thump(52), .25); put(fx, D - .9, S.whoosh(.9), .18)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    s = tl.STRANGE  # im trước điều bất ngờ
    hush = 1 - np.interp(np.arange(n) / SR, [s - .65, s - .45, s - .08, s], [0, .9, .9, 0])
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
