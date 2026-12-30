#!/usr/bin/env python3
"""Ảnh bìa 1080x1920: hai ngón tay thủy tinh ép nốt mụn + tiêu đề. cover.py <khung png nét ở giây 1.2> <ra.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import paths, post

def main():
    img = Image.fromarray(post.light(sys.argv[1], 1.2, False, "skin"))
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 1060) / 260, 0, 1)
    img = Image.fromarray((a * (1 - .5 * y * y * (3 - 2 * y))[:, None, None]).astype(np.uint8))
    d = ImageDraw.Draw(img)
    big, brand = post.F("Inter-ExtraBold.ttf", 104), post.F("Inter-ExtraBold.ttf", 40)
    rows = [("WHAT HAPPENS", (255, 255, 255)), ("WHEN YOU POP", (255, 255, 255)), ("A PIMPLE?", (255, 214, 90))]
    post.text(img, [((1080 - d.textlength(s, font=big)) / 2, 1250 + i * 120, s, big, c) for i, (s, c) in enumerate(rows)], 1.0, 12)
    name = "Glass Micro 3D"
    post.text(img, [((1080 - d.textlength(name, font=brand)) / 2, 1640, name, brand, (150, 236, 255))], 1.0, 6)
    img.save(sys.argv[2], "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
