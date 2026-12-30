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
    cuts = {sh[0]: sh[2] for sh in tl.SHOTS}
    for k in range(3): put(fx, .15 + .33 * k, S.chime(84 + 3 * k), .030)          # ánh ngọc trai
    put(fx, C[4], S.chime(74), .055)
    for name, gain in (("glide", .22), ("lineA", .18), ("everA", .24), ("mangA", .22), ("cityA", .24), ("back", .22)):
        put(fx, cuts[name] - .42, S.whoosh(.85), gain)                            # lao sang cảnh mới
    for name in ("eyeB", "lineB", "everB", "cityB"): put(fx, cuts[name] - .2, S.whoosh(.45), .08)
    for k in range(20): put(fx, C[6] + .14 * k, S.click(), .05 * (1 - k / 28))    # hàng vi khuẩn nối đuôi
    put(fx, C[12], S.chime(55), .07)
    for k in range(6): put(fx, C[13] + .5 + 1.05 * k, S.chime(90 - (k % 3) * 4), .016)   # bọt nước
    put(fx, C[19], S.chime(70), .045)
    for k in range(10): put(fx, C[22] + .2 * k, S.chime(76 + (k * 5) % 14), .022)        # thành phố đèn
    put(fx, C[24], S.chime(72), .055)
    put(fx, C[28], S.chime(84), .040)
    mus = S.music(D)[:n]
    mus = np.pad(mus, ((0, n - len(mus)), (0, 0)))
    mus *= .085 / max(1e-6, float(np.sqrt((mus ** 2).mean())) * 2.4)
    w = int(SR * .12); level = np.sqrt(np.convolve(voice[::24] ** 2, np.ones(w // 24) / (w // 24), "same"))
    duck = 1 - .5 * np.clip(np.interp(np.arange(n), np.arange(len(level)) * 24, level) / .06, 0, 1)
    hush = 1 - np.interp(np.arange(n) / SR, [C[20] - .75, C[20] - .55, C[20] - .1, C[20]], [0, .85, .85, 0])  # im trước điều bất ngờ
    mix = fx * .8 * hush[:, None] + mus * (duck * hush)[:, None] + voice[:, None]
    f = int(SR * .02); mix[-f:] *= np.linspace(1, .1, f)[:, None]; mix[:f] *= np.linspace(.3, 1, f)[:, None]
    mix *= min(1.0, .97 / np.abs(mix).max())
    sf.write(os.path.join(paths.WORK, "mix.wav"), mix, SR, subtype="PCM_24")
    print("âm thanh", round(D, 2), "s")

if __name__ == "__main__": main()
