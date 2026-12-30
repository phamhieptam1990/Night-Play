#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền + nhịp dồn đoạn rượt đuổi + lướt/vồ/nuốt tự tổng hợp -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, motion as mo, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env, noise = S.SR, S.put, S.env, S.noise

def snap():
    """Vồ: vút ngắn + cú đập trầm."""
    a = env(noise(.22, 500, 5200), .15, .06); b = S.thump(70)[:int(SR * .35)]
    out = np.zeros(len(b), dtype=np.float32); out[:len(a)] += a * .7; out += env(b, .002, .1)
    return out

def gulp():
    """Nuốt: tiếng bong bóng trầm tụt xuống rồi nảy lên."""
    d = .42; t = np.arange(int(SR * d)) / SR
    f = 260 - 420 * t + 900 * np.clip(t - .22, 0, None)
    return env(np.sin(2 * np.pi * np.cumsum(np.maximum(f, 70)) / SR), .02, .16).astype(np.float32)

def drive(dur):
    """Trống tim + nốt trầm dồn dần."""
    n = int(SR * dur); out = np.zeros((n, 2), dtype=np.float32); t, step, i = 0.0, .42, 0
    while t < dur - .1:
        u = t / dur
        k = S.thump(52)[:int(SR * .3)]; put(out, t, env(k, .002, .12), .35 + .4 * u)
        note = 40 + (0, 0, 3, 5)[(i // 4) % 4] + 12 * (i % 2)
        put(out, t + step / 2, S.tone(440 * 2 ** ((note - 69) / 12), .16, .004, .12, (1, .5, .3, .15)), .10 + .12 * u)
        if u > .55: put(out, t + step / 2, env(noise(.05, 5000, 11000), .002, .04), .05 + .05 * u)
        step = .42 - .17 * u; t += step; i += 1
    return out

def main():
    D = mo.DUR; C = mo.CLOSE
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32); now = np.arange(n) / SR
    put(fx, 0, S.whoosh(.8), .42)
    for k in range(5): put(fx, .15 + k * .36, env(noise(.16, 600, 2600), .05, .1), .09, (k % 2) - .5)  # roi quẫy
    put(fx, 2.0, S.breath(1.0, True), .26, -.5); put(fx, 3.15, gulp()[::-1].copy(), .16, -.4); put(fx, 3.35, S.whoosh(.6), .2)
    for t0, v in ((3.9, .12), (5.2, .15), (6.4, .18), (7.3, .22)): put(fx, t0, S.breath(.6), v)   # trườn
    for k in range(9): put(fx, 6.1 + k * .2, S.chime(76 + k), .022 + .002 * k, (k % 3 - 1) * .5)
    put(fx, mo.MISS[0] - .2, snap(), .62, .25); put(fx, 9.05, S.whoosh(.45), .38, -.5)
    put(fx, 9.6, S.breath(.55, True), .36); put(fx, 10.02, gulp()[::-1].copy(), .2)
    put(fx, mo.MISS[1] - .13, snap(), .68, -.2); put(fx, 10.9, S.whoosh(.45), .42, .6)
    put(fx, mo.HIT, S.thump(62), .75); put(fx, mo.HIT, S.click(), .22); put(fx, 11.6, S.breath(.5), .24)
    put(fx, 4.45, S.whoosh(.6), .24, -.4); put(fx, 5.5, S.whoosh(.55), .26, .4); put(fx, 6.35, S.whoosh(.6), .3, -.4)
    put(fx, C - .06, gulp(), .75); put(fx, C - .02, S.thump(40), .4)
    put(fx, C + .65, S.chime(84), .06)
    for k in range(10): put(fx, C + .75 + k * .09, env(noise(.05, 2500, 7000), .002, .04), .05, (k % 3 - 1) * .4)
    put(fx, 13.9, S.whoosh(1.4), .15)
    for k in range(14): put(fx, 14.4 + k * .2, S.chime((72, 76, 79, 84, 88)[k % 5] + (12 if k > 9 else 0)), .026, (k % 5 - 2) * .3)
    put(fx, mo.LOOP - .1, S.whoosh(1.0), .25); put(fx, D - .55, S.whoosh(.55), .36)

    mus = S.music(D)[:n]; mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    dv = drive(C - .05 - 4.0); d = np.zeros((n, 2), dtype=np.float32); put_at = int(4.0 * SR)
    d[put_at:put_at + len(dv)] = dv[:n - put_at]
    d *= np.interp(now, [4.0, 4.6, 7.6, 8.1, 11.4, 11.6, C], [0, .45, .5, 1, 1, .7, .7])[:, None].astype(np.float32)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    # im bặt nửa giây lúc hai chân giả khép kín (giữ tiếng nuốt)
    hush = (1 - np.interp(now, [C + .02, C + .06, C + .44, C + .52], [0, 1, 1, 0])).astype(np.float32)
    mix = fx * .8 + (mus * (duck * hush)[:, None] + d * .42 * hush[:, None]) + voice[:, None]
    tail = (now > C + .3) & (now < C + .46); mix[tail] *= .15
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
