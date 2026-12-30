#!/usr/bin/env python3
"""Hậu kỳ: nền (có trăng ban đêm), quầng sáng, chuyển cảnh lao xuyên; chữ và ô định vị ở overlay.py.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--khong-chu]"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, blur, dust = v1.W, v1.H, v1.blur, v1.dust
T, DUR = tl.T, tl.DUR

def base(top, mid, bot, lights):
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array(top), np.array(mid), np.array(bot)
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in lights:
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg * vig[..., None], 0, 255)

def moon(bg):
    """Trăng khuyết + quầng, góc trên trái (dưới dòng chữ nhỏ)."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.hypot(x - 170, y - 410); cut = np.hypot(x - 200, y - 392)
    disc = np.clip(58 - d, 0, 1.5) / 1.5 * np.clip((cut - 52) / 2.0, 0, 1)
    halo = np.exp(-(d / 190) ** 2)[..., None] * np.array((34, 52, 96), np.float32)
    return np.clip(bg + halo + disc[..., None] * np.array((150, 170, 215), np.float32), 0, 255)

BGS = {"face": base((7, 17, 46), (11, 32, 70), (5, 10, 28), ((600, 640, 560, 600, (10, 28, 52)), (80, 300, 420, 460, (20, 10, 46)))),
       "follicle": base((9, 24, 58), (10, 24, 56), (6, 10, 28), ((540, 760, 560, 620, (8, 18, 40)),)),
       "night": base((3, 6, 24), (6, 11, 36), (2, 4, 16), ((200, 560, 560, 420, (10, 22, 52)),)),
       "mother": base((14, 18, 54), (22, 30, 72), (8, 10, 30), ((560, 720, 540, 560, (34, 20, 44)), (120, 300, 420, 420, (8, 26, 40))))}
MOON = moon(BGS["night"])
_y, _x = np.mgrid[0:H, 0:W].astype(np.float32)
MOONLIT = (1.16 - .50 * np.clip((_x / W * .7 + _y / H * .6 - .25), 0, 1))[..., None]   # trăng chiếu từ trên trái
del _x, _y
FAR, NEAR = dust(30, 7, 22, 30, 9, 7), dust(110, 1, 3, 100, 1, 8)

def light(path, t, under=True, name=None):
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(img, np.float32); name = name or tl.scene_of(t)
    bright = Image.fromarray(np.clip((fg - 135) * 1.4, 0, 255).astype(np.uint8))
    k = .8
    out = np.minimum(fg * 1.04 + (blur(bright, 8, 2) * .28 + blur(bright, 28, 4) * .20 + blur(bright, 90, 8) * .14) * k, 255)
    if under:   # dịu phần nằm sau phụ đề
        y = np.clip((np.arange(H) - 1190) / 170, 0, 1)
        out = out * (1 - .34 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    p = t / DUR * 6.2832
    if name == "night": out = out * MOONLIT
    back = BGS[name]
    if name == "night": back = back + (MOON - back) * (1 - tl.ramp(t, tl.C[17] - .6, tl.C[17]))   # trăng nhường chỗ cho con ve
    bg = back + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    return np.clip(255 - (255 - np.minimum(bg, 255)) * (255 - out) / 255, 0, 255).astype(np.uint8)

def zoom(a, k, cy=800):
    if k <= 1.001: return Image.fromarray(a)
    w, h = W / k, H / k
    x0, y0 = (W - w) / 2, cy - cy / k
    return Image.fromarray(a).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))

FLASH = ((tl.CUT1, (70, 130, 210)), (tl.CUT2, (50, 70, 150)), (tl.CUT3, (110, 100, 170)), (tl.CUT4, (80, 110, 180)))
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
RAD = np.sqrt((XX - 540) ** 2 + (YY - 820) ** 2)

def compose(raw_dir, fps, i):
    """Khung đã có nền. Quanh mỗi mốc cắt: lao xuyên qua lớp kính (nhoè theo tia, gợn sáng), vẫn thấy hình."""
    t = i / fps
    cur = light(os.path.join(raw_dir, f"{i:05d}.png"), t)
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

def one(job):
    fps, i, raw_dir, dst, words = job
    img = compose(raw_dir, fps, i)
    if words:
        import overlay
        overlay.draw(img, raw_dir, fps, i / fps)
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
