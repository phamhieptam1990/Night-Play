#!/usr/bin/env python3
"""Ảnh bìa 1080x1920 (không phụ đề): cover.py <khung raw.png của cover_shot> <ra.jpg>"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import post

def main():
    raw, out = sys.argv[1], sys.argv[2]
    post.layers = lambda path, i, t: np.asarray(Image.open(path).convert("RGB"), np.float32)
    img = post.compose(raw, 0, 0.0)
    # tối dần phía dưới cho chữ nổi
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 950) / 420, 0, 1)
    img = Image.fromarray((a * (1 - .5 * y * y * (3 - 2 * y))[:, None, None]).astype(np.uint8))
    d = ImageDraw.Draw(img)
    big = post.F("Inter-ExtraBold.ttf", 98); brand = post.F("Inter-ExtraBold.ttf", 40)
    lines = [("What actually", (255, 255, 255)), ("stops the", (255, 255, 255)), ("bleeding?", (255, 214, 90))]
    post.text(img, [((1080 - d.textlength(s, font=big)) / 2, 1140 + i * 112, s, big, c) for i, (s, c) in enumerate(lines)], 1.0, 12)
    post.text(img, [((1080 - d.textlength("Glass Human 3D", font=brand)) / 2, 1520, "Glass Human 3D", brand, (150, 236, 255))], 1.0, 6)
    img.save(out, "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
