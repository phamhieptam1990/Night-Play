#!/usr/bin/env python3
"""Dải khung quanh ba chỗ chuyển cảnh: transitions.py <thư mục jpg> <fps> <ra.jpg>"""
import os, sys
from PIL import Image, ImageDraw
import paths, timeline as tl

def main():
    d, fps, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    w, h = 216, 384; offs = (-.27, -.2, -.13, -.07, 0, .07, .13, .2, .27)
    sheet = Image.new("RGB", (w * len(offs), h * 3))
    for row, cut in enumerate((tl.CUT1, tl.CUT2, tl.CUT3)):
        for k, o in enumerate(offs):
            i = int(round((cut + o) * fps))
            im = Image.open(os.path.join(d, f"{i:05d}.jpg")).resize((w, h), Image.LANCZOS)
            ImageDraw.Draw(im).text((6, 6), f"{i / fps:.2f}s", fill=(255, 255, 0))
            sheet.paste(im, (k * w, row * h))
    sheet.save(out, quality=88)

if __name__ == "__main__": main()
