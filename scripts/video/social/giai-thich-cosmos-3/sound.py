#!/usr/bin/env python3
"""Âm thanh: nền trầm và hợp âm theo từng cảnh, gió trầm khi rơi, bíp của tàu thưa dần, im hẳn 0,7 s, rồi bung.
Không có tiếng nước.  tts-server/.venv/bin/python sound.py  -> mix.wav 48 kHz stereo"""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from synth import *

HUSH = (sh.CUT6 + .02, sh.CUT7 - .02)

def wind(now):
    """Gió trầm, mạnh nhất ở đoạn gió 480 km/giờ, lịm dần khi xuống sâu."""
    air = filt(rng.standard_normal((N, 2)), "bandpass", (90, 700)); air /= np.abs(air).max()
    howl = filt(rng.standard_normal((N, 2)), "bandpass", (420, 1500)); howl /= np.abs(howl).max()
    lvl = np.interp(now, [0, sh.CUT2 - .9, sh.CUT2, sh.CUT3, sh.CUT4, sh.CUT4 + 1.2, sh.CUT5, sh.CUT5 + 3, sh.CUT6, DUR],
                    [0, .03, .5, .4, 1.0, .9, .35, .18, .10, 0])
    gust = .72 + .28 * np.sin(2 * np.pi * .47 * now + np.sin(now * 1.7))
    strong = np.interp(now, [0, sh.CUT4 - .3, sh.CUT4 + .4, sh.CUT5 - .2, sh.CUT5 + .5, DUR], [0, 0, 1, 1, 0, 0])
    return (air * (lvl * gust)[:, None] * .34 + howl * (strong * gust ** 2)[:, None] * .17).astype(np.float32)

def beep(f=1180, d=.16):
    t = np.arange(int(SR * d)) / SR
    return env((np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)).astype(np.float32), .006, .06)

