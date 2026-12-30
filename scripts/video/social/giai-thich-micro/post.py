#!/usr/bin/env python3
"""Hậu kỳ: ghép hai cảnh (mờ chuyển + lao vào), nền đêm xanh lá - tím, quầng sáng, phụ đề, chữ góc.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw-hand> <thư mục raw-micro> <thư mục ra>"""
import os, sys, math, random
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import paths, timeline, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap
SUB_Y = 1370  # mép dưới dòng cuối ~1460 (chừa 24% dưới)
T, DUR, C = timeline.T, timeline.DUR, timeline.C

def base():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([22, 14, 52]), np.array([8, 34, 46]), np.array([10, 8, 30])
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in ((540, 740, 560, 620, (4, 38, 26)), (80, 280, 460, 460, (24, 8, 50)),
                                (1040, 1500, 560, 560, (20, 6, 46))):
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .36 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg, 0, 255), vig[..., None]

def dust(n, r0, r1, alpha, soft, seed):
    rng = random.Random(seed); layer = Image.new("RGB", (W, H)); d = ImageDraw.Draw(layer)
    for _ in range(n):
        px, py, r = rng.uniform(0, W), rng.uniform(30, H - 30), rng.uniform(r0, r1); k = rng.uniform(.35, 1) * alpha / 255
        col = rng.choice(((120, 235, 170), (170, 140, 255)))
        d.ellipse((px - r, py - r, px + r, py + r), fill=tuple(int(c * k) for c in col))
    return np.asarray(layer.filter(ImageFilter.GaussianBlur(soft)), np.float32)

BG, VIG = base()
FAR, NEAR = dust(34, 7, 22, 40, 9, 7), dust(130, 1, 3, 110, 1, 8)

def zoom(img, k):
    """Phóng quanh điểm ngắm (giữa, 40% từ trên)."""
    if abs(k - 1) < .002: return img
    cx, cy = W / 2, H * .39
    return img.transform((W, H), Image.AFFINE, (1 / k, 0, cx - cx / k, 0, 1 / k, cy - cy / k), Image.BICUBIC)

def load(path):
    img = Image.open(path).convert("RGB")
    return img if img.size == (W, H) else img.resize((W, H), Image.BICUBIC)

def layers(i, t, hand, micro):
    name = f"{i:05d}.png"; IN, OUT = timeline.IN, timeline.OUT
    if t < IN[0] or t >= OUT[1]: return np.asarray(load(os.path.join(hand, name)), np.float32)
    if IN[1] <= t < OUT[0]: return np.asarray(load(os.path.join(micro, name)), np.float32)
    a, b = (hand, micro) if t < IN[1] else (micro, hand)
    lo, hi = IN if t < IN[1] else OUT
    u = timeline.ss((t - lo) / (hi - lo))
    inward = t < IN[1]
    old = zoom(load(os.path.join(a, name)), 1 + (.9 * u if inward else 0))  # không thu nhỏ dưới 1 (lộ mép khung)
    new = zoom(load(os.path.join(b, name)), 1.0 if inward else (1.6 - .6 * u))
    mix = np.asarray(old, np.float32) * (1 - u) + np.asarray(new, np.float32) * u
    return np.minimum(mix + 38 * math.sin(math.pi * u) * np.array([.45, 1.0, .65], np.float32) * VIG, 255)

def compose(fg, t):
    bright = Image.fromarray(np.clip((fg - 105) * 1.45, 0, 255).astype(np.uint8))
    light = np.minimum(fg * 1.05 + blur(bright, 8, 2) * .42 + blur(bright, 28, 4) * .28 + blur(bright, 90, 8) * .20, 255)
    p = t / DUR * 6.2832  # bụi trôi theo vòng tròn để khung cuối khớp khung đầu
    bg = BG + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    out = 255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255
    return Image.fromarray(np.clip(out * VIG, 0, 255).astype(np.uint8))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        nxt = c[i + 1]["start"] if i + 1 < len(c) else DUR
        if x["start"] <= t < min(nxt, x["end"] + .45): return x["text"], t - x["start"]
    return None, 0

def overlays(img, t):
    big = F("Inter-ExtraBold.ttf", 74); note = F("Inter-SemiBold.ttf", 30)
    d = ImageDraw.Draw(img)
    s, age = subtitle(t)
    if s:
        s = s.rstrip(",")
        lines = wrap(d, s, big, 900); y = SUB_Y - (len(lines) - 1) * 88
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 14)
        text(img, [((W - d.textlength(l, font=big)) / 2, y + i * 88 + lift, l, big, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = min(1, max(0, (t - C[6]) / .3)) * min(1, max(0, (C[10] - t) / .3))
    text(img, [(48, 290, "Illustration, not to scale", note, (206, 236, 222))], a, 5)
    a = min(1, max(0, (t - (DUR - 2.0)) / .3))
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Micro 3D", font=brand), 285, "Glass Micro 3D", brand, (170, 255, 190))], a, 5)

def one(job):
    fps, i, hand, micro, dst = job
    t = i / fps
    img = compose(layers(i, t, hand, micro), t); overlays(img, t)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, hand, micro, out = float(sys.argv[1]), *sys.argv[2:5]
    os.makedirs(out, exist_ok=True)
    jobs = [(fps, i, hand, micro, os.path.join(out, f"{i:05d}.jpg")) for i in range(int(round(DUR * fps)))]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
