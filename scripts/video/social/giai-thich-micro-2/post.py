#!/usr/bin/env python3
"""Hậu kỳ: nền đêm xanh lá - tím, quầng sáng, mờ chuyển giữa các cảnh, phụ đề thấp, nhãn, chữ góc.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw (mỗi cảnh một thư mục con)> <thư mục ra>"""
import os, sys, math, random
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import paths, tags, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap
T, DUR = tl.T, tl.DUR
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72

def base():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([22, 14, 52]), np.array([8, 34, 46]), np.array([10, 8, 30])
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in ((540, 800, 560, 620, (4, 38, 26)), (80, 280, 460, 460, (24, 8, 50)),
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
FAR, NEAR = dust(34, 7, 22, 40, 9, 7), dust(130, 1, 3, 100, 1, 8)

def load(raw, clip, i, zoom=1.0):
    img = Image.open(os.path.join(raw, clip, f"{i:05d}.png")).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    if abs(zoom - 1) > .002:
        cx, cy = 540, H * .42
        img = img.transform((W, H), Image.AFFINE, (1 / zoom, 0, cx - cx / zoom, 0, 1 / zoom, cy - cy / zoom), Image.BICUBIC)
    return np.asarray(img, np.float32)

# phóng khi chuyển cảnh: (cảnh cũ phóng tới, cảnh mới bắt đầu từ); cặp cuối giữ nguyên cỡ để hai tế bào nhập một
ZOOM = [(1.5, 1.0), (1.5, 1.25), (1.0, 1.15), (1.0, 1.0), (1.15, 1.2), (1.0, 1.0)]

def layers(raw, i, t):
    live = [n for n, (c, a, b) in enumerate(tl.SHOTS) if a <= t < b] or [len(tl.SHOTS) - 1]
    n = live[0]
    if len(live) == 1: return load(raw, tl.SHOTS[n][0], i)
    m = live[1]; lo, hi = tl.SHOTS[m][1], tl.SHOTS[n][2]; u = tl.ramp(t, lo, hi); zo, zi = ZOOM[n]
    old = load(raw, tl.SHOTS[n][0], i, 1 + (zo - 1) * u * u)
    new = load(raw, tl.SHOTS[m][0], i, 1 + (zi - 1) * (1 - u) ** 2)
    return np.minimum((old * (1 - u) + new * u) * (1 + .16 * math.sin(math.pi * u)), 255)

def compose(fg, t):
    bright = Image.fromarray(np.clip((fg - 120) * 1.4, 0, 255).astype(np.uint8))
    light = np.minimum(fg * 1.03 + blur(bright, 8, 2) * .32 + blur(bright, 28, 4) * .22 + blur(bright, 90, 8) * .15, 255)
    p = t / DUR * 6.2832  # bụi trôi theo vòng tròn để khung cuối khớp khung đầu
    bg = BG + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    y = np.clip((np.arange(H) - 1180) / 170, 0, 1) * (1 - np.clip((np.arange(H) - 1520) / 200, 0, 1))
    light = light * (1 - .34 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)  # dịu sau phụ đề
    out = 255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255
    return Image.fromarray(np.clip(out * VIG, 0, 255).astype(np.uint8))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        nxt = tl.C[i + 1] if i + 1 < len(c) else DUR + 1
        if tl.C[i] <= t < min(nxt, x["end"] + .45): return x["text"], t - tl.C[i]
    return None, 0

def fade(t, a, b, d=.25): return tl.ramp(t, a, a + d) * (1 - tl.ramp(t, b - d, b))

def labels(img, t):
    d = ImageDraw.Draw(img)
    mint, white = (190, 255, 215), (255, 255, 255)
    big, mid = F("Inter-ExtraBold.ttf", 66), F("Inter-ExtraBold.ttf", 52)
    a = fade(t, tl.TALLER - .1, tl.FITS + .3)
    if a > .01:     # thước 2 m: từ chân sợi (nhân) tới đỉnh sợi
        x, y0, y1 = 918, 126, 1232
        layer = img.copy(); dl = ImageDraw.Draw(layer)
        dl.line((x, y0, x, y1), fill=mint, width=6)
        for y in (y0, y1): dl.line((x - 24, y, x + 24, y), fill=mint, width=6)
        img.paste(Image.blend(img, layer, a)); text(img, [(x + 22, (y0 + y1) / 2 - 40, "2 m", big, white)], a, 6)
    a = fade(t, tl.HUNDREDTH + .2, tl.FIRST - .05)
    if a > .01:     # bề ngang nhân
        rad = 320; y = 1170; x0, x1 = 540 - rad, 540 + rad
        layer = img.copy(); dl = ImageDraw.Draw(layer)
        dl.line((x0, y, x1, y), fill=mint, width=6)
        for x in (x0, x1): dl.line((x, y - 26, x, y + 26), fill=mint, width=6)
        img.paste(Image.blend(img, layer, a))
        text(img, [((W - d.textlength("0.01 mm", font=big)) / 2, 1190, "0.01 mm", big, white)], a, 6)
    a = fade(t, tl.EYE + .15, tl.BOOK + .15)
    if a > .01: tags.draw(img, t, a, F, text)

def overlays(img, t):
    d = ImageDraw.Draw(img); note = F("Inter-SemiBold.ttf", 30)
    a = max(fade(t, 1.3, tl.STRETCH), fade(t, tl.HUNDREDTH, tl.BOOK + .4))
    text(img, [(48, 290, "Illustration, not to scale", note, (206, 236, 222))], .9 * a, 5)
    labels(img, t)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE); lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = fade(t, DUR - 2.0, DUR - .02, .3)
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Micro 3D", font=brand), 285, "Glass Micro 3D", brand, (170, 255, 190))], a, 5)

def one(job):
    fps, i, raw, dst = job
    t = i / fps
    img = compose(layers(raw, i, t), t); overlays(img, t)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    only = [int(round(float(x) * fps)) for x in sys.argv[4:]]
    os.makedirs(out, exist_ok=True)
    ids = only or range(int(round(DUR * fps)))
    with Pool(4) as p: p.map(one, [(fps, i, raw, os.path.join(out, f"{i:05d}.jpg")) for i in ids], chunksize=4)
    print("hậu kỳ", len(ids), "khung")

if __name__ == "__main__": main()
