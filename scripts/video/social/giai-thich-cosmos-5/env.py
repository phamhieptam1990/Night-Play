#!/usr/bin/env python3
"""Ảnh phản chiếu cho kính mũ: trời cam Titan, cồn cát sẫm (tự vẽ).  env.py <env.png>"""
import sys
import numpy as np
from PIL import Image

def main():
    y, x = np.mgrid[0:768, 0:768].astype(np.float32)
    horizon = 440 + 26 * np.sin(x / 71) + 12 * np.sin(x / 23 + 1.3) + ((x - 384) / 384.0) ** 2 * 70
    sky = np.clip(y / 440, 0, 1)[..., None]
    out = np.array((26, 10, 18), np.float32) * (1 - sky) + np.array((205, 108, 40), np.float32) * sky
    out += np.exp(-((y - horizon) / 26.0) ** 2)[..., None] * (90, 60, 30)
    below = np.clip((y - horizon) / 6, 0, 1)[..., None]
    sand = np.array((52, 24, 14), np.float32) * (1 + .5 * np.sin(x / 40 + y / 17)[..., None] ** 2)
    out = out * (1 - below) + sand * below
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(sys.argv[1])

if __name__ == "__main__": main()
