"""Bộ nhạc cụ tổng hợp (chép từ sound.py của Video 1 Cosmos): hợp âm, nền trầm, tiếng dồn, tiếng vang."""
import os, importlib.util
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import paths, shots as sh

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env = S.SR, S.put, S.env
DUR = sh.DUR
N = int(round(SR * DUR))
rng = np.random.default_rng(11)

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
