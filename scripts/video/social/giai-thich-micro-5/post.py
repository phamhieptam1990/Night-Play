#!/usr/bin/env python3
"""Hậu kỳ: nền từng góc máy, tia nắng, hạt lơ lửng, quầng sáng, chuyển cảnh lao xuyên; chữ ở overlay.py.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--khong-chu]"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import paths, timeline as tl, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, blur, dust = v1.W, v1.H, v1.blur, v1.dust
DUR = tl.DUR
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)

def base(stops, lights=(), vig=.34):
    v = YY / H
    bg = np.dstack([np.interp(v, [s for s, _ in stops], [c[i] for _, c in stops]) for i in range(3)]).astype(np.float32)
    for cx, cy, rx, ry, col in lights:
        bg += np.exp(-(((XX - cx) / rx) ** 2 + ((YY - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    k = 1 - vig * np.clip((((XX - 540) / 760) ** 2 + ((YY - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg * k[..., None], 0, 255).astype(np.float32)

EYE = base([(0, (6, 9, 34)), (.45, (16, 26, 70)), (1, (4, 6, 22))], ((900, 420, 420, 520, (30, 30, 80)),
                                                                     (120, 1500, 500, 500, (30, 8, 50))))
BG = {"eye": EYE,
      "glide": base([(0, (22, 8, 48)), (.45, (44, 18, 78)), (1, (8, 4, 24))], ((860, 520, 480, 560, (70, 30, 80)),)),
      "line": base([(0, (2, 20, 24)), (.3, (8, 62, 58)), (1, (2, 12, 18))], ((540, 420, 420, 260, (40, 110, 80)),)),
      "everest": base([(0, (24, 42, 108)), (.28, (84, 92, 168)), (.50, (236, 150, 150)), (.66, (255, 196, 130)), (1, (70, 62, 110))],
                      ((880, 960, 420, 300, (60, 45, 10)),), .25),
      "mangrove": base([(0, (170, 240, 214)), (.16, (44, 170, 160)), (.5, (8, 86, 92)), (1, (6, 30, 36))],
                       ((620, 0, 520, 420, (60, 60, 20)),), .30),
      "lone": base([(0, (1, 3, 10)), (.5, (3, 9, 22)), (1, (1, 2, 8))]),
      "city": base([(0, (10, 8, 40)), (.20, (46, 22, 84)), (.36, (12, 14, 52)), (1, (2, 4, 18))],
                   ((540, 340, 640, 220, (60, 24, 70)),), .3)}
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(130, 1, 3, 120, 1, 8)

def rays(t):
    """Tia nắng xuyên nước từ trên mặt."""
    s = 4; im = Image.new("L", (W // s, H // s), 0); d = ImageDraw.Draw(im)
    for i, (x, w, a) in enumerate(((60, 90, 60), (330, 50, 95), (520, 130, 70), (760, 40, 110), (900, 90, 75), (1080, 60, 60))):
        dx = 60 * math.sin(t * .5 + i * 1.7)
        k = .75 + .25 * math.sin(t * 1.3 + i * 2.1)
        d.polygon([((x + dx) / s, -20), ((x + dx + w * .5) / s, -20), ((x + dx - 330 + w * 1.9) / s, 1500 / s),
                   ((x + dx - 330) / s, 1500 / s)], fill=int(a * k))
    im = im.filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BILINEAR)
    m = np.asarray(im, np.float32) / 255 * np.clip(1 - YY / 1550, 0, 1)
    return m[..., None] * np.array((190, 255, 205), np.float32)

def screen(a, b): return 255 - (255 - np.minimum(a, 255)) * (255 - np.minimum(b, 255)) / 255

def light(path, t, under=True):
    img = Image.open(path).convert("RGBA")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    a = np.asarray(img, np.float32); fg, al = a[..., :3], a[..., 3:] / 255
    s = tl.state(t); name = s["scene"]
    p = t / DUR * 6.2832
    far = np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1))
    near = np.roll(NEAR, (int(150 * math.sin(p * 2)), int(80 * math.cos(p * 2))), (0, 1))
    k = {"everest": .12, "city": .5, "eye": .7}.get(name, 1.0)
    bg = screen(BG[name], far * k)
    out = fg * al + bg * (1 - al)
    if name == "mangrove": out = screen(out, rays(t))
    thr, amt = {"everest": (205, .55), "city": (150, .75), "eye": (165, .75), "mangrove": (170, .8)}.get(name, (135, .8))
    if s["shot"] == "back": amt *= .25 + .75 * tl.ramp(t, tl.C[25], tl.C[27])
    bright = Image.fromarray(np.clip((out - thr) * 1.5, 0, 255).astype(np.uint8))
    out = out * 1.02 + (blur(bright, 8, 2) * .28 + blur(bright, 28, 4) * .22 + blur(bright, 90, 8) * .16) * amt
    out = screen(np.minimum(out, 255), near * k)
    if under:   # dịu phần nằm sau phụ đề
        y = np.clip((np.arange(H) - 1180) / 190, 0, 1)
        out = out * (1 - .36 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    return np.clip(out, 0, 255).astype(np.uint8)

def zoom(a, k, cy=800):
    if k <= 1.001: return Image.fromarray(a)
    w, h = W / k, H / k
    x0, y0 = (W - w) / 2, cy - cy / k
    return Image.fromarray(a).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))

# mốc đổi cảnh -> màu gợn (lao xuyên); đổi góc trong cùng cảnh thì cắt thẳng
FLASH = [(tl.SHOTS[i][2], {"glide": (150, 120, 220), "line": (60, 160, 140), "everest": (255, 200, 170),
                           "mangrove": (110, 220, 200), "city": (120, 110, 210), "eye": (110, 150, 230)}[tl.SHOTS[i][1]])
         for i in range(1, len(tl.SHOTS)) if tl.SHOTS[i][1] != tl.SHOTS[i - 1][1] and tl.SHOTS[i][1] != "lone"]
RAD = np.sqrt((XX - 540) ** 2 + (YY - 820) ** 2)

def soft_iris(a, t):
    """eyeB: giữ nét mi và sợi, nhoè riêng con ngươi (mặt nạ mềm quanh mống mắt)."""
    c = tl.state(t)["cam"]
    cx, cy = tl.project(c, (.05, -.06, -.04)); ex, _ = tl.project(c, (.50, -.02, -.04))
    r = abs(ex - cx) * 1.12
    k = np.clip((1.45 - np.hypot(XX - cx, (YY - cy) * 1.12) / r) / .55, 0, 1) * tl.ramp(t, tl.C[2] - .05, tl.C[2] + .5)
    soft = np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(13)), np.float32)
    return np.clip(a + (soft - a) * k[..., None], 0, 255).astype(np.uint8)

def compose(raw_dir, fps, i):
    t = i / fps
    cur = light(os.path.join(raw_dir, f"{i:05d}.png"), t)
    if tl.state(t)["shot"] == "eyeB": cur = soft_iris(cur, t)
    for cut, col in FLASH:
        d = t - cut; half = .2
        if abs(d) >= half: continue
        k = tl.ss(1 - abs(d) / half)
        z = 1 + (.8 if d < 0 else .25) * k * k
        acc = sum(np.asarray(zoom(cur, z * (1 + .045 * k * n)), np.float32) for n in range(5)) / 5
        a = (.10 * k + .12 * k * np.clip(RAD / 900, 0, 1))[..., None]
        acc = acc * (1 - a) + np.array(col, np.float32) * a
        return Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8))
    return Image.fromarray(cur)

def one(job):
    fps, i, raw_dir, dst, words = job
    img = compose(raw_dir, fps, i)
    if words:
        import overlay
        overlay.draw(img, i / fps)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    words = "--khong-chu" not in sys.argv
    jobs = [(fps, int(f[:-4]), raw, os.path.join(out, f[:-4] + ".jpg"), words)
            for f in sorted(os.listdir(raw)) if f[0].isdigit() and f.endswith(".png")
            and not os.path.exists(os.path.join(out, f[:-4] + ".jpg"))]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
