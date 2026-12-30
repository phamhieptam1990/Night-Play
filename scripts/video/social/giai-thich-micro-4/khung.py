#!/usr/bin/env python3
"""Ghép tờ khung tĩnh 3 cột, mỗi ô 540x960: khung.py <thư mục stills> <ra.jpg> <giây...>"""
import sys
from PIL import Image, ImageDraw
import post

d, out, secs = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3:]]
cells = [(f"{t:g}s", Image.open(f"{d}/jpg/{int(round(t * 30)):05d}.jpg")) for t in secs]
top = Image.fromarray(post.light(f"{d}/top.png", 15.0, False, "night"))
cells.append(("con ve nhìn từ trên", top))
sheet = Image.new("RGB", (3 * 540, ((len(cells) + 2) // 3) * 960))
for i, (name, im) in enumerate(cells):
    im = im.resize((540, 960), Image.LANCZOS)
    ImageDraw.Draw(im).text((10, 10), name, fill=(255, 255, 0), font=post.v1.F("Inter-ExtraBold.ttf", 26))
    sheet.paste(im, (i % 3 * 540, i // 3 * 960))
sheet.save(out, quality=90)
