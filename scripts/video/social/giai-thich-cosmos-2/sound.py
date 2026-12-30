#!/usr/bin/env python3
"""Âm thanh: nhạc nền tự tổng hợp + tiếng thở trong mũ tắt dần. KHÔNG tiếng nổ, KHÔNG tiếng xì ngoài không gian.
  tts-server/.venv/bin/python sound.py  -> cosmos-2/mix.wav 48 kHz stereo"""
import os
import numpy as np, soundfile as sf, importlib.util
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
import paths, director as dr

def mod(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

S = mod("v1sound", os.path.join(paths.SHARED, "sound.py"))
SR, put, env = S.SR, S.put, S.env
DUR = dr.DUR
N = int(round(SR * DUR))
rng = np.random.default_rng(7)
HUSH = (dr.HUSH + .02, dr.CUT7 - .02)

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0).astype(np.float32)

def choir(notes, d, att, rel, bright=1800):
    n = int(SR * d); t = np.arange(n) / SR; out = np.zeros((n, 2), dtype=np.float32)
    for m in notes:
        for j in range(5):
            f = hz(m) * (1 + (j - 2) * .0042)
            ph = 2 * np.pi * np.cumsum(f * (1 + .0045 * np.sin(2 * np.pi * (4.6 + .3 * j) * t + j * 2.1))) / SR
            x = np.zeros(n)
            for k in range(1, 9):
                fk = f * k
                g = (.35 + np.exp(-((fk - 750) / 320) ** 2) * 1.5 + np.exp(-((fk - 1180) / 280) ** 2)) / k ** 1.05
                if fk < 5000: x += g * np.sin(ph * k + rng.uniform(0, 6.28))
            pan = (j - 2) * .32
            out[:, 0] += x * (1 - pan); out[:, 1] += x * (1 + pan)
    out = filt(out, "lowpass", bright) * env(np.ones(n, np.float32), att, rel).astype(np.float32)[:, None]
    return out / (np.abs(out).max() + 1e-6)

def drone(d):
    t = np.arange(int(SR * d)) / SR; out = np.zeros(len(t))
    for f, g in ((36.7, 1.0), (55.0, .55), (73.4, .5), (110.2, .34), (146.8, .26), (220.4, .15), (293.7, .09)):
        out += g * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (1 + .35 * np.sin(2 * np.pi * rng.uniform(.13, .6) * t))
    return filt(np.tanh(out * .9), "lowpass", 900)

def breath(d, inward):
    """Một nhịp thở trong mũ: nhiễu trầm qua hai dải cộng hưởng, vang rất ngắn."""
    n = int(SR * d); t = np.arange(n) / n
    x = rng.standard_normal(n).astype(np.float32)
    y = filt(x, "bandpass", (380, 900) if inward else (240, 620)) + .35 * filt(x, "bandpass", (1100, 1900))
    shape = np.sin(np.pi * t ** (.8 if inward else .55)) ** 1.6
    y = (y * shape).astype(np.float32)
    k = int(SR * .011); y[k:] += .35 * y[:-k].copy()
    return y / (np.abs(y).max() + 1e-6)

def thump(f=52, d=.5):
    t = np.arange(int(SR * d)) / SR
    return env((np.tanh(2.0 * np.sin(2 * np.pi * f * t)) * np.exp(-t * 11)).astype(np.float32), .008, .1)

def swell(d, notes):
    """Dâng êm trước chỗ chuyển cảnh (nốt nhạc, không tiếng gió)."""
    n = int(SR * d); t = np.arange(n) / SR; u = t / d
    x = sum(np.sin(2 * np.pi * hz(m) * t) for m in notes) / len(notes)
    return env((x * u ** 2.2).astype(np.float32), .02, .04)

def reverb(x, sec=2.8, wet=.30):
    n = int(SR * sec); t = np.arange(n) / SR
    ir = [filt(rng.standard_normal(n) * np.exp(-t * 2.4), "lowpass", 4200) for _ in range(2)]
    for h in ir: h[:int(.018 * SR)] = 0; h /= np.sqrt((h ** 2).sum())
    return (x + wet * np.stack([fftconvolve(x[:, i], ir[i])[:N] for i in range(2)], 1)).astype(np.float32)

