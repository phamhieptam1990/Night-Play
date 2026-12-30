#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền tự sinh (pad hợp âm, chuông thưa) + tiếng động tự tạo (thở, vút, khớp ống).
  tts-server/.venv/bin/python sound.py <thư mục b2>   -> intro-mix.wav, body-mix.wav (48 kHz stereo)"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt

SR = 48000
rng = np.random.default_rng(7)

def noise(d, lo, hi):
    n = int(SR * d)
    return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), rng.standard_normal(n)).astype(np.float32)

def put(buf, t, x, vol, pan=0.0):
    i = int(t * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, len(buf) - i)]
    buf[i:i + len(x), 0] += x * vol * (1 - pan); buf[i:i + len(x), 1] += x * vol * (1 + pan)

def env(x, att, rel):
    n = len(x); e = np.ones(n); a, r = int(att * SR), int(rel * SR)
    e[:a] = np.linspace(0, 1, a) ** 2; e[n - r:] *= np.linspace(1, 0, r) ** 1.5
    return x * e

def tone(f, d, att, rel, harm=(1, .35, .12)):
    t = np.arange(int(SR * d)) / SR
    return env(sum(h * np.sin(2 * np.pi * f * (k + 1) * 1.0008 ** k * t) for k, h in enumerate(harm)), att, rel)

def music(total):
    out = np.zeros((int(SR * total), 2), dtype=np.float32); mid = lambda m: 440 * 2 ** ((m - 69) / 12)
    chords = [[45, 52, 60, 64, 71], [41, 53, 57, 64, 67], [48, 55, 59, 64, 67], [43, 50, 59, 62, 69]]
    for c, t in enumerate(np.arange(0, total, 6.0)):
        for k, m in enumerate(chords[c % 4]):
            for j, det in enumerate((.997, 1.003)):
                put(out, t - .6, tone(mid(m) * det, 7.4, 1.6, 2.4), .11 if k == 0 else .045, .35 if j else -.35)
    for t in np.arange(1.2, total - 2, 1.35):
        put(out, t + rng.uniform(-.1, .1), tone(mid(rng.choice([76, 79, 81, 84, 88])), 1.8, .004, 1.6, (1, .15)), .022,
            rng.uniform(-.6, .6))
    for d, g in ((.097, .34), (.173, .26), (.263, .18)):
        n = int(d * SR); out[n:] += out[:-n][:, ::-1] * g
    return out

whoosh = lambda d=.55: env(noise(d, 300, 3200), d * .75, d * .25)
def breath(d, out=False): return env(noise(d, 250, 1400 if out else 2100), d * .45, d * .5)
def click():
    t = np.arange(int(SR * .09)) / SR
    return (np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) + np.sin(2 * np.pi * 620 * t) * np.exp(-t * 55)
            + noise(.09, 2000, 8000) * np.exp(-t * 160)).astype(np.float32)
def thump(f=58):
    t = np.arange(int(SR * 1.2)) / SR
    return (np.sin(2 * np.pi * (f * t + 26 * (1 - np.exp(-t * 9)) / 9)) * np.exp(-t * 3.4)).astype(np.float32)
def chime(m=88):
    f = 440 * 2 ** ((m - 69) / 12)
    return tone(f, 1.1, .003, 1.0, (1, .0, .3)) + .6 * tone(f * 1.5, 1.1, .02, 1.0, (1,))

def main():
    W = sys.argv[1]; T = json.load(open(os.path.join(W, "timing.json")))
    di, db = T["intro"]["dur"], T["body"]["dur"]; total = di + db
    fx = np.zeros((int(SR * total), 2), dtype=np.float32)
    voice = np.concatenate([sf.read(os.path.join(W, f"voice-{n}.wav"), dtype="float32")[0] for n in ("intro", "body")])
    voice = resample_poly(voice, 2, 1).astype(np.float32)
    mk = lambda clip, seg: [c["start"] + (di if clip == "body" else 0) for c in T[clip]["chunks"] if c["seg"] == seg]
    i = mk("intro", 1); b = {s: mk("body", s) for s in range(2, 8)}
    put(fx, 0, whoosh(1.0), .30); put(fx, .85, thump(), .55); put(fx, .35, breath(1.3), .16)
    put(fx, i[1] - .05, thump(46), .34); put(fx, i[2] + .15, chime(81), .08); put(fx, i[4], chime(88), .12)
    put(fx, di - .3, whoosh(.5), .2)
    for k in range(2): put(fx, b[2][0] + k * 2.1, breath(1.2), .15); put(fx, b[2][0] + k * 2.1 + 1.15, breath(.9, True), .10)
    put(fx, b[3][0] - .25, whoosh(.4), .14); put(fx, b[3][1], thump(), .50)
    put(fx, b[4][0] + .7, chime(84), .09); put(fx, b[4][2], whoosh(.8), .16)
    put(fx, b[5][0] + .15, whoosh(1.2), .12); put(fx, b[5][1] - .60, click(), .34)
    put(fx, b[5][1] - .02, whoosh(1.1), .36); put(fx, b[5][1] + .9, chime(88), .10); put(fx, b[5][1] + .9, thump(52), .30)
    for k in range(2): put(fx, b[6][0] + k * 1.9, breath(.9), .12); put(fx, b[6][0] + k * 1.9 + .95, breath(.8, True), .10)
    put(fx, b[6][4] + 1.05, click(), .34); put(fx, b[6][5] - .3, breath(1.2, True), .18); put(fx, b[6][5] + .2, chime(83), .07)
    put(fx, b[7][0] + .7, whoosh(1.0), .15); put(fx, b[7][1] + .1, breath(1.4), .20); put(fx, b[7][1] + 1.1, chime(88), .08)
    mus = music(total)
    mus *= .10 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    # nhạc lùi xuống khi có giọng
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .45 * np.clip(np.interp(np.arange(len(voice)), np.arange(len(level)) * 24, level) / .06, 0, 1)
    n = len(fx); duck = np.pad(duck, (0, max(0, n - len(duck))), constant_values=1)[:n]
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    mix = fx * .8 + mus[:n] * duck[:, None] + voice[:, None]
    mix[-int(SR * .12):] *= np.linspace(1, .2, int(SR * .12))[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    cut = int(round(di * 30)) * SR // 30
    sf.write(os.path.join(W, "intro-mix.wav"), mix[:cut], SR, subtype="PCM_24")
    sf.write(os.path.join(W, "body-mix.wav"), mix[cut:], SR, subtype="PCM_24")
    print("âm thanh", round(total, 2), "s")

if __name__ == "__main__": main()
