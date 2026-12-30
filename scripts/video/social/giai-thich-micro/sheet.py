#!/usr/bin/env python3
"""Ghép khung tĩnh đã qua hậu kỳ thành một tờ: sheet.py <ra.jpg> <giây...>"""
import os, sys
from PIL import Image
import paths, post

D = os.path.join(paths.WORK, "stills")

def main():
    out, secs = sys.argv[1], [float(x) for x in sys.argv[2:]]
    cols = min(4, len(secs)); rows = (len(secs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 456, rows * 810), (80, 80, 80))
    for n, sec in enumerate(secs):
        i = int(round(sec * 30)); t = i / 30
        img = post.compose(post.layers(i, t, D + "/raw-hand", D + "/raw-micro"), t); post.overlays(img, t)
        sheet.paste(img.resize((450, 800), Image.LANCZOS), (n % cols * 456, n // cols * 810))
    sheet.save(out, quality=90)

if __name__ == "__main__": main()
