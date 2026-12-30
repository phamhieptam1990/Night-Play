#!/usr/bin/env python3
"""Âm của Video 5: gió đặc của Titan, nhịp đập cánh, băng lách tách, mặt hồ, giọt rơi chậm, quãng im, cánh quạt robot.
  tts-server/.venv/bin/python sound.py  -> mix.wav 48 kHz stereo"""
import math, os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from synth import *
import base as b

HUSH = (b.END["falls in slow motion."] + .04, b.at("And NASA") - .05)

def noise(band):
    x = filt(rng.standard_normal((N, 2)), "bandpass", band); return x / np.abs(x).max()

def wind(now):
    air, howl = noise((80, 700)), noise((350, 1300))
    lvl = np.interp(now, [0, b.CUT2, b.CUT3, b.CUT4 - .2, b.CUT4 + .3, b.CUT5 - .2, b.CUT5 + .2, b.CUT7 - .2, b.CUT7 + .2,
                          b.CUT8, b.CUT10, b.CUT10 + .4, HUSH[0], HUSH[1], b.CUT12, b.CUT13, DUR],
                    [.45, .6, .8, .5, .05, .05, .9, .8, .25, .6, .55, .2, .2, .45, .5, .55, .45])
    gust = .72 + .28 * np.sin(2 * np.pi * .41 * now + np.sin(now * 1.6))
    return (air * (lvl * gust)[:, None] * .30 + howl * (lvl * gust ** 3)[:, None] * .08).astype(np.float32)

def flaps(fx):
    """Tiếng vỗ cánh đúng nhịp đập của hình (tần số từng cảnh)."""
    spans = ((0, b.CUT2, 1.05, 1.35), (b.CUT2, b.CUT3, 1.25, math.pi / 2), (b.CUT3, b.CUT4, .95, 1.2), (b.CUT5, b.CUT6, .72, 1.4),
             (b.CUT6, b.CUT7, .85, 2.0), (b.CUT8, b.CUT9, .8, 1.5), (b.CUT9, b.CUT10, .75, 1.0), (b.CUT10, b.CUT11, .42, 1.9),
             (b.CUT12, b.CUT13, .85, 2.2), (b.CUT13, DUR, 1.05, 1.35 - 2 * math.pi * 1.05 * (DUR - b.CUT13)))
    for t0, t1, f, ph in spans:
        for k in range(-3, 12):                                 # cánh quạt xuống nhanh nhất khi pha = pi
            t = t0 + (math.pi * (2 * k + 1) - ph) / (2 * math.pi * f)
            if t0 <= t < t1: put(fx, max(0, t - .14), S.whoosh(.34), .085, .25 * (-1) ** k)

def rotor(now):
    """Cánh quạt robot: nền ù có nhịp chém, to dần khi robot tới gần."""
    ph = 2 * np.pi * np.cumsum(np.full(N, 92.0)) / SR
    hum = sum(np.sin(ph * k + k) / k ** 1.1 for k in range(1, 9))
    chop = .62 + .38 * np.abs(np.sin(2 * np.pi * 23 * now))
    lvl = np.interp(now, [0, b.CUT11 + .2, b.CUT11 + 2.6, b.CUT12, b.CUT13 - .2, b.CUT13 + .5, DUR], [0, 0, 1, .85, .7, 0, 0])
    x = filt((hum * chop * lvl).astype(np.float32), "lowpass", 1400)
    return np.stack([x, x], 1) * .035

