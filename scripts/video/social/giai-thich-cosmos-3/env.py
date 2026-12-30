#!/usr/bin/env python3
"""Ảnh phản chiếu cho kính mũ, cắt từ bản đồ Sao Mộc (dải mây + nền tối): env.py <map.jpg> <env.png>"""
import sys
import numpy as np
from PIL import Image

def main():
    m = Image.open(sys.argv[1]).convert("RGB")
    band = np.asarray(m.crop((900, 600, 2100, 1300)).resize((768, 420), Image.LANCZOS), np.float32)
    out = np.zeros((768, 768, 3), np.float32) + (4, 8, 22)
    y, x = np.mgrid[0:768, 0:768]
    horizon = 430 + ((x - 384) / 384.0) ** 2 * 90
    below = np.clip((y - horizon) / 30, 0, 1)[..., None]
    full = np.asarray(Image.fromarray(band.astype(np.uint8)).resize((768, 768)), np.float32)
    out = out * (1 - below) + full * below
    out += np.exp(-((y - horizon) / 14.0) ** 2)[..., None] * (120, 150, 230)
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(sys.argv[2])

if __name__ == "__main__": main()
