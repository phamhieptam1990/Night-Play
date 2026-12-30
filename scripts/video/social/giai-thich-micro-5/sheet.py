#!/usr/bin/env python3
"""Tờ khung tĩnh: sheet.py <thư mục jpg> <ra.jpg> <cột> <rộng ô> <giây...> (theo thứ tự giây)."""
import sys
from PIL import Image, ImageDraw
import post, timeline as tl

d, out, cols, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
secs = [float(x) for x in sys.argv[5:]]; h = w * 16 // 9
sheet = Image.new("RGB", (cols * w, ((len(secs) + cols - 1) // cols) * h))
for i, t in enumerate(secs):
    im = Image.open(f"{d}/{int(round(t * 30)):05d}.jpg").resize((w, h), Image.LANCZOS)
    ImageDraw.Draw(im).text((10, 10), f"{t:g}s {tl.state(t)['shot']}", fill=(255, 255, 0),
                            font=post.v1.F("Inter-SemiBold.ttf", 22))
    sheet.paste(im, (i % cols * w, i // cols * h))
sheet.save(out, quality=90)