def main():
    now = np.arange(N) / SR
    mus, fx = stereo(), stereo()
    mus += (drone(DUR + .01)[:N] * .14)[:, None].astype(np.float32)
    for t0, t1, notes, g in ((0, b.CUT4, (50, 57, 62, 65, 69), .17), (b.CUT4 - .2, b.CUT5, (46, 53, 58, 62, 65, 70), .24),
                             (b.CUT5 - .2, b.CUT7, (43, 55, 59, 62, 67), .18), (b.CUT7 - .2, b.CUT8, (45, 52, 57, 60, 64), .14),
                             (b.CUT8 - .2, b.CUT10, (41, 53, 57, 60, 65), .18), (b.CUT10 - .2, HUSH[0], (48, 55, 62, 64, 71), .14),
                             (HUSH[1], b.CUT12, (38, 45, 50, 57, 62, 66), .24), (b.CUT12 - .2, b.CUT13 + .2, (43, 55, 59, 62, 69, 74), .26),
                             (b.CUT13 - .1, DUR, (50, 57, 62, 65, 69), .18)):
        x = choir(notes, t1 - t0 + .5, .5 if t0 else .05, .9, 2300)
        i = int(t0 * SR); m = min(len(x), N - i); mus[i:i + m] += x[:m] * g
    put(fx, 0.0, boom(2.4, 46), .34); put(fx, 0.0, S.whoosh(1.0), .13)
    for t0, v in ((b.CUT2, .14), (b.CUT3, .2), (b.CUT4, .3), (b.CUT5, .24), (b.CUT6, .14), (b.CUT7, .2), (b.CUT8, .2),
                  (b.CUT9, .14), (b.CUT10, .14), (b.CUT12, .14), (b.CUT13, .16)):
        put(fx, t0 - .26, S.whoosh(.52), v); put(fx, t0, boom(1.4, 52), v * .5)
    flaps(fx)
    for k in range(46):                                                        # băng lách tách trên kính
        t0 = b.CUT7 + .2 + (b.CUT8 - b.CUT7 - .5) * (k / 46) ** .8 + rng.uniform(0, .05)
        put(fx, t0, S.tone(rng.uniform(2600, 5200), .05, .001, .04, (1, .4)), .016 + .014 * rng.random(), rng.uniform(-.6, .6))
    for k, m in enumerate((81, 76, 84, 79, 72, 86, 77)):                       # giọt lớn rơi lững lờ
        put(fx, b.CUT10 + .15 + k * .34, S.tone(hz(m), .5, .004, .45, (1, .12)), .035, (k % 3 - 1) * .5)
    put(fx, HUSH[1], riser(1.6, 60, 300), .08); put(fx, b.CUT11 + .9, boom(2.8, 40), .34)
    for k, m in enumerate((74, 78, 81)): put(fx, b.at("in 2028.") + k * .16, S.chime(m), .05, k * .3 - .3)
    put(fx, DUR - .7, S.whoosh(.7), .22)
    water = noise((300, 2400)) * np.interp(now, [0, b.CUT8, b.CUT8 + .4, b.CUT9, b.CUT9 + .3, b.CUT10 - .1, b.CUT10 + .2, DUR],
                                          [0, 0, .25, .3, 1, 1, 0, 0])[:, None]
    water *= (.55 + .45 * np.sin(2 * np.pi * 1.3 * now + np.sin(now * 3.1)))[:, None]

    bed = reverb(mus, 3.0, .35) * .92 + reverb(fx, 2.4, .28) + wind(now) + rotor(now) + water.astype(np.float32) * .045
    bed = filt(bed.astype(np.float32), "highpass", 28)
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    voice = filt(voice, "highpass", 70); voice = voice + filt(voice, "bandpass", (1800, 4500)) * .25
    w = int(SR * .14); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    talk = np.clip(np.interp(np.arange(N), np.arange(len(level)) * 24, level) / .05, 0, 1)
    mid = filt(bed, "bandpass", (350, 3800))                                  # nhạc nhường lời
    bed = (bed - mid * (.45 * talk)[:, None]) * (1 - .34 * talk)[:, None]
    hush = 1 - .96 * np.interp(now, [HUSH[0] - .2, HUSH[0], HUSH[1], HUSH[1] + .2], [0, 1, 1, 0])
    bed = bed * hush[:, None].astype(np.float32)
    mix = bed * .95 + voice[:, None] * 1.25
    f = int(SR * .012); mix[:f] *= np.linspace(.2, 1, f)[:, None]; mix[-f:] *= np.linspace(1, .2, f)[:, None]
    mix = np.tanh(mix * 1.05) * .95
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    i0, i1 = int((HUSH[0] + .03) * SR), int((HUSH[1] - .03) * SR)
    print(f"âm {DUR:.2f}s; lời {r(voice * 1.25):.1f} dB, nền {r(bed):.1f} dB; quãng im {HUSH[0]:.2f}-{HUSH[1]:.2f}: {r(mix[i0:i1]):.0f} dB")

if __name__ == "__main__": main()
