#!/usr/bin/env python3
"""Âm thanh điện ảnh tự tổng hợp: nền trầm có hoạ âm, dàn hợp âm dâng, tiếng dồn, im hẳn, rồi oà; giọng luôn ở trên.
  tts-server/.venv/bin/python sound.py  -> mix.wav 48 kHz stereo"""
import os
import numpy as np, soundfile as sf, importlib.util
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
import paths, director as dr

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env, noise = S.SR, S.put, S.env, S.noise
DUR = dr.DUR
N = int(round(SR * DUR))
rng = np.random.default_rng(11)
HUSH = (dr.CUT6 + .24, dr.CUT7 - .04)          # im hẳn trước khi bung

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x, axis=0).astype(np.float32)
def stereo(): return np.zeros((N, 2), dtype=np.float32)

def saw(f, d, parts=14, roll=1.25):
    """Răng cưa giới hạn dải, pha ngẫu nhiên."""
    t = np.arange(int(SR * d)) / SR; out = np.zeros(len(t))
    for k in range(1, parts + 1):
        if f * k > 7000: break
        out += np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6.28)) / k ** roll
    return out.astype(np.float32)

def choir(notes, d, att, rel, bright=1800):
    """Dàn hợp âm: mỗi nốt 5 giọng lệch nhẹ có rung, qua hai dải cộng hưởng nguyên âm 'a'."""
    n = int(SR * d); t = np.arange(n) / SR; out = np.zeros((n, 2), dtype=np.float32)
    for m in notes:
        for j in range(5):
            f = hz(m) * (1 + (j - 2) * .0042)
            vib = 1 + .0045 * np.sin(2 * np.pi * (4.6 + .3 * j) * t + j * 2.1)
            ph = 2 * np.pi * np.cumsum(f * vib) / SR; x = np.zeros(n)
            for k in range(1, 11):
                fk = f * k
                g = (.35 + np.exp(-((fk - 750) / 320) ** 2) * 1.5 + np.exp(-((fk - 1180) / 280) ** 2)) / k ** 1.05
                if fk < 5000: x += g * np.sin(ph * k + rng.uniform(0, 6.28))
            pan = (j - 2) * .32
            out[:, 0] += x * (1 - pan); out[:, 1] += x * (1 + pan)
    e = env(np.ones(n, np.float32), att, rel).astype(np.float32)
    out = filt(out, "lowpass", bright) * e[:, None]
    return out / (np.abs(out).max() + 1e-6)

def drone(d):
    """Trầm rung sâu: có hoạ âm quãng trung để loa điện thoại vẫn nghe thấy."""
    t = np.arange(int(SR * d)) / SR; out = np.zeros(len(t))
    for f, g in ((36.7, 1.0), (55.0, .55), (73.4, .5), (110.2, .34), (146.8, .26), (220.4, .15), (293.7, .09)):
        out += g * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (1 + .35 * np.sin(2 * np.pi * rng.uniform(.13, .6) * t))
    out += saw(73.4, d, 24, 1.1)[:len(t)] * .35 * (1 + np.sin(2 * np.pi * .21 * t))
    out = np.tanh(out * .9)
    return filt(out, "lowpass", 900)

def boom(d=3.2, f0=46):
    t = np.arange(int(SR * d)) / SR
    ph = 2 * np.pi * (f0 * t + 60 * (1 - np.exp(-t * 7)) / 7)
    body = np.tanh(2.6 * np.sin(ph)) * np.exp(-t * 1.5)                    # méo nhẹ -> hoạ âm nghe được trên loa nhỏ
    hit = filt(rng.standard_normal(len(t)), "bandpass", (120, 1400)) * np.exp(-t * 9) * .9
    tail = filt(rng.standard_normal(len(t)), "bandpass", (90, 420)) * np.exp(-t * 1.6) * .35
    return env((body + hit + tail).astype(np.float32), .004, min(.5, d * .6))

