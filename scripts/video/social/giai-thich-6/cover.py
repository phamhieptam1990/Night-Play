#!/usr/bin/env python3
"""Ảnh bìa 1080x1920: người thủy tinh đang ngủ + tiêu đề. cover.py <khung png nét giây 0> <ra.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import paths, post

def main():
    img = Image.fromarray(post.light(sys.argv[1], 0.0, False))
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 1100) / 260, 0, 1)
    img = Image.fromarray((a * (1 - .55 * y * y * (3 - 2 * y))[:, None, None]).astype(np.uint8))
    d = ImageDraw.Draw(img)
    big, brand = post.F("Inter-ExtraBold.ttf", 96), post.F("Inter-ExtraBold.ttf", 40)
    rows = [("WHY DON'T YOU", (255, 255, 255)), ("STOP BREATHING", (255, 214, 90)), ("WHEN YOU SLEEP?", (255, 255, 255))]
    post.text(img, [((1080 - d.textlength(s, font=big)) / 2, 1285 + i * 114, s, big, c) for i, (s, c) in enumerate(rows)], 1.0, 12)
    name = "Glass Human 3D"
    post.text(img, [((1080 - d.textlength(name, font=brand)) / 2, 1660, name, brand, (150, 236, 255))], 1.0, 6)
    img.save(sys.argv[2], "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
