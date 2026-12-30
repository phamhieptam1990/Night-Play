#!/usr/bin/env python3
"""Ảnh bìa 1080x1920 (không phụ đề), tên kênh là tham số: cover.py <khung png của cover_shot> <ra.jpg> <tên kênh>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import post

def main():
    raw, out, channel = sys.argv[1], sys.argv[2], sys.argv[3]
    post.load = lambda path: np.asarray(Image.open(raw).convert("RGB"), np.float32)
    img = post.compose("", 0, 0.0)
    # tối dần phía dưới cho chữ nổi
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 1080) / 320, 0, 1)
    img = Image.fromarray((a * (1 - .5 * y * y * (3 - 2 * y))[:, None, None]).astype(np.uint8))
    d = ImageDraw.Draw(img)
    big = post.F("Inter-ExtraBold.ttf", 120); brand = post.F("Inter-ExtraBold.ttf", 40)
    lines = [("Hunter", (255, 255, 255)), ("vs. Germ", (255, 214, 90))]
    post.text(img, [((1080 - d.textlength(s, font=big)) / 2, 1250 + i * 134, s, big, c) for i, (s, c) in enumerate(lines)], 1.0, 12)
    post.text(img, [((1080 - d.textlength(channel, font=brand)) / 2, 1580, channel, brand, (150, 236, 255))], 1.0, 6)
    img.save(out, "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
