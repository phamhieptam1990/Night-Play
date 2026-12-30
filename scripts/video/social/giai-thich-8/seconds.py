#!/usr/bin/env python3
"""Tờ ảnh mỗi giây một khung: seconds.py <thư mục jpg> <fps> <ra.jpg>"""
import os, sys
from PIL import Image, ImageDraw

def main():
    d, fps, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    n = len([f for f in os.listdir(d) if f.endswith(".jpg")])
    ids = [int(round(s * fps)) for s in range(int(n / fps) + 1) if int(round(s * fps)) < n] + [n - 1]
    w, h, cols = 270, 480, 7
    sheet = Image.new("RGB", (cols * w, ((len(ids) + cols - 1) // cols) * h))
    for k, i in enumerate(ids):
        im = Image.open(os.path.join(d, f"{i:05d}.jpg")).resize((w, h), Image.LANCZOS)
        ImageDraw.Draw(im).text((6, 6), f"{i / fps:.1f}s", fill=(255, 255, 0))
        sheet.paste(im, (k % cols * w, k // cols * h))
    sheet.save(out, quality=88)

if __name__ == "__main__": main()
