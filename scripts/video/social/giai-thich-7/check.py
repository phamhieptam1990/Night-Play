#!/usr/bin/env python3
"""Soát chuyển động: chênh lệch giữa khung liền nhau (giật, đứng hình, nhấp nháy). check.py <thư mục jpg> <fps>"""
import os, sys
import numpy as np
from PIL import Image
import timeline as tl

def main():
    d, fps = sys.argv[1], float(sys.argv[2])
    fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg"))
    im = [np.asarray(Image.open(os.path.join(d, f)).convert("L").resize((108, 192)), np.float32) for f in fs]
    diff = np.array([np.abs(a - b).mean() for a, b in zip(im, im[1:])]); lum = np.array([a.mean() for a in im])
    cuts = {int(np.ceil(s[0] * fps - 1e-6)) - 1 for s in tl.SHOTS[1:]}
    spikes = [(round((i + 1) / fps, 2), round(float(v), 1)) for i, v in enumerate(diff)
              if i not in cuts and v > 4 and v > 2.2 * np.median(diff[max(0, i - 4):i + 5])]
    still = [round(i / fps, 2) for i, v in enumerate(diff) if v < .25]
    flick = [round((i + 1) / fps, 2) for i in range(len(lum) - 2)
             if i not in cuts and i + 1 not in cuts and (lum[i + 1] - lum[i]) * (lum[i + 2] - lum[i + 1]) < -9]
    print("khung", len(fs), "| nhảy bất thường", spikes[:12], "| đứng hình", still[:8], "| nhấp nháy", flick[:8])
    print("lệch cuối-đầu", round(float(np.abs(im[-1] - im[0]).mean()), 2), "| trung vị liền khung", round(float(np.median(diff)), 2))

if __name__ == "__main__": main()
