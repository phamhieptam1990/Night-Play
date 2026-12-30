#!/usr/bin/env python3
"""Ghép nền + quầng sáng + chữ cho avatar 800x800 và bìa 2560x1440.  channel_post.py <thư mục raw> <thư mục ra>"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONTS = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/phong"

def compose(raw, cx, cy, spread):
    fg_img = Image.open(raw).convert("RGB"); W, H = fg_img.size; fg = np.asarray(fg_img, np.float32)
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    bg = np.array([7, 20, 42], np.float32) + np.exp(-(((x - cx) / spread) ** 2 + ((y - cy) / spread) ** 2))[..., None] \
        * np.array([8, 62, 74], np.float32)
    bright = Image.fromarray(np.clip((fg - 80) * 1.4, 0, 255).astype(np.uint8))
    glow = sum(np.asarray(bright.filter(ImageFilter.GaussianBlur(r)), np.float32) * k for r, k in ((6, .45), (24, .4), (70, .3)))
    light = np.minimum(fg * 1.1 + glow, 255)
    return Image.fromarray((255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255).astype(np.uint8))

def main():
    raw, out = sys.argv[1], sys.argv[2]
    compose(os.path.join(raw, "raw-avatar.png"), 400, 400, 460).save(os.path.join(out, "avatar.jpg"), quality=95, subsampling=0)
    img = compose(os.path.join(raw, "raw-bia.png"), 800, 700, 900); d = ImageDraw.Draw(img)
    big = ImageFont.truetype(os.path.join(FONTS, "Inter-ExtraBold.ttf"), 128)
    sub = ImageFont.truetype(os.path.join(FONTS, "Inter-SemiBold.ttf"), 68)
    for y, text, font, col in ((600, "Glass Human 3D", big, (255, 255, 255)), (772, "See inside you.", sub, (130, 255, 228))):
        w = d.textlength(text, font=font); x = 2040 - w  # nằm trong vùng an toàn x 507..2053, y 508..931
        d.text((x, y + 4), text, font=font, fill=(0, 8, 20)); d.text((x, y), text, font=font, fill=col)
    img.save(os.path.join(out, "bia-kenh.jpg"), quality=94, subsampling=0)

if __name__ == "__main__": main()
