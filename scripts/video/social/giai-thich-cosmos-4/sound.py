#!/usr/bin/env python3
"""Âm thanh: nền trầm và hợp âm theo cảnh, gió khi rơi, đồng hồ tích tắc, lặng trước điều bất ngờ, gió ngược lúc nối về đầu.
  tts-server/.venv/bin/python sound.py  -> mix.wav 48 kHz stereo"""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from synth import *

HUSH = (sh.END["nine thousand degrees."] + .02, sh.at("By one calculation,") - .04)

def wind(now):
    air = filt(rng.standard_normal((N, 2)), "bandpass", (90, 800)); air /= np.abs(air).max()
    howl = filt(rng.standard_normal((N, 2)), "bandpass", (400, 1500)); howl /= np.abs(howl).max()
    lvl = np.interp(now, [0, sh.CUT2, sh.CUT3 - .2, sh.CUT3 + .3, sh.CUT4 - .2, sh.CUT4 + .2, sh.CUT6, sh.CUT6 + 1.2, sh.CUT7,
                          sh.CUT8, sh.CUT9, sh.CUT12, sh.CUT12 + .4, DUR],
                    [.25, .55, .5, .05, .05, 1.0, .9, .35, .6, .25, 0, 0, .8, .25])
    gust = .72 + .28 * np.sin(2 * np.pi * .47 * now + np.sin(now * 1.7))
    strong = np.interp(now, [0, sh.CUT4 - .1, sh.CUT4 + .3, sh.CUT5 + 1, sh.CUT6 + 1, DUR], [0, 0, 1, .7, 0, 0])
    return (air * (lvl * gust)[:, None] * .32 + howl * (strong * gust ** 2)[:, None] * .15).astype(np.float32)

def main():
    now = np.arange(N) / SR
    mus, fx = stereo(), stereo()
    dv = drone(DUR + .01)[:N]
    lvl = np.interp(now, [0, 1, sh.CUT3, sh.CUT5, sh.CUT7, sh.CUT8, sh.CUT9, sh.CUT11, DUR], [.8, .65, .5, .75, 1.0, 1.0, .5, .7, .8])
    mus += (dv * lvl * .15)[:, None].astype(np.float32)
    C = [sh.__dict__["CUT%d" % i] for i in range(2, 13)]
    C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, C12 = C
    for t0, t1, notes, g in ((0, C3, (50, 57, 62, 65, 69), .17), (C3 - .2, C4, (48, 55, 60, 64, 67), .14),
                             (C4 - .2, C6, (43, 50, 55, 58, 62), .15), (C6 - .2, C7, (45, 52, 57, 60, 64), .15),
                             (C7 - .2, C8, (38, 45, 50, 53, 56), .18), (C8 - .2, HUSH[0], (41, 53, 57, 60, 65, 69), .28),
                             (C9, C11, (46, 53, 58, 62, 65, 69), .22), (C11 - .2, C12 + .2, (43, 55, 58, 62, 69, 74), .30),
                             (C12 - .1, DUR, (50, 57, 62, 65, 69), .17)):
        x = choir(notes, t1 - t0 + .5, .5 if t0 else .05, .9, 2400)
        i = int(t0 * SR); m = min(len(x), N - i); mus[i:i + m] += x[:m] * g
    put(fx, 0.0, boom(2.6, 44), .40); put(fx, 0.0, S.whoosh(1.2), .14)
    for t0, v in ((C2, .2), (C3, .2), (C4, .32), (C5, .2), (C6, .2), (C7, .28), (C8, .34), (C11, .18)):
        put(fx, t0 - .28, S.whoosh(.55), v); put(fx, t0, boom(1.6, 50), v * .6)
    put(fx, C10 - .2, S.whoosh(.4), .08)
    for k in range(16):                                                        # đồng hồ chạy nhanh tới 38:00
        t0 = sh.BEAD0 + (sh.BEAD1 - sh.BEAD0) * k / 16
        put(fx, t0, S.tone(2100, .05, .002, .04, (1, .3)), .05, (k % 2) * .5 - .25)
    put(fx, sh.BEAD1, S.chime(81), .10)
    put(fx, C7 - .2, riser(C8 - C7 + .2, 70, 420), .13)
    put(fx, C8, boom(3.0, 36), .5)
    for k in range(20):                                                        # ngày đêm vụt qua
        put(fx, C10 + .1 + k * .095, S.whoosh(.16), .035 * (1 - k / 24), (k % 2) * 1.2 - .6)
    for k, m in enumerate((74, 81, 79, 86)): put(fx, C11 + .3 + k * .9, S.tone(hz(m), 2.0, .02, 1.8, (1, .3, .1)), .05, k * .3 - .45)
    put(fx, C12 - .45, riser(.45, 120, 500), .12); put(fx, C12, S.whoosh(1.4), .24)
    put(fx, DUR - .75, S.whoosh(.75), .28)

    bed = filt(reverb(mus, 3.0, .35) * .92 + reverb(fx, 2.6, .28) + wind(now), "highpass", 28)
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    voice = filt(voice, "highpass", 70); voice = voice + filt(voice, "bandpass", (1800, 4500)) * .25
    w = int(SR * .14); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    talk = np.clip(np.interp(np.arange(N), np.arange(len(level)) * 24, level) / .05, 0, 1)
    mid = filt(bed, "bandpass", (350, 3800))                                  # nhạc nhường lời
    bed = (bed - mid * (.45 * talk)[:, None]) * (1 - .34 * talk)[:, None]
    hush = 1 - np.interp(now, [HUSH[0] - .25, HUSH[0], HUSH[1], HUSH[1] + .2], [0, 1, 1, 0])
    bed = bed * hush[:, None].astype(np.float32)
    mix = bed * .95 + voice[:, None] * 1.25
    f = int(SR * .012); mix[:f] *= np.linspace(.2, 1, f)[:, None]; mix[-f:] *= np.linspace(1, .2, f)[:, None]
    mix = np.tanh(mix * 1.05) * .95
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    i0, i1 = int((HUSH[0] + .03) * SR), int((HUSH[1] - .03) * SR)
    print(f"âm {DUR:.2f}s; lời {r(voice * 1.25):.1f} dB, nền {r(bed):.1f} dB; quãng im {HUSH[0]:.2f}-{HUSH[1]:.2f}: {r(mix[i0:i1]):.0f} dB")

if __name__ == "__main__": main()
