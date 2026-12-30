#!/usr/bin/env python3
"""Ảnh bìa: một khung nét chưa có chữ (net/bg) + tiêu đề ngắn và tên kênh ở dưới.
  tts-server/.venv/bin/python cover.py <khung.jpg> <bia.jpg>"""
import sys
from PIL import Image, ImageDraw
import post

def main():
    img = Image.open(sys.argv[1]).convert("RGB")
    shade = Image.new("L", (1, post.H), 0)
    for y in range(post.H):                                   # tối dần phía dưới cho chữ nổi
        k = min(1.0, max(0.0, (y - 1230) / 260)); shade.putpixel((0, y), int(165 * k))
    img.paste((3, 4, 10), (0, 0), shade.resize(img.size))
    d = ImageDraw.Draw(img)
    big, brand = post.F("Inter-ExtraBold.ttf", 108), post.F("Inter-ExtraBold.ttf", 40)
    rows = [("IF YOU FELL", 1362, big, (255, 255, 255)), ("INTO JUPITER", 1470, big, (255, 196, 110)),
            (post.CHANNEL, 1630, brand, (150, 222, 255))]
    post.text(img, [((post.W - d.textlength(s, font=f)) / 2, y, s, f, c) for s, y, f, c in rows], 1.0, 8)
    img.save(sys.argv[2], "JPEG", quality=94, subsampling=0)

if __name__ == "__main__": main()
