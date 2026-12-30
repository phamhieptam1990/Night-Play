#!/usr/bin/env python3
"""Ảnh bìa video 1080x1920 từ một khung nét (không dựng lại): cover.py"""
from PIL import Image, ImageDraw
import numpy as np
import paths, post

SEC = 28.5

def main():
    i = int(round(SEC * 30))
    img = post.compose(np.asarray(post.load(f"{paths.WORK}/net/raw-micro/{i:05d}.png"), np.float32), SEC)
    d = ImageDraw.Draw(img); big = post.F("Inter-ExtraBold.ttf", 104); brand = post.F("Inter-ExtraBold.ttf", 40)
    items = [((1080 - d.textlength(l, font=big)) / 2, 1260 + n * 122, l, big, col)
             for n, (l, col) in enumerate((("What's living", (255, 255, 255)), ("on your skin?", (170, 255, 190))))]
    post.text(img, items, 1.0, 14)
    post.text(img, [((1080 - d.textlength("Glass Micro 3D", font=brand)) / 2, 1530, "Glass Micro 3D", brand, (214, 232, 240))])
    img.save(paths.OUT + "/bia.jpg", quality=94, subsampling=0)

if __name__ == "__main__": main()
