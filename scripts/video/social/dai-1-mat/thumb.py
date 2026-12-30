#!/usr/bin/env python3
"""bia.jpg (mắt bị thủng cạnh con ngươi) + bia-2.jpg (đáy mắt có lỗ đen ở điểm mù), 1280x720; bia-short.jpg 1080x1920.  python thumb.py"""
import json, math, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import paths, screens as S, comp

W, H = 1920, 1080

def punch(img, c, r, rim=(255, 150, 80)):
    """Một mảng tròn biến mất: ruột đen đặc, mép sắc, viền ấm rợn."""
    k = 3; W, H = img.size
    def disc(rad, blur=0):
        m = Image.new("L", (W * k, H * k), 0)
        ImageDraw.Draw(m).ellipse(((c[0] - rad) * k, (c[1] - rad) * k, (c[0] + rad) * k, (c[1] + rad) * k), fill=255)
        m = m.resize((W, H), Image.LANCZOS)
        return m.filter(ImageFilter.GaussianBlur(blur)) if blur else m
    img.paste(Image.new("RGB", (W, H), rim), (0, 0), disc(r + 16, 22).point(lambda v: int(v * .85)))
    img.paste(Image.new("RGB", (W, H), rim), (0, 0), disc(r + 7))
    img.paste(Image.new("RGB", (W, H), (1, 2, 5)), (0, 0), disc(r))

def title(img, lines, left=None):
    """lines = [(chữ, cỡ, x, y, màu)] neo giữa; left: canh mép trái của nét chữ thẳng tại x = left."""
    for txt, size, x, y, col in lines:
        font = S.F("Inter-ExtraBold.ttf", size); anchor = "mm"
        if left is not None: x, anchor = left - font.getbbox(txt, anchor="lm")[0], "lm"
        sh = Image.new("L", img.size, 0)
        ImageDraw.Draw(sh).text((x, y), txt, font=font, fill=255, anchor=anchor, stroke_width=22, stroke_fill=255)
        img.paste(Image.new("RGB", img.size, (0, 3, 10)), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
        ImageDraw.Draw(img).text((x, y), txt, font=font, fill=col, anchor=anchor)

def save(img, name):
    size = (1280, 720) if img.width > img.height else (1080, 1920)
    img = ImageEnhance.Contrast(img).enhance(1.12).resize(size, Image.LANCZOS)
    p = os.path.join(paths.OUT, name); img.save(p, quality=93, subsampling=0)
    print(name, os.path.getsize(p) // 1024, "KB")
    return img

def one():
    img = comp.compose(Image.open(os.path.join(paths.WORK, "thumb.png")), "a", {})
    img = Image.blend(img, Image.new("RGB", img.size, (2, 5, 14)), .10)
    punch(img, (1050, 578), 128)                       # cắn vào mống mắt, tách khỏi con ngươi một chút
    title(img, [("THERE'S", 230, 0, 180, (255, 255, 255)), ("A HOLE", 260, 0, 902, (255, 222, 60))], left=84)
    return save(img, "bia.jpg")

def two():
    img = Image.open(os.path.join(paths.STILL, "c.jpg")).convert("RGB")
    pts = json.load(open(os.path.join(paths.STILL, "c.json")))["pts"]
    cx, cy = pts["disc_c"]; r = math.hypot(pts["disc"][0] - cx, pts["disc"][1] - cy)
    big = img.resize((int(W * 1.25), int(H * 1.25)), Image.LANCZOS)
    dx, dy = int(cx * 1.25 - 560), int(cy * 1.25 - 560)
    dx, dy = min(max(dx, 0), big.width - W), min(max(dy, 0), big.height - H)
    img = big.crop((dx, dy, dx + W, dy + H))
    c = (cx * 1.25 - dx, cy * 1.25 - dy)
    punch(img, c, r * 1.25 * 1.08, (255, 190, 110))
    shade = Image.new("L", (W, H), 0); ImageDraw.Draw(shade).rectangle((960, 0, W, H), fill=170)
    img.paste(Image.new("RGB", (W, H), (2, 5, 14)), (0, 0), shade.filter(ImageFilter.GaussianBlur(150)))
    title(img, [("YOUR", 250, 1420, 250, (255, 255, 255)), ("BLIND", 270, 1420, 535, (255, 222, 60)),
                ("SPOT", 270, 1420, 830, (255, 222, 60))])
    return save(img, "bia-2.jpg")

def tall():
    """bia-short.jpg: khung đầu của short.mp4 (mắt, chưa có lỗ và phụ đề) + lỗ + hai dòng chữ."""
    r = subprocess.run([paths.FF, "-v", "error", "-i", os.path.join(paths.OUT, "short.mp4"), "-frames:v", "1", "-vf",
                        "scale=in_color_matrix=bt709:in_range=tv,format=rgb24", "-f", "rawvideo", "-"],
                       capture_output=True, check=True)
    img = Image.frombuffer("RGB", (1080, 1920), r.stdout).copy()
    punch(img, (322, 862), 112)
    title(img, [("THERE'S", 230, 0, 390, (255, 255, 255)), ("A HOLE", 250, 0, 1340, (255, 222, 60))], left=72)
    return save(img, "bia-short.jpg")

def main():
    tall(); a, b = one(), two()
    small = Image.new("RGB", (360, 94), (30, 30, 30))
    small.paste(a.resize((168, 94), Image.LANCZOS), (0, 0)); small.paste(b.resize((168, 94), Image.LANCZOS), (192, 0))
    small.save(os.path.join(paths.WORK, "bia-nho.png"))

if __name__ == "__main__": main()
