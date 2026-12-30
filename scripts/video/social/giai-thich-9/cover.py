#!/usr/bin/env python3
"""Ảnh bìa từ một khung hậu kỳ không chữ: cover.py <khung.jpg> <ra.jpg>
(khung.jpg = post.light(bia/-0030.png, -1.0, under=False): t<0 dùng máy COVER)"""
import sys
import post
from PIL import ImageDraw

def main():
    img = post.Image.open(sys.argv[1]).convert("RGB")
    y = post.np.arange(post.H); k = post.np.clip((900 - y) / 260, 0, 1); k = (.93 * k * k * (3 - 2 * k))[:, None, None]
    a_ = post.np.asarray(img, post.np.float32)                 # nền xanh trơn sau ba dòng chữ (che mũi)
    img = post.Image.fromarray((a_ * (1 - k) + post.np.array((9, 26, 62), post.np.float32) * k).astype(post.np.uint8))
    d = ImageDraw.Draw(img)
    a, b = post.F("Inter-ExtraBold.ttf", 104), post.F("Inter-ExtraBold.ttf", 150)
    for y, word, font, col in ((250, "SOMETHING LIVES", a, (255, 255, 255)), (366, "IN YOUR", a, (255, 255, 255)),
                               (482, "THROAT?", b, (255, 212, 110))):
        post.text(img, [((post.W - d.textlength(word, font=font)) / 2, y, word, font, col)], 1.0, 16)
    img.save(sys.argv[2], quality=94)

if __name__ == "__main__": main()
