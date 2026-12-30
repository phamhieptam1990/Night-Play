#!/usr/bin/env python3
"""Ghép mọi khung jpg trong thư mục thành một tấm có ghi giây: sheet.py <thư mục> <ra.jpg> [cột] [rộng ô] [fps]"""
import os, sys
from PIL import Image, ImageDraw

def main():
    d, out = sys.argv[1], sys.argv[2]
    cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    w = int(sys.argv[4]) if len(sys.argv) > 4 else 405
    fps = float(sys.argv[5]) if len(sys.argv) > 5 else 30
    fs = sorted(f for f in os.listdir(d) if f.endswith(".jpg")); h = w * 16 // 9
    sheet = Image.new("RGB", (cols * w, ((len(fs) + cols - 1) // cols) * h))
    for i, f in enumerate(fs):
        im = Image.open(os.path.join(d, f)).resize((w, h), Image.LANCZOS)
        ImageDraw.Draw(im).text((8, 8), f"{int(f[:-4]) / fps:.2f}s", fill=(255, 255, 0))
        sheet.paste(im, (i % cols * w, i // cols * h))
    sheet.save(out, quality=88)

if __name__ == "__main__": main()
