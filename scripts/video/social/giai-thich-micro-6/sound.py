#!/usr/bin/env python3
"""Âm thanh: giọng + nhạc nền nhỏ + tiếng động tự tổng hợp (dùng lại hàm của Video 1) -> mix.wav 48 kHz stereo."""
import os
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1sound", os.path.join(paths.SHARED, "sound.py"))
S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR, put, env = S.SR, S.put, S.env

def main():
    D, C = tl.DUR, tl.C
    voice, _ = sf.read(os.path.join(paths.WORK, "voice.wav"), dtype="float32")
    voice = resample_poly(voice, 2, 1).astype(np.float32); n = int(SR * D)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    fx = np.zeros((n, 2), dtype=np.float32)
    def stab(t, f, vol, pan=0.0):                       # cú đâm: tiếng vút ngắn + va + tách
        put(fx, t - .16, S.whoosh(.2), vol * .55, pan); put(fx, t, S.thump(f), vol, pan); put(fx, t, S.click(), vol * .5, pan)
    cuts = {sh[0]: sh[2] for sh in tl.SHOTS}
    for t in (0.0, C[1] + .12, C[2] + .19): stab(t, 70, .34)
    stab(D - .12, 70, .28)
    for name, gain in (("poison", .14), ("waits", .18), ("touch", .16), ("fire", .20), ("die", .16), ("stab", .22),
                       ("counter", .16), ("cure", .14), ("city", .24), ("body", .20), ("back", .24)):
        put(fx, cuts[name] - .34, S.whoosh(.68), gain)                            # lao sang cảnh mới
    for k in range(3): put(fx, C[3] + .25 + .3 * k, S.chime(92 - 2 * k), .018)    # độc nhỏ giọt
    for k in range(11): put(fx, C[6] + .02 + .085 * k * (1 - k * .022), S.click(), .035 + .004 * k, .2 * (-1) ** k)   # nén lò xo
    stab(tl.FIRE + .08, 60, .46)
    put(fx, C[9] - .1, S.env(S.noise(2.4, 90, 420), .5, 1.4), .16)                # quay chậm
    stab(C[9] + .15, 84, .16, -.3); stab(C[10] + .55, 52, .30, .3)
    for k in range(9): put(fx, C[12] + .1 * k, S.chime(62 - k), .022, .3 * (-1) ** k)    # độc tràn vào
    for k in range(7): put(fx, C[14] + .15 + .11 * k, S.chime(88 - 4 * k), .020)          # tan thành hạt
    stab(tl.STAB + .08, 62, .40)
    for i, (at, f, m, pan) in enumerate(zip(tl.SHOTS_BACK, (78, 64, 92), (81, 85, 90), (-.45, .45, -.2))):
        stab(at + .1, f, .34 + .03 * i, pan); put(fx, at + .1, S.chime(m), .045, pan)
    stab(tl.NICK + .12, 90, .14)
    put(fx, C[21], S.chime(79), .050)
    for i in range(7):                                                            # ngàm khép, hạt tắt
        t = C[22] + .02 + .17 * i + .60
        put(fx, t, S.click(), .09 if i == 0 else .05); put(fx, t + .03, S.chime(76 + (i * 3) % 12), .045 if i == 0 else .022)
    for k in range(12): put(fx, C[24] + .25 * k, S.chime(74 + (k * 5) % 15), .018, .5 * (-1) ** k)   # phố đèn
    put(fx, C[26], S.chime(72), .045)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(np.arange(n) / SR, [C[20] - .62, C[20] - .48, C[20] - .08, C[20]], [0, .85, .85, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
