#!/usr/bin/env python3
"""Dải khung quanh chỗ chuyển cảnh: strips.py <thư mục jpg> <fps> <ra.jpg>  (mỗi hàng: -3,-2,-1,0,+1,+2 khung)."""
import os, sys
from PIL import Image, ImageDraw
import timeline as tl

def main():
    d, fps, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    n = len([f for f in os.listdir(d) if f.endswith(".jpg")])
    cuts = [(s[0], int(-(-s[2] * fps // 1))) for s in tl.SHOTS[1:]]
    w, h = 150, 266; half = (len(cuts) + 1) // 2
    sheet = Image.new("RGB", (w * 12 + 16, h * half), (255, 255, 255))
    for c, (name, i) in enumerate(cuts):
        x0, y = (c // half) * (w * 6 + 16), (c % half) * h
        for k, j in enumerate(range(i - 3, i + 3)):
            if not 0 <= j < n: continue
            im = Image.open(os.path.join(d, f"{j:05d}.jpg")).resize((w, h), Image.LANCZOS)
            if k == 0: ImageDraw.Draw(im).text((4, 4), f"{name} {i / fps:.1f}s", fill=(255, 255, 0))
            sheet.paste(im, (x0 + k * w, y))
    sheet.save(out, quality=86)

if __name__ == "__main__": main()
