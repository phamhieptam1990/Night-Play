#!/usr/bin/env python3
"""Ảnh bìa 1080x1920: con ve nhìn từ trên, trên mặt da ban đêm + tiêu đề. cover.py <png của mite_top.py, tỉ lệ 100> <ra.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import paths, post

def main():
    img = Image.fromarray(post.light(sys.argv[1], 13.0, False, "night"))
    px = np.asarray(img, np.float32)                               # mép dưới tan vào màu đêm, không để lại đường cắt
    k = np.clip((np.arange(1920) - 1500) / 420, 0, 1)[:, None, None]
    img = Image.fromarray((px * (1 - k) + np.array((3, 6, 24)) * k).astype(np.uint8))
    lift = Image.new("RGB", img.size, (3, 6, 24)); lift.paste(img, (0, -282)); img = lift
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 1060) / 260, 0, 1)
    img = Image.fromarray((a * (1 - .55 * y * y * (3 - 2 * y))[:, None, None]).astype(np.uint8))
    d = ImageDraw.Draw(img)
    F, text = post.v1.F, post.v1.text
    big, brand = F("Inter-ExtraBold.ttf", 104), F("Inter-ExtraBold.ttf", 40)
    rows = [("THE TINY CREATURES", (255, 255, 255)), ("LIVING ON", (255, 255, 255)), ("YOUR FACE", (255, 214, 90))]
    if max(d.textlength(s, font=big) for s, _ in rows) > 990: big = F("Inter-ExtraBold.ttf", 90)
    text(img, [((1080 - d.textlength(s, font=big)) / 2, 1250 + i * 120, s, big, c) for i, (s, c) in enumerate(rows)], 1.0, 12)
    name = "Glass Micro 3D"
    text(img, [((1080 - d.textlength(name, font=brand)) / 2, 1640, name, brand, (150, 236, 255))], 1.0, 6)
    img.save(sys.argv[2], "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
