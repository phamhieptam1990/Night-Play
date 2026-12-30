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
    put(fx, 0, S.whoosh(1.2), .24); put(fx, .05, S.click(), .22)
    for k in range(7): put(fx, .15 + k * .34, pop(1100 - 60 * k, .08), .05, (k % 3 - 1) * .5)
    put(fx, tl.IN[0] - .1, S.whoosh(1.0), .30); put(fx, tl.BUILT + .2, S.chime(84), .08)
    for t0 in (4.4, 5.6, 7.0, 8.4, 9.9): put(fx, t0, S.thump(46), .22)  # nhịp mạch
    put(fx, tl.SQUEEZE - .1, S.breath(1.1, True), .14)
    for k in range(7): put(fx, tl.PLATE + .5 + k * .2, pop(420 + 35 * k), .12, (k % 3 - 1) * .5)
    for k in range(10): put(fx, tl.SPIKY + .2 + k * .19, pop(600 + 25 * k, .1), .08, (k % 3 - 1) * .5)
    for k in range(3): put(fx, tl.CALL + .1 + k * .38, S.chime(76 + 4 * k), .06, (k - 1) * .5)
    put(fx, tl.CALL + .3, S.whoosh(.9), .15)
    for k in range(5): put(fx, tl.TEMP + .2 + k * .62, S.thump(52), .34)  # dòng chảy đập vào nút
    put(fx, tl.STRANGE + .15, S.chime(72), .06); put(fx, tl.DISS - .2, S.chime(79), .07); put(fx, tl.DISS + .3, S.chime(83), .06)
    put(fx, tl.THREADS - .5, S.whoosh(1.1), .18)
    for k in range(16): put(fx, tl.THREADS + k * .1, pop(900 + 45 * k, .07), .055, (k % 5 - 2) * .3)
    put(fx, tl.TRAP + .5, pop(300, .22), .18); put(fx, tl.TIGHT + .1, S.breath(.8, True), .18)
    put(fx, tl.TIGHT + .9, S.thump(48), .50); put(fx, tl.TIGHT + .92, S.chime(88), .08)
    put(fx, tl.SONET + .4, S.whoosh(1.3), .17); put(fx, tl.OUT[0] - .1, S.whoosh(1.1), .24); put(fx, D - .9, S.whoosh(.9), .18)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    s = tl.STRANGE  # im trước điều bất ngờ
    hush = 1 - np.interp(np.arange(n) / SR, [s - .65, s - .45, s - .1, s], [0, .88, .88, 0])
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
