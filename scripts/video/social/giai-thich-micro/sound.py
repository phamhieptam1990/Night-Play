#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền tự sinh và tiếng động tự tạo (dùng lại hàm tổng hợp của Video 1) -> mix.wav 48 kHz.
  tts-server/.venv/bin/python sound.py"""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
v = importlib.util.module_from_spec(spec); spec.loader.exec_module(v)
SR, put, env, noise = v.SR, v.put, v.env, v.noise
C, DUR = timeline.C, timeline.DUR

def plip(f=620, d=.22):
    t = np.arange(int(SR * d)) / SR
    return env(np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * t / d)) / SR) * np.exp(-t * 14), .004, .05).astype(np.float32)

def main():
    total = int(round(DUR * 30)) / 30
    fx = np.zeros((int(SR * total), 2), dtype=np.float32)
    put(fx, 0, v.whoosh(1.1), .30); put(fx, .15, v.thump(), .35); put(fx, C[2] - .45, v.whoosh(1.0), .34)
    put(fx, C[2] + .15, v.chime(88), .08)
    put(fx, C[4] - .1, v.breath(1.7, True), .24)                                  # làn hơi
    put(fx, C[6] - .1, v.whoosh(1.3), .20); put(fx, C[9] + .1, v.whoosh(.9), .13)
    put(fx, C[9] + .9, v.thump(46), .30)
    for k, m in enumerate((76, 79, 83)): put(fx, C[10] + .1 + k * .22, v.chime(m), .05, (k - 1) * .4)
    put(fx, C[10] + .9, v.thump(72), .30); put(fx, C[11] + .2, v.thump(64), .26)      # mầm bệnh tới
    for k in range(3): put(fx, C[12] - .1 + k * .45, v.whoosh(.5), .17); put(fx, C[12] + k * .45, v.chime(81 + 2 * k), .06)
    for k in range(9): put(fx, C[13] + .2 + k * .17, plip(900 - k * 55, .12), .07, (k % 3 - 1) * .5)  # tan
    for k, (dt, f) in enumerate(((0, 420), (.55, 560), (1.25, 500), (2.3, 640))): put(fx, C[14] + dt, plip(f), .22)
    put(fx, C[17] - .02, v.thump(50), .55); put(fx, C[17] + .02, v.chime(83), .09)
    put(fx, C[18] + .1, plip(760, .3), .14); put(fx, C[19] + .3, plip(880, .3), .10)
    for k in range(10): put(fx, C[20] + k * .14, plip(520 + 40 * k, .1), .07, (k % 3 - 1) * .5)
    put(fx, C[21] - .1, v.breath(1.9, True), .30); put(fx, C[21], v.chime(76), .07)
    put(fx, timeline.OUT[0] - .15, v.whoosh(1.0), .34); put(fx, DUR - 1.3, v.whoosh(1.2), .16)
    voice = resample_poly(sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")[0], 2, 1).astype(np.float32)
    mus = v.music(total)
    mus *= .10 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    n = len(fx); voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .45 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    t = np.arange(n) / SR  # lặng trước "But here's the twist"
    duck *= np.interp(t, [C[17] - .75, C[17] - .5, C[17] - .06, C[17] + .25], [1, .08, .08, 1])
    mix = fx[:n] * .8 + mus[:n] * duck[:, None] + voice[:, None]
    mix[-int(SR * .02):] *= np.linspace(1, .3, int(SR * .02))[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(total, 3), "s")

if __name__ == "__main__": main()
