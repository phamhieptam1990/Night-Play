#!/usr/bin/env python3
"""Ảnh bìa 1080x1920 từ một khung dựng nét (không phụ đề): cover.py <khung raw.png> <giây> <ra.jpg>"""
import sys
from PIL import ImageDraw
import post

def main():
    raw, t, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
    img = post.compose(raw, t); d = ImageDraw.Draw(img)
    big = post.F("Inter-ExtraBold.ttf", 98); brand = post.F("Inter-ExtraBold.ttf", 40)
    lines = [("Why don't you", (255, 255, 255)), ("drown when", (255, 255, 255)), ("you drink?", (255, 214, 90))]
    post.text(img, [((1080 - d.textlength(s, font=big)) / 2, 1140 + i * 112, s, big, c) for i, (s, c) in enumerate(lines)], 1.0, 12)
    post.text(img, [((1080 - d.textlength("Glass Human 3D", font=brand)) / 2, 1520, "Glass Human 3D", brand, (150, 236, 255))], 1.0, 6)
    img.save(out, "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