def main():
    now = np.arange(N) / SR
    mus, fx = stereo(), stereo()
    dv = drone(DUR + .01)[:N]
    lvl = np.interp(now, [0, 1, sh.CUT2, sh.CUT5, sh.CUT6, sh.CUT7, sh.CUT7 + 1, DUR], [.8, .65, .6, .85, .9, .9, .6, .75])
    mus += (dv * lvl * .15)[:, None].astype(np.float32)
    C2, C3, C4, C5, C6, C7, C8, C9 = sh.CUT2, sh.CUT3, sh.CUT4, sh.CUT5, sh.CUT6, sh.CUT7, sh.CUT8, sh.CUT9
    for t0, t1, notes, g in ((0, C2, (50, 57, 62, 65, 69), .17), (C2 - .2, C3, (46, 53, 58, 62, 65), .14),
                             (C3 - .2, C4, (43, 50, 58, 62, 67), .15), (C4 - .2, C5, (45, 52, 57, 60, 64), .13),
                             (C5 - .2, C6, (38, 45, 50, 53), .15), (C7, C7 + 4.6, (46, 53, 58, 62, 65, 70, 74), .38),
                             (C7 + 4.0, C8 + .4, (41, 53, 57, 60, 65, 69, 72), .30), (C8 - .2, C9 + .3, (43, 55, 58, 62, 69), .18),
                             (C9 - .1, DUR, (50, 57, 62, 65, 69), .17)):
        big = t0 == C7
        x = choir(notes, t1 - t0 + .5, .03 if big else .6, .9, 4200 if big else 2200)
        i = int(t0 * SR); m = min(len(x), N - i); mus[i:i + m] += x[:m] * g
    for k, m in enumerate((74, 77, 81, 79, 77, 81, 86, 84)):                 # chuông của đoạn bung
        put(fx, C7 + .1 + k * .95, S.tone(hz(m), 1.9, .02, 1.7, (1, .35, .1)), .05, (k % 2) * .6 - .3)
    put(fx, 0.0, boom(2.6, 44), .40); put(fx, 0.0, S.whoosh(1.2), .12)
    put(fx, C2 - .9, riser(.9, 120, 620), .12)
    for t0, v in ((C2, .28), (C3, .20), (C4, .30), (C5, .18), (C8, .14)):
        put(fx, t0 - .28, S.whoosh(.55), v); put(fx, t0, boom(1.6, 50), v * .6)
    for k, t0 in enumerate(sh.FLASHES):                                                        # sấm theo hai lần chớp
        put(fx, t0 + .18, filt(boom(2.2, 34 + 4 * k), "lowpass", 420), .22, .4)
    put(fx, sh.CUT5B - .28, S.whoosh(.55), .14)
    put(fx, sh.CUT7B - .35, S.whoosh(.8), .18)
    h = sh.at("It's hydrogen.") + .22                                                          # bừng ở "hydrogen"
    put(fx, h - 1.0, riser(1.0, 160, 700), .10); put(fx, h, boom(2.6, 46), .45)
    for k, m in enumerate((74, 81, 86)): put(fx, h + .02 * k, S.tone(hz(m), 2.2, .01, 2.0, (1, .3, .1)), .06, k * .4 - .4)
    for i, b in enumerate(sh.BEEPS):                                          # tín hiệu tàu: thưa và nhỏ dần
        v = .15 * (1 - .65 * i / len(sh.BEEPS))
        put(fx, b, beep(), v, .1)
        put(fx, b + .19, beep(), v * .18, -.4)
    put(fx, C6 - .7, riser(.7, 200, 90), .05)
    put(fx, C7, boom(4.0, 38), .75); put(fx, C7, boom(3.0, 62), .30)
    put(fx, C7, env(filt(rng.standard_normal(SR * 4), "bandpass", (1500, 9000)).astype(np.float32), .006, 3.6), .08, .1)
    for k in range(34):                                                       # lấp lánh trong chất lỏng
        put(fx, C7 + .8 + k * .21 + float(rng.uniform(0, .1)), S.chime(86 + int(rng.integers(0, 12))), .009, rng.uniform(-.8, .8))
    put(fx, C8 + .1, S.chime(79), .05)
    put(fx, C9 - .1, S.whoosh(1.1), .16); put(fx, C9, riser(DUR - C9, 110, 520), .12); put(fx, DUR - .75, S.whoosh(.75), .28)

    bed = filt(reverb(mus, 3.0, .35) * .92 + reverb(fx, 2.6, .28) + wind(now), "highpass", 28)
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    voice = filt(voice, "highpass", 70); voice = voice + filt(voice, "bandpass", (1800, 4500)) * .25
    w = int(SR * .14); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    talk = np.clip(np.interp(np.arange(N), np.arange(len(level)) * 24, level) / .05, 0, 1)
    mid = filt(bed, "bandpass", (350, 3800))                                  # nhạc nhường lời
    bed = (bed - mid * (.45 * talk)[:, None]) * (1 - .34 * talk)[:, None]
    hush = 1 - np.interp(now, [HUSH[0] - .09, HUSH[0], HUSH[1], HUSH[1] + .015], [0, 1, 1, 0])
    bed = bed * hush[:, None].astype(np.float32)
    mix = bed * .95 + voice[:, None] * 1.25
    f = int(SR * .012); mix[:f] *= np.linspace(.2, 1, f)[:, None]; mix[-f:] *= np.linspace(1, .2, f)[:, None]
    mix = np.tanh(mix * 1.05) * .95
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    i0, i1 = int((HUSH[0] + .03) * SR), int((HUSH[1] - .03) * SR)
    print(f"âm {DUR:.2f}s; lời {r(voice * 1.25):.1f} dB, nền {r(bed):.1f} dB; quãng im {HUSH[0]:.2f}-{HUSH[1]:.2f}: {r(mix[i0:i1]):.0f} dB")

if __name__ == "__main__": main()
