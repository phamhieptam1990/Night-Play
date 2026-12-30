#!/usr/bin/env python3
"""Kiểm bản dựng: nhấp nháy, khung đứng, khớp cuối-đầu, tờ ảnh chỗ chuyển cảnh.  checks.py <frames.json> <thư mục jpg> <tờ chuyển cảnh.jpg>"""
import json, sys
import numpy as np
from PIL import Image
from sheet import build

def main():
    J, d, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    fps, n, cuts = J["fps"], len(J["frames"]), J["cuts"][1:]
    small = [np.asarray(Image.open(f"{d}/{i:05d}.jpg").convert("L").resize((54, 96), Image.BILINEAR), np.float32) for i in range(n)]
    lum = np.array([s.mean() for s in small])
    near = lambda i: any(abs(i / fps - c) < .4 for c in cuts)
    bad = [(round(i / fps, 2), round(float(lum[i] - (lum[i - 1] + lum[i + 1]) / 2), 1)) for i in range(1, n - 1)
           if not near(i) and abs(lum[i] - (lum[i - 1] + lum[i + 1]) / 2) > 2.5]
    print("nhấp nháy (khung lệch sáng > 2.5 so hai khung kề, ngoài chỗ cắt):", bad[:8] or "không")
    diff = lambda a, b: float(np.abs(small[a] - small[b]).mean())
    typical = float(np.median([diff(i, i + 1) for i in range(0, int(3 * fps))]))
    print(f"nối vòng: cuối-đầu lệch {diff(n - 1, 0):.1f}; giữa hai khung liền nhau ở cảnh đầu {typical:.1f}")
    # khung đứng: hai khung liền nhau gần như y hệt (điểm lệch lớn nhất < 6/255 trên ảnh 270x480), gộp thành đoạn
    runs, prev = [], None
    for i in range(n):
        cur = np.asarray(Image.open(f"{d}/{i:05d}.jpg").convert("L").resize((270, 480), Image.BILINEAR), np.float32)
        if prev is not None and np.percentile(np.abs(cur - prev), 99.9) < 6:
            if runs and runs[-1][1] == i - 1: runs[-1][1] = i
            else: runs.append([i - 1, i])
        prev = cur
    print("khung đứng (đoạn >= 3 khung):", [(round(a / fps, 2), round(b / fps, 2)) for a, b in runs if b - a >= 2] or "không")
    items = []
    for c in cuts:
        k = int(np.ceil(c * fps - 1e-6))
        items += [(f"{d}/{i:05d}.jpg", f"{i / fps:.2f}s") for i in range(k - 3, k + 3) if 0 <= i < n]
    build(items, out, 6, 270)

if __name__ == "__main__": main()
