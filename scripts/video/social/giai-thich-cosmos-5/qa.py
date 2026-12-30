#!/usr/bin/env python3
"""Kiểm bản dựng: ô đen hỏng (GPU rớt ô), nhấp nháy độ sáng, chỗ nối cuối-đầu.  qa.py <thư mục nhap|net>
In danh sách số khung nền hỏng ở dòng "HỎNG ...". """
import json, sys
import numpy as np
from PIL import Image

def main():
    d = sys.argv[1]; J = json.load(open(d + "/frames.json")); n, fps = len(J["frames"]), J["fps"]
    bad, m, small = [], [], []
    for i in range(n):
        g = Image.open(f"{d}/bg/{i:05d}.jpg").convert("L")
        a = np.asarray(g, np.float32)
        h, w = a.shape; k = 12
        blk = a[:h // k * k, :w // k * k].reshape(h // k, k, w // k, k).max((1, 3))
        f = J["frames"][i]
        if f["scene"] == "shaft" and f["fade"] > .9 and (blk < 5).sum() > 8: bad.append(i)
        m.append(a.mean()); small.append(np.asarray(g.resize((135, 240)), np.float32))
    cuts = [int(round(c * fps)) for c in J["cuts"][1:]]
    fl = [round(i / fps, 2) for i in range(1, n - 1)
          if abs(m[i] - (m[i - 1] + m[i + 1]) / 2) > 2.5 and not any(abs(i - c) <= 2 for c in cuts)]
    j = [np.asarray(Image.open(f"{d}/jpg/{i:05d}.jpg").convert("L").resize((270, 480)), np.float32) for i in range(n)]
    dif = [float(np.abs(j[i] - j[i - 1]).mean()) for i in range(1, n)]
    print("khung đứng (giây)", [round((i + 1) / fps, 2) for i, v in enumerate(dif) if v < .15], "| đổi ít nhất", round(min(dif), 2))
    jump = [round((i + 1) / fps, 2) for i in range(1, n - 2) if dif[i] > 2.2 * max(dif[i - 1], dif[i + 1]) + 4 and i + 1 not in cuts]
    print("nhảy khối (giây)", jump)
    print("HỎNG", *bad)
    print("nhấp nháy (giây)", fl, "| nối cuối-đầu", round(float(np.abs(small[0] - small[-1]).mean()), 2))

if __name__ == "__main__": main()
