#!/usr/bin/env python3
"""Âm thanh Video 9: giọng + nhạc nền nhỏ + nhịp thở của viên sỏi, rơi, cứng dần, lao vào, bọt, đường, ho và bật ra -> mix.wav 48 kHz."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put = S.SR, S.put
RR = np.random.RandomState(5)

def noise(dur, lo, hi):
    w = S.noise(dur, lo, hi).astype(np.float32); return w / max(1e-6, float(np.abs(w).max()))

def burst(dur, lo, hi, attack=.008, decay=8.0):
    w = noise(dur, lo, hi); t = np.arange(len(w)) / SR
    return (w * np.minimum(1, t / attack) * np.exp(-t * decay)).astype(np.float32)

def sweep(dur, f0, f1, decay=6.0):
    t = np.arange(int(SR * dur)) / SR; f = f0 * (f1 / f0) ** (t / dur)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay) * np.minimum(1, t / .004)).astype(np.float32)

def breath(dur):
    w = noise(dur, 250, 1100); t = np.arange(len(w)) / SR
    return (w * np.sin(np.pi * t / dur) ** 2).astype(np.float32)

def main():
    D, C, st = tl.DUR, tl.C, tl.start
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32); t = np.arange(n) / SR
    for a, b, v in ((0.0, st("solid"), .10), (st("still"), D - .7, .09)):           # hơi thở ướt của viên sỏi
        x = a
        while x < b:
            put(fx, x, breath(.75), v); put(fx, x + .08, sweep(.16, 180, 320, 14), v * .5); x += 1.3
    put(fx, C[2], S.thump(52), .30); put(fx, C[2] + .26, S.thump(60), .18)
    for k in range(5): put(fx, C[2] + .1 + .17 * k, sweep(.09, 500 + 90 * k, 1100 + 120 * k, 30), .05, pan=(-.3, .3)[k % 2])
    put(fx, st("solid") - .15, S.whoosh(.7), .10)
    for name, v in (("cut", 1.0), ("plunge", .45)):                                # hai cú lao xuyên (cú sau nhỏ vì đè lên lời)
        put(fx, st(name) - .55, S.whoosh(1.1), .17 * v); put(fx, st(name) - .02, S.thump(40), .25 * v)
    for k in range(26):                                                            # vụn rơi
        x = C[7] + .1 + k * .12 + RR.rand() * .06
        put(fx, x, sweep(.07, 700 + 500 * RR.rand(), 260, 34), .055, pan=float(RR.rand() - .5))
    for k, c in enumerate((7, 8, 9)): put(fx, C[c], S.chime(70 + 3 * k), .035)
    for k in range(16):                                                            # cứng dần: lách tách
        put(fx, C[12] + .2 + k * .17, burst(.05, 1800, 5200, .001, 90), .08 + .004 * k, pan=float(RR.rand() - .5) * .6)
    put(fx, C[15] - .02, S.chime(64), .09); put(fx, C[15] - .02, S.thump(58), .24)
    put(fx, st("people") - .15, S.whoosh(.8), .12)
    for k in range(3): put(fx, C[18] - .08 + .11 * k, S.chime(72 + (0, 4, 7)[k]), .07)
    put(fx, st("breath") - .15, S.whoosh(.7), .10); put(fx, C[21] - .05, breath(1.5), .20)
    put(fx, st("stone") - .1, S.thump(44), .34)
    x = C[25]
    while x < C[28] - .2: put(fx, x, S.thump(56), .20); put(fx, x + .16, S.thump(66), .11); x += .62
    for k in range(22):                                                            # bọt ôxy bị hút
        x = C[29] - .5 + k * .12; put(fx, x, sweep(.08, 420 + 400 * RR.rand(), 1300, 26), .045, pan=float(RR.rand() - .5))
    for k in range(24):                                                            # hạt đường rơi
        put(fx, C[30] + .05 + k * .045, S.chime(88 + int(RR.rand() * 8)), .016, pan=float(RR.rand() - .5))
    put(fx, C[31], burst(1.6, 1500, 4200, .25, 1.6), .14); put(fx, C[31], S.thump(46), .26)
    # ho: lấy đà (hít), hai cú khục, sỏi bật "póc", bay vút, giọt rơi
    put(fx, C[32] + .05, breath(.9), .18)
    for a, v in ((tl.COUGH + .12, .36), (tl.POP, .50)):
        put(fx, a, burst(.34, 180, 2600, .006, 13), .75 * v); put(fx, a, S.thump(62), .55 * v)
        put(fx, a + .02, burst(.16, 900, 4800, .003, 24), .28 * v)
    put(fx, tl.POP + .03, sweep(.14, 300, 1250, 18), .34); put(fx, tl.POP + .10, S.whoosh(.75), .22, pan=.3)
    for k in range(7): put(fx, tl.POP + .12 + .07 * k, sweep(.06, 1100 + 120 * k, 500, 40), .06, pan=float(RR.rand() - .3))
    put(fx, st("still") - .2, S.whoosh(.8), .12); put(fx, C[36], S.thump(50), .34); put(fx, C[36] + .28, S.thump(58), .2)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .072 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    q0, q1 = st("stone"), C[23]
    hush = 1 - np.interp(t, [q0 - .1, q0 + .1, q1 - .05, q1 + .1], [0, .85, .85, 0])      # im trước điều bất ngờ
    mix = fx * (1 - .3 * (1 - duck))[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .3, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix = np.tanh(mix * 1.0) / np.tanh(1.0) * .97
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
