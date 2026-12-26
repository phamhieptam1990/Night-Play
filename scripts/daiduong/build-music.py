#!/usr/bin/env python3
"""Nhạc nền Đại Dương: đo độ to (BS.1770, có cổng), đưa 5 bài về cùng mức, nén mp3 80 kbps, ghi data/nhac.json.
  tts-server/.venv/bin/python scripts/daiduong/build-music.py <thư mục mp3 gốc>
Ra: landing/dai-duong/audio/nhac/<id>.mp3 + landing/dai-duong/data/nhac.json (gain = hệ số còn lại khi phát, end = hết phần nghe được)."""
import json, os, sys
import numpy as np, soundfile as sf, lameenc
from scipy.signal import lfilter

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "landing", "dai-duong"))
TARGET, FILE_LUFS, PEAK = -23.0, -19.0, 0.89  # mức phát, mức ghi vào tệp, đỉnh tối đa
TRACKS = [("overheat", "Overheat", "USUAN1100477"), ("carefree", "Carefree", "USUAN1400037"),
          ("enchanted-journey", "Enchanted Journey", "USUAN1100799"), ("reawakening", "Reawakening", "USUAN1400017"),
          ("melodie-victoria", "Melodie Victoria", "USUAN1100819")]

def biquad(kind, fs, f0, q, db=0.0):
    w = 2 * np.pi * f0 / fs; a = np.sin(w) / (2 * q); c = np.cos(w)
    if kind == "shelf":
        A = 10 ** (db / 40); s = 2 * np.sqrt(A) * a
        b = [A * ((A + 1) + (A - 1) * c + s), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - s)]
        d = [(A + 1) - (A - 1) * c + s, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - s]
    else:
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; d = [1 + a, -2 * c, 1 - a]
    return np.array(b) / d[0], np.array(d) / d[0]

def lufs(x, fs):
    for b, a in (biquad("shelf", fs, 1681.97, 0.7072, 4.0), biquad("hp", fs, 38.13, 0.5003)): x = lfilter(b, a, x, axis=0)
    w, hop = int(fs * 0.4), int(fs * 0.1)
    z = np.array([np.mean(x[i:i + w] ** 2, axis=0).sum() for i in range(0, len(x) - w, hop)])
    l = -0.691 + 10 * np.log10(z + 1e-12); g = z[l > -70]
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    return -0.691 + 10 * np.log10(z[(l > -70) & (l > rel)].mean())

def bounds(x, fs, ref):  # đầu/cuối phần nghe được (trên mức bài - 24 dB), bỏ đoạn tắt dần ở cuối
    w = int(fs * 0.25)
    e = np.array([10 * np.log10(np.mean(x[i:i + w] ** 2) + 1e-12) for i in range(0, len(x) - w, w)])
    on = np.where(e > ref - 24)[0]
    return on[0] * w / fs, (on[-1] + 1) * w / fs

out = []
src = sys.argv[1]
for tid, title, isrc in TRACKS:
    x, fs = sf.read(os.path.join(src, title + ".mp3"), dtype="float64", always_2d=True)
    before = lufs(x, fs)
    g = 10 ** ((FILE_LUFS - before) / 20)
    y = x * g
    over = np.abs(y) > PEAK * 0.8                       # nén mềm phần đỉnh thay vì cắt cụt
    y[over] = np.sign(y[over]) * (PEAK * 0.8 + PEAK * 0.2 * np.tanh((np.abs(y[over]) - PEAK * 0.8) / (PEAK * 0.2)))
    after = lufs(y, fs)
    a, b = bounds(y, fs, after)
    y = y[int(max(0, a - 0.1) * fs):int(min(len(y) / fs, b + 1.0) * fs)]
    e = lameenc.Encoder(); e.set_bit_rate(80); e.set_in_sample_rate(fs); e.set_channels(2); e.set_quality(2)
    pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16)
    data = bytes(e.encode(pcm.tobytes()) + e.flush())
    with open(os.path.join(ROOT, "audio", "nhac", tid + ".mp3"), "wb") as f: f.write(data)
    dur = len(y) / fs
    end = round(min(dur, b - max(0, a - 0.1)), 2)
    out.append({"id": tid, "title": title, "file": "audio/nhac/" + tid + ".mp3", "gain": round(10 ** ((TARGET - after) / 20), 3),
                "end": end, "lufs": round(after, 1), "lufsSrc": round(before, 1), "isrc": isrc, "author": "Kevin MacLeod", "license": "CC BY 4.0",
                "sourceUrl": "https://incompetech.com/music/royalty-free/index.html?isrc=" + isrc})
    print(f"{title}: {before:.1f} -> {after:.1f} LUFS, gain {out[-1]['gain']}, dài {dur:.0f}s, hết tiếng {end}s, {len(data) / 1e6:.1f} MB")

with open(os.path.join(ROOT, "data", "nhac.json"), "w", encoding="utf8") as f:
    json.dump({"default": "overheat", "kidDefault": "carefree", "fade": 4, "targetLufs": TARGET, "tracks": out}, f, ensure_ascii=False, indent=1); f.write("\n")
