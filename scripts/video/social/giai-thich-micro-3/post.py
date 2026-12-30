#!/usr/bin/env python3
"""Hậu kỳ: nền, quầng sáng, chuyển cảnh lao xuyên, ô định vị, nhãn, bộ đếm ngày, phụ đề đặt thấp.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--khong-chu]"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap, dust = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap, v1.dust
T, DUR, C = tl.T, tl.DUR, tl.C
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72

def base(top, mid, bot, lights):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array(top), np.array(mid), np.array(bot)
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in lights:
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg * vig[..., None], 0, 255)

BGS = {"skin": base((8, 20, 50), (10, 34, 70), (7, 13, 34), ((540, 520, 620, 520, (8, 30, 50)), (90, 260, 440, 440, (16, 12, 48)))),
       "pore": base((9, 24, 58), (10, 24, 56), (6, 10, 28), ((540, 760, 560, 620, (8, 18, 40)),)),
       "cells": base((10, 26, 58), (12, 30, 62), (6, 12, 30), ((540, 800, 520, 560, (16, 30, 46)),))}
FAR, NEAR = dust(30, 7, 22, 30, 9, 7), dust(110, 1, 3, 100, 1, 8)

def light(path, t, under=True, name=None):
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(img, np.float32); name = name or tl.scene_of(t)
    bright = Image.fromarray(np.clip((fg - 135) * 1.4, 0, 255).astype(np.uint8))
    k = .75 if name == "skin" else .65
    out = np.minimum(fg * 1.05 + (blur(bright, 8, 2) * .28 + blur(bright, 28, 4) * .20 + blur(bright, 90, 8) * .14) * k, 255)
    if under:   # dịu phần nằm sau phụ đề
        y = np.clip((np.arange(H) - 1190) / 170, 0, 1)
        out = out * (1 - (.20 if name == "skin" else .34) * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    p = t / DUR * 6.2832
    bg = BGS[name] + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    return np.clip(255 - (255 - np.minimum(bg, 255)) * (255 - out) / 255, 0, 255).astype(np.uint8)

def zoom(a, k, cy=800):
    if k <= 1.001: return Image.fromarray(a)
    w, h = W / k, H / k
    x0, y0 = (W - w) / 2, cy - cy / k
    return Image.fromarray(a).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))

FLASH = ((tl.CUT1, (110, 100, 180)), (tl.CUT2, (150, 140, 130)), (tl.CUT3, (70, 120, 180)))
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
RAD = np.sqrt((XX - 540) ** 2 + (YY - 820) ** 2)

def day_light(a, t):
    """Qua ngày: một vệt sáng rất nhẹ quét ngang theo từng ngày."""
    d = tl.state(t)["days"]
    if d <= 0 or d >= 1 or tl.scene_of(t) != "skin": return a
    ph = (d * 6) % 1.0
    k = 1 - .22 * (.5 - .5 * math.cos(ph * 6.2832)) * min(1.0, d * 8, (1 - d) * 8)
    return np.clip(a.astype(np.float32) * k, 0, 255).astype(np.uint8)

def compose(raw_dir, fps, i):
    """Khung đã có nền. Quanh mỗi mốc cắt: lao xuyên qua lớp kính (nhoè theo tia, gợn sáng), vẫn thấy hình."""
    t = i / fps
    cur = day_light(light(os.path.join(raw_dir, f"{i:05d}.png"), t), t)
    for cut, col in FLASH:
        d = t - cut; half = .22
        if abs(d) >= half: continue
        k = tl.ss(1 - abs(d) / half)
        z = 1 + (.9 if d < 0 else .3) * k * k
        acc = sum(np.asarray(zoom(cur, z * (1 + .05 * k * n)), np.float32) for n in range(5)) / 5
        rings = (np.exp(-((RAD - 260 - 900 * (d / half + 1) / 2) / 90) ** 2) * k)[..., None]
        tint = np.array(col, np.float32)
        a = (.14 * k + .12 * k * np.clip(RAD / 900, 0, 1))[..., None]
        acc = acc * (1 - a) + tint * a
        acc = 255 - (255 - acc) * (255 - tint * rings * .7) / 255
        return Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8))
    return Image.fromarray(cur)

LOC_T = .7

def locator(img, raw_dir, fps, alpha, where):
    """Ô tròn góc phải: mặt da với hai ngón tay đang ép, để luôn biết đang ở đâu."""
    if alpha <= .01: return
    src = os.path.join(raw_dir, f"{int(round(LOC_T * fps)):05d}.png")
    if not os.path.exists(src): return
    s = tl.state(LOC_T)
    cx, cy = tl.project(s["cam"], (0, 0, .35))
    full = Image.fromarray(light(src, LOC_T, False, "skin"))
    side = 760
    crop = full.crop((int(cx - side / 2), int(cy - side * .55), int(cx + side / 2), int(cy + side * .45)))
    R = 122; crop = crop.resize((2 * R, 2 * R), Image.LANCZOS)
    mask = Image.new("L", (8 * R, 8 * R), 0); ImageDraw.Draw(mask).ellipse((0, 0, 8 * R - 1, 8 * R - 1), fill=255)
    mask = mask.resize((2 * R, 2 * R), Image.LANCZOS).point(lambda v: int(v * alpha))
    x, y = W - 48 - 2 * R, 288
    img.paste(crop, (x, y), mask)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    d.ellipse((x, y, x + 2 * R, y + 2 * R), outline=(150, 236, 255, int(230 * alpha)), width=4)
    px, py = x + R, y + int(.55 * 2 * R)
    d.ellipse((px - 34, py - 34, px + 34, py + 34), outline=(255, 214, 90, int(255 * alpha)), width=5)
    img.paste(layer, (0, 0), layer)
    font = F("Inter-ExtraBold.ttf", 30)
    for n, line in enumerate(where.split("\n")):
        w = ImageDraw.Draw(img).textlength(line, font=font)
        text(img, [(x + R - w / 2, y + 2 * R + 12 + n * 36, line, font, (255, 222, 130))], alpha, 5)

def tag(img, s, p, word, col, at, alpha, size=42):
    """Nhãn: chữ ở vị trí cố định 'at' (tâm), vạch dẫn tới điểm 3D p."""
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    lines = word.split("\n")
    w = max(d.textlength(l, font=font) for l in lines); x, y = at
    px, py = tl.project(s["cam"], p)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    sy = y + (size * (.75 + 1.1 * (len(lines) - 1)) if py > y else -size * .65)
    ld.line((x, sy, px, py), fill=(0, 10, 20, int(150 * alpha)), width=9)
    ld.line((x, sy, px, py), fill=(*col, int(235 * alpha)), width=4)
    ld.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*col, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    text(img, [(x - d.textlength(l, font=font) / 2, y - size * .6 + n * size * 1.1, l, font, col)
               for n, l in enumerate(lines)], alpha, 8)

def show(t, a, b, f=.22): return tl.ramp(t, a, a + f) * (1 - tl.ramp(t, b - f, b))

def labels(img, t, s):
    """Tối đa hai nhãn một lúc."""
    X, Y = tl.PORE, tl.CELLS
    if s["scene"] == "pore":
        tag(img, s, (X - .29, 0, -.30), "PORE", (170, 225, 255), (190, 640), show(t, C[6] + .25, C[7] + .55), 50)
        tag(img, s, (X + .22, -.2, -1.02), "OIL", (255, 200, 90), (900, 1130), show(t, C[7], C[9] - .1))
        tag(img, s, (X - .08, -.3, -.55), "DEAD SKIN", (226, 228, 255), (190, 860), show(t, C[8] + .05, C[9] - .05))
        tag(img, s, (X + .10, -.3, -1.72), "BACTERIA", (150, 255, 140), (200, 1190), show(t, C[9], C[11] - .15))
        tag(img, s, (X + .80, -.25, -1.33), "WHITE BLOOD\nCELLS", (190, 224, 255), (840, 700), show(t, C[11] - .05, C[12] + .2))
        tag(img, s, (X, -.3, .55), "OUT", (255, 236, 190), (230, 470), show(t, C[14] + .3, C[16] + .5), 56)
        tag(img, s, (X + .30, -.3, -3.02), "DEEPER", (255, 200, 120), (860, 1240), show(t, C[14] + .7, C[18] - .1), 56)
        tag(img, s, (X - .95, 0, -.70), "INFLAMED", (255, 160, 130), (210, 1180), show(t, C[19] - .1, tl.CUT2 - .25), 50)
    elif s["scene"] == "cells":
        tag(img, s, (Y - .12, -.3, .14), "WHITE BLOOD\nCELL", (190, 224, 255), (240, 470), show(t, C[21] + .25, C[23] - .15))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def days(img, t):
    a = show(t, C[24] + .15, C[27] + .2)
    if a <= .02: return
    n = 1 + min(6, int(tl.state(t)["days"] * 6.99))
    font = F("Inter-ExtraBold.ttf", 58)
    d = ImageDraw.Draw(img); s = f"DAY {n}"
    text(img, [((W - d.textlength(s, font=font)) / 2, 420, s, font, (255, 222, 130))], a, 7)

def overlays(img, raw_dir, fps, t):
    s = tl.state(t)
    labels(img, t, s)
    locator(img, raw_dir, fps, max(show(t, tl.CUT1 + .2, C[12] - .3), show(t, C[18] + .7, tl.CUT2 - .1)), "INSIDE\nTHE BUMP")
    days(img, t)
    note = F("Inter-SemiBold.ttf", 30)
    text(img, [(48, 290, "Illustration, not to scale", note, (205, 222, 245))], .85 * show(t, tl.CUT1 + .15, C[12]), 5)
    text(img, [(48, 290, "Educational animation, not medical advice", note, (214, 232, 240))], show(t, C[24], DUR - 2.0), 5)
    d = ImageDraw.Draw(img)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = show(t, DUR - 2.0, DUR + 1)
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Micro 3D", font=brand), 290, "Glass Micro 3D", brand, (150, 236, 255))],
         a * (1 - .6 * tl.ramp(t, DUR - .2, DUR)), 5)

def one(job):
    fps, i, raw_dir, dst, words = job
    img = compose(raw_dir, fps, i)
    if words: overlays(img, raw_dir, fps, i / fps)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    words = "--khong-chu" not in sys.argv
    jobs = [(fps, int(f[:-4]), raw, os.path.join(out, f[:-4] + ".jpg"), words)
            for f in sorted(os.listdir(raw)) if f[0].isdigit() and f.endswith(".png")]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
