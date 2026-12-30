#!/usr/bin/env python3
"""Ảnh bìa 1080x1920 từ một khung nét cận DNA quấn ống chỉ (không dựng lại): cover.py"""
import sys
import numpy as np
from PIL import Image, ImageDraw
import paths, post

SEC = 11.9

def main():
    i = int(round(SEC * 30))
    img = post.compose(post.load(f"{paths.WORK}/net/raw", "dna", i, 1.08), SEC)
    a = np.asarray(img, np.float32); y = np.clip((np.arange(1920) - 1000) / 330, 0, 1)    # tối dần cho chữ nổi
    img = Image.fromarray((a * (1 - .55 * y * y * (3 - 2 * y))[:, None, None]).astype(np.uint8))
    d = ImageDraw.Draw(img); big = post.F("Inter-ExtraBold.ttf", 104); brand = post.F("Inter-ExtraBold.ttf", 40)
    lines = (("2 meters of DNA.", (255, 255, 255)), ("One tiny cell.", (170, 255, 190)))
    post.text(img, [((1080 - d.textlength(s, font=big)) / 2, 1250 + n * 122, s, big, c) for n, (s, c) in enumerate(lines)], 1.0, 14)
    post.text(img, [((1080 - d.textlength("Glass Micro 3D", font=brand)) / 2, 1530, "Glass Micro 3D", brand, (214, 232, 240))])
    img.save(paths.OUT + "/bia.jpg", quality=94, subsampling=0)

if __name__ == "__main__": main()
