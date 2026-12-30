#!/usr/bin/env python3
"""Kiểm chuyển động trong từng góc máy: giật/nhấp nháy (chênh vọt) và đứng hình (chênh ~0). motion.py <thư mục jpg> <fps>"""
import sys, os
import numpy as np
from PIL import Image
import timeline as tl

d, fps = sys.argv[1], float(sys.argv[2])
fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg"))
def load(f):
    a = np.asarray(Image.open(os.path.join(d, f)).convert("L").resize((270, 480)), np.float32)
    a[305:380] = 0; return a
A = [load(f) for f in fs]; shots = [tl.state(i / fps)["shot"] for i in range(len(A))]
diff = [float(np.abs(a - b).mean()) for a, b in zip(A, A[1:])]; mean = [float(a.mean()) for a in A]
for name, *_ in tl.SHOTS:
    ids = [i for i in range(len(diff)) if shots[i] == name and shots[i + 1] == name]
    x = np.array([diff[i] for i in ids]); med = float(np.median(x))
    spikes = [round(i / fps, 2) for i in ids[1:-1] if diff[i] > 2.2 * max(diff[i - 1], diff[i + 1]) + 2]
    flick = [round(i / fps, 2) for i in ids[1:] if (mean[i + 1] - mean[i]) * (mean[i] - mean[i - 1]) < -6]
    still = sum(1 for v in x if v < .15)
    print(f"{name:6s} giữa {med:5.2f} min {x.min():5.2f} max {x.max():5.2f} đứng {still} giật {spikes[:4]} nháy {flick[:4]}")
