#!/usr/bin/env python3
"""Hậu kỳ: nền đêm xanh, quầng sáng, chồng mờ nối vòng, phụ đề đặt thấp, chữ góc.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw (có main/ pre/)> <thư mục ra> [tên kênh]
Tên kênh chỉ nằm ở lớp chữ này: một lần dựng hình dùng cho cả Glass Human 3D và Glass Micro 3D."""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
import paths, motion as mo, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap, dust = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap, v1.dust
T, DUR = mo.T, mo.DUR
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72

def base():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([7, 20, 52]), np.array([9, 27, 62]), np.array([6, 11, 32])
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in ((540, 720, 600, 660, (8, 22, 48)), (80, 260, 440, 440, (20, 12, 46)),
                                (1020, 1560, 560, 520, (30, 12, 30))):
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg, 0, 255), vig[..., None]

BG, VIG = base()
FAR, NEAR = dust(34, 7, 22, 30, 9, 7), dust(110, 1, 3, 80, 1, 8)

def load(path):
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    return np.asarray(img, np.float32)

def compose(raw, i, t):
    name = f"{i:05d}.png"
    fg = load(os.path.join(raw, "main", name))
    if t >= mo.LOOP:
        k = mo.ramp(t, mo.LOOP, DUR - .45)
        fg = fg * (1 - k) + load(os.path.join(raw, "pre", name)) * k
    bright = Image.fromarray(np.clip((fg - 150) * 1.4, 0, 255).astype(np.uint8))
    light = np.minimum(fg + blur(bright, 8, 2) * .30 + blur(bright, 28, 4) * .22 + blur(bright, 90, 8) * .15, 255)
    p = t / DUR * 6.2832
    bg = BG + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    y = np.clip((np.arange(H) - 1190) / 150, 0, 1) * (1 - np.clip((np.arange(H) - 1520) / 200, 0, 1))
    light = light * (1 - .34 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)  # dịu nhẹ sau phụ đề
    out = 255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255
    return Image.fromarray(np.clip(out * VIG, 0, 255).astype(np.uint8))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def overlays(img, t, channel):
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 30)
    a = mo.ramp(t, 2.0, 2.4) * (1 - mo.ramp(t, DUR - 2.4, DUR - 2.0))
    text(img, [(48, 290, "Illustration, not to scale", note, (200, 224, 244))], .85 * a, 5)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = mo.ramp(t, DUR - 2.0, DUR - 1.7) * (1 - mo.ramp(t, DUR - .35, DUR - .05))
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength(channel, font=brand), 280, channel, brand, (150, 236, 255))], a, 5)

def one(job):
    fps, i, raw, dst, channel = job
    t = i / fps
    img = compose(raw, i, t)
    if not os.environ.get("NOSUB"): overlays(img, t, channel)
    img.save(dst + ".part", "JPEG", quality=93, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    channel = sys.argv[4] if len(sys.argv) > 4 else "Glass Human 3D"
    os.makedirs(out, exist_ok=True)
    have = sorted(int(f[:-4]) for f in os.listdir(os.path.join(raw, "main")) if f[0].isdigit() and f.endswith(".png"))
    jobs = [(fps, i, raw, os.path.join(out, f"{i:05d}.jpg"), channel) for i in have]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