def main():
    C2, C3, C4, C5, C6, C7, C8, C9 = dr.CUT2, dr.CUT3, dr.CUT4, dr.CUT5, dr.CUT6, dr.CUT7, dr.CUT8, dr.CUT9
    now = np.arange(N) / SR
    mus = np.zeros((N, 2), np.float32); fx = np.zeros((N, 2), np.float32); air = np.zeros((N, 2), np.float32)
    lvl = np.interp(now, [0, C3, C5, dr.HUSH, C7, C8, DUR], [.85, .65, .8, 1.0, .55, .6, .85])
    mus += (drone(DUR + .01)[:N] * lvl * .15)[:, None].astype(np.float32)
    chords = ((0, C3, (50, 57, 62, 65), .17), (C3 - .2, C4, (46, 53, 58, 62, 65), .16), (C4 - .2, C5, (43, 50, 55, 58, 62), .16),
              (C5 - .2, C6, (45, 52, 57, 60, 64), .17), (C6 - .2, dr.HUSH + .1, (49, 56, 61, 64, 68), .20),
              (C7, C8, (50, 57, 64, 65), .10), (C8 - .2, C9, (41, 53, 57, 60, 65, 69), .30), (C9 - .2, DUR, (50, 57, 62, 65), .17))
    for t0, t1, notes, g in chords:
        big = t0 > C8 - .5 and t0 < C9 - .5
        c = choir(notes, t1 - t0 + .5, .7, .9, 3200 if big else 2000)
        i = int(t0 * SR); m = min(len(c), N - i); mus[i:i + m] += c[:m] * g
    # tiếng thở: gấp và rõ lúc đầu, yếu dần tới khi mất tỉnh; trở lại khi có không khí
    t, k = .15, 0
    while t < 10.2:
        g = float(np.interp(t, [0, 4, 7, 10.2], [.19, .15, .07, .0]))
        put(air, t, breath(.62, True), g); put(air, t + .72, breath(.82, False), g * .9)
        t += 1.75 + .06 * k; k += 1
    put(air, C8 + 2.6, breath(1.0, True), .09); put(air, C8 + 3.8, breath(1.2, False), .08)
    put(air, DUR - .75, breath(.7, True), .11)
    # nhịp tim: chậm dần
    for t0, g in [(x, .16) for x in np.arange(C2 + .1, C3, .8)] + [(x, .13) for x in np.arange(C5, C6, .95)] + \
                 [(x, .2) for x in np.arange(C6, dr.HUSH - .3, .72)]:
        put(fx, t0, thump(), g); put(fx, t0 + .19, thump(46, .4), g * .65)
    for c, notes in ((C2, (62, 69)), (C3, (58, 65)), (C4, (55, 62)), (C5, (57, 64)), (C6, (61, 68)), (C8, (53, 60, 65)), (C9, (62, 69))):
        put(fx, c - .55, swell(.55, notes), .07); put(fx, c, thump(44, .9), .22)
        put(fx, c + .02, S.tone(hz(notes[0] + 12), 1.4, .01, 1.2, (1, .3, .1)), .035)
    for i in range(3):                                            # đếm 10, 9, 8
        put(fx, C2 + .1 + .8 * i, S.tone(hz(86), .18, .004, .15, (1, .2)), .045)
    for i in range(34):                                           # bọt sôi trên lưỡi: tiếng lóc bóc rất nhỏ
        t0 = C7 + .5 + (C8 - C7 - .8) * (i / 34) ** .8 + rng.uniform(-.05, .05)
        d = .05; tt = np.arange(int(SR * d)) / SR; f = rng.uniform(380, 900)
        x = (np.sin(2 * np.pi * (f * tt + 4000 * tt ** 2)) * np.exp(-tt * 70)).astype(np.float32)
        put(fx, t0, x, .035 + .04 * i / 34, rng.uniform(-.6, .6))
    for i, m in enumerate((69, 72, 77, 81)):                      # ông sống
        put(fx, dr.at("and he lived.") + .1 + i * .16, S.tone(hz(m), 1.6, .02, 1.4, (1, .3, .1)), .05, (i % 2) * .5 - .25)

    bed = filt(reverb(mus, 3.0, .35) * .92 + reverb(fx, 2.2, .25) + reverb(air, .6, .12), "highpass", 28)
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    voice = filt(voice, "highpass", 70); voice = voice + filt(voice, "bandpass", (1800, 4500)) * .25
    w = int(SR * .14); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    talk = np.clip(np.interp(np.arange(N), np.arange(len(level)) * 24, level) / .05, 0, 1)
    bed = (bed - filt(bed, "bandpass", (350, 3800)) * (.45 * talk)[:, None]) * (1 - .30 * talk)[:, None]
    hush = 1 - np.interp(now, [HUSH[0] - .09, HUSH[0], HUSH[1], HUSH[1] + .03], [0, 1, 1, 0])     # im hẳn, tắt cả nhạc
    bed *= hush[:, None].astype(np.float32)
    mix = bed * .95 + voice[:, None] * 1.25
    f = int(SR * .012); mix[:f] *= np.linspace(.2, 1, f)[:, None]; mix[-f:] *= np.linspace(1, .2, f)[:, None]
    sf.write(os.path.join(paths.WORK, "mix.wav"), (np.tanh(mix * 1.05) * .95).astype(np.float32), SR, subtype="PCM_24")
    r = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    print(f"âm thanh {DUR:.2f}s; lời {r(voice * 1.25):.1f} dB, nền {r(bed * .95):.1f} dB; im {HUSH[0]:.2f}-{HUSH[1]:.2f}")

if __name__ == "__main__": main()
