#!/usr/bin/env python3
"""Tờ ảnh: sheet.py grid <thư mục jpg> <ra.jpg>  |  sheet.py seconds <thư mục jpg> <fps> <ra.jpg>"""
import os, sys
from PIL import Image, ImageDraw

def build(items, out, cols, w):
    h = w * 16 // 9
    sheet = Image.new("RGB", (cols * w, ((len(items) + cols - 1) // cols) * h))
    for i, (path, label) in enumerate(items):
        im = Image.open(path).convert("RGB").resize((w, h), Image.LANCZOS)
        ImageDraw.Draw(im).text((8, 8), label, fill=(255, 255, 0))
        sheet.paste(im, (i % cols * w, i // cols * h))
    sheet.save(out, quality=90)

def main():
    mode, d = sys.argv[1], sys.argv[2]
    fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg"))
    if mode == "grid":
        build([(os.path.join(d, f), f"{int(f[:-4]) / 30:.2f}s") for f in fs], sys.argv[3], 4, 540)
    else:
        fps = float(sys.argv[3])
        pick = [int(round((s + .5) * fps)) for s in range(int(len(fs) / fps + .5))]
        items = [(os.path.join(d, fs[min(i, len(fs) - 1)]), f"{min(i, len(fs) - 1) / fps:.2f}s") for i in pick]
        build(items, sys.argv[4], 7, 300)

if __name__ == "__main__": main()