def riser(d, lo=110, hi=880):
    n = int(SR * d); t = np.arange(n) / SR; u = t / d
    f = lo * (hi / lo) ** (u ** 1.5); ph = 2 * np.pi * np.cumsum(f) / SR
    tones = sum(np.sin(ph * k * (1 + .003 * k)) / k for k in (1, 2, 3, 5))
    trem = .65 + .35 * np.sin(2 * np.pi * np.cumsum(4 + 14 * u ** 2) / SR)
    air = filt(rng.standard_normal(n), "bandpass", (900, 6000)) * u ** 2 * .9
    return ((tones * .5 * trem + air) * u ** 1.7).astype(np.float32)

def reverb(x, sec=2.8, wet=.30):
    n = int(SR * sec); t = np.arange(n) / SR
    ir = [filt(rng.standard_normal(n) * np.exp(-t * 2.4), "lowpass", 4200) for _ in range(2)]
    for h in ir: h[:int(.018 * SR)] = 0; h /= np.sqrt((h ** 2).sum())
    w = np.stack([fftconvolve(x[:, i], ir[i])[:N] for i in range(2)], 1)
    return (x + wet * w).astype(np.float32)

def main():
    C2, C3, C4, C5, C6, C7, C8 = dr.CUT2, dr.CUT3, dr.CUT4, dr.CUT5, dr.CUT6, dr.CUT7, dr.CUT8
    now = np.arange(N) / SR
    mus, fx = stereo(), stereo()
    # nền trầm: tới chỗ im, rồi trở lại
    dv = drone(DUR + .01)[:N]
    lvl = np.interp(now, [0, 1, C4, C5, C6 - .2, C7, C7 + 1, DUR], [.8, .62, .7, .75, 1.0, .9, .6, .75])
    mus += (dv * lvl * .16)[:, None].astype(np.float32)
    # hợp âm: rê thứ -> si giáng -> treo căng -> bung pha trưởng rộng
    for t0, t1, notes, g in ((0, C2, (50, 57, 62, 65), .15), (C2 - .2, C3, (46, 53, 58, 62, 65), .17),
                             (C3 - .2, C4, (43, 50, 55, 58, 62), .15), (C4 - .2, C5, (45, 52, 57, 64, 69), .13),
                             (C5 - .2, C5 + 4.2, (50, 57, 62, 65), .13), (C5 + 3.4, C6 + .3, (49, 56, 61, 64, 68), .20),
                             (C7, C7 + 3.8, (46, 53, 58, 62, 65, 70, 74), .40), (C7 + 3.2, C8 + .4, (41, 53, 57, 60, 65, 69, 72), .33),
                             (C8 - .2, DUR, (50, 57, 62, 65), .17)):
        big = t0 == C7
        put2 = choir(notes, t1 - t0 + .5, .03 if big else .7, .9, 4200 if big else 2200)
        i = int(t0 * SR); m = min(len(put2), N - i); mus[i:i + m] += put2[:m] * g
    # kèn/dây ngân đoạn cao trào
    for m, g in ((58, .09), (65, .07), (74, .05)):
        x = env(saw(hz(m), 5.5, 18, 1.0), .05, 3.0); put(mus, C7, filt(x, "lowpass", 2600), g)
    # giai điệu chuông trầm của đoạn bung
    for k, m in enumerate((74, 77, 81, 79, 77, 81, 86)):
        put(fx, C7 + .1 + k * .95, S.tone(hz(m), 1.9, .02, 1.7, (1, .35, .1)), .05, (k % 2) * .6 - .3)

    put(fx, 0.0, boom(2.6, 44), .42); put(fx, 0.0, S.whoosh(1.2), .12)
    for t0, v in ((C2, .30), (C3, .24), (C4, .26), (C5, .24)):
        put(fx, t0 - .5, riser(.55, 200, 700), v * .25); put(fx, t0 - .28, S.whoosh(.55), v); put(fx, t0, boom(1.6, 52), v * .7)
    # lướt sát đĩa: gió plasma cuộn
    d = C3 - C2; air = filt(rng.standard_normal(int(SR * d)), "bandpass", (260, 2400))
    tt = np.arange(len(air)) / SR
    air = env(air * (.55 + .45 * np.sin(2 * np.pi * 2.3 * tt + np.sin(tt * 5))) .astype(np.float32), .5, .5)
    put(fx, C2, air, .12, -.3)
    # tay với: tiếng bị hút ngược
    for k in range(3): put(fx, C3 + .5 + k * .9, S.whoosh(.9)[::-1].copy(), .10 + .03 * k, .4 - .4 * k)
    # đồng hồ trong đoạn NASA
    for k in range(int(C5 - C4)):
        t0 = dr.at("twelve point eight seconds.") + k * 1.0 - 1.0
        put(fx, t0, S.click(), .13); put(fx, t0 + .5, S.click(), .07)
    put(fx, C4 + .1, S.chime(81), .07); put(fx, C4 + .2, riser(C5 - C4 - .2, 90, 240), .06)
    # kéo dài: mỗi từ một cú giật cao dần, rồi dồn
    for k, b in enumerate(dr.BEATS[:3]):
        put(fx, b, boom(1.3, 55 + 8 * k), .26 + .05 * k)
        x = S.tone(hz(62 + 3 * k), .9, .02, .6, (1, .6, .3, .2)); put(fx, b, x, .09)
    put(fx, C6 - 4.6, riser(4.6 + .24, 90, 1250), .24)
    for k in range(26):
        u = k / 26; put(fx, C6 - 3.2 + 3.4 * (1 - (1 - u) ** 1.6), boom(.35, 70), .05 + .10 * u)
    for k in range(40):
        put(fx, dr.at("Scientists call it") + .4 + k * .055, S.chime(86 + int(rng.integers(0, 12))), .010, rng.uniform(-.8, .8))
    # oà lên
    put(fx, C7, boom(4.0, 38), .80); put(fx, C7, boom(3.0, 62), .32)
    crash = env(filt(rng.standard_normal(SR * 4), "bandpass", (1500, 9000)), .006, 3.6)
    put(fx, C7, crash, .12, .1)
    put(fx, dr.at("and freeze at the edge."), boom(2.0, 41), .24)
    put(fx, C8, riser(DUR - C8, 120, 700), .17); put(fx, DUR - .75, S.whoosh(.75), .30)

    mix_m = reverb(mus, 3.0, .35) * .92; mix_f = reverb(fx, 2.6, .28)
    bed = filt(mix_m + mix_f, "highpass", 28)
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
    voice = filt(voice, "highpass", 70); voice = voice + filt(voice, "bandpass", (1800, 4500)) * .25
    w = int(SR * .14); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    talk = np.clip(np.interp(np.arange(N), np.arange(len(level)) * 24, level) / .05, 0, 1)
    # nhạc nhường lời, nhất là dải 300 Hz - 4 kHz
    mid = filt(bed, "bandpass", (350, 3800))
    bed = (bed - mid * (.45 * talk)[:, None]) * (1 - .34 * talk)[:, None]
    hush = 1 - np.interp(now, [HUSH[0] - .07, HUSH[0], HUSH[1], HUSH[1] + .015], [0, 1, 1, 0])
    bed *= hush[:, None].astype(np.float32)
    mix = bed * .95 + voice[:, None] * 1.25
    f = int(SR * .012); mix[:f] *= np.linspace(.2, 1, f)[:, None]; mix[-f:] *= np.linspace(1, .2, f)[:, None]
    mix = np.tanh(mix * 1.05) * .95
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix.astype(np.float32), SR, subtype="PCM_24")
    r = lambda a, b: 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
    x = bed * .95; bl = r(0, C6); x = voice[:, None] * 1.25; vl = r(0, C6)
    print(f"âm thanh {DUR:.2f}s; lời {vl:.1f} dB, nền {bl:.1f} dB (trước cao trào); im {HUSH[0]:.2f}-{HUSH[1]:.2f}")

if __name__ == "__main__": main()
