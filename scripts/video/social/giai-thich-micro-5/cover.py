#!/usr/bin/env python3
"""Ảnh bìa 1080x1920: con mắt + sợi vi khuẩn (khung đầu bản nét) + chữ lớn. cover.py <khung raw 00000.png> <ra.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import paths, post

def main():
    img = Image.fromarray(post.light(sys.argv[1], 0.0, False))
    lift = Image.new("RGB", img.size, (4, 6, 22)); lift.paste(img, (0, -170)); img = lift
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 1130) / 610, 0, 1)
    k = (y * y * (3 - 2 * y))[:, None, None]
    img = Image.fromarray((a * (1 - k) + np.array((4, 6, 22)) * k).astype(np.uint8))
    d = ImageDraw.Draw(img); F, text = post.v1.F, post.v1.text
    rows = [("BIGGEST", (255, 255, 255)), ("BACTERIUM", (255, 224, 130))]
    size = 190
    while max(d.textlength(s, font=F("Inter-ExtraBold.ttf", size)) for s, _ in rows) > 980: size -= 4
    big, brand = F("Inter-ExtraBold.ttf", size), F("Inter-ExtraBold.ttf", 40)
    text(img, [((1080 - d.textlength(s, font=big)) / 2, 1190 + i * int(size * 1.12), s, big, c) for i, (s, c) in enumerate(rows)], 1.0, 14)
    name = "Glass Micro 3D"
    text(img, [((1080 - d.textlength(name, font=brand)) / 2, 1650, name, brand, (150, 236, 255))], 1.0, 6)
    img.save(sys.argv[2], "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
