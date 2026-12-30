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

HOOKBG = base([(0, (40, 12, 30)), (.36, (26, 14, 52)), (.62, (8, 22, 70)), (1, (3, 8, 28))],
              ((120, 330, 620, 520, (84, 36, 6)), (980, 1180, 620, 560, (0, 36, 80))))
BG = {"hook": HOOKBG, "back": HOOKBG,
      "poison": base([(0, (38, 6, 48)), (.5, (70, 14, 76)), (1, (14, 3, 26))], ((780, 560, 500, 620, (50, 24, 90)),)),
      "waits": base([(0, (34, 14, 10)), (.45, (78, 34, 18)), (1, (14, 6, 8))], ((540, 760, 500, 720, (44, 22, 0)),)),
      "touch": base([(0, (6, 40, 56)), (.45, (10, 62, 80)), (1, (3, 14, 26))], ((200, 300, 520, 440, (20, 50, 40)),)),
      "fire": base([(0, (1, 4, 16)), (.45, (8, 16, 46)), (1, (1, 2, 10))], ((540, 820, 130, 900, (24, 40, 90)),), .4),
      "die": base([(0, (34, 60, 82)), (.5, (54, 90, 108)), (1, (10, 20, 32))], ((820, 420, 460, 420, (20, 34, 48)),)),
      "stab": base([(0, (2, 30, 30)), (.5, (8, 68, 60)), (1, (2, 14, 18))], ((520, 1050, 620, 420, (30, 14, 60)),)),
      "counter": base([(0, (60, 8, 36)), (.5, (44, 8, 52)), (1, (16, 3, 24))], ((540, 860, 420, 420, (50, 10, 60)),)),
      "family": base([(0, (3, 3, 8)), (.5, (10, 8, 16)), (1, (2, 2, 6))], ((800, 820, 360, 560, (52, 24, 4)),), .45),
      "cure": base([(0, (6, 32, 66)), (.45, (12, 56, 92)), (1, (4, 12, 32))], ((280, 620, 420, 560, (8, 40, 44)),)),
      "city": base([(0, (58, 26, 96)), (.20, (96, 40, 112)), (.34, (20, 18, 66)), (1, (3, 6, 24))],
                   ((540, 260, 720, 210, (80, 36, 50)),), .3),
      "body": base([(0, (10, 30, 92)), (.45, (22, 58, 128)), (1, (5, 10, 36))], ((540, 1000, 420, 520, (50, 22, 40)),))}
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(130, 1, 3, 120, 1, 8)

def glare(out, pts):
    """Loé sáng tại điểm đâm: lõi trắng, quầng màu, vài tia mảnh."""
    for x, y, k, r, col in pts:
        x0, x1, y0, y1 = max(0, int(x - r)), min(W, int(x + r)), max(0, int(y - r)), min(H, int(y + r))
        if x1 <= x0 or y1 <= y0: continue
        dx, dy = XX[y0:y1, x0:x1] - x, YY[y0:y1, x0:x1] - y
        d = np.hypot(dx, dy) / r; th = np.arctan2(dy, dx)
        core = np.exp(-(d / .075) ** 2); halo = np.exp(-(d / .26) ** 2) * .55
        rays = (np.abs(np.cos(th * 3 + .5)) ** 60 + .6 * np.abs(np.cos(th * 5 - .3)) ** 90) * np.exp(-d * 3.4)
        edge = np.clip((1 - d) * 3, 0, 1)
        add = (np.array(col, np.float32) * ((halo + rays) * edge)[..., None] + 255 * (core + rays * .4 * edge)[..., None]) * k
        out[y0:y1, x0:x1] = screen(out[y0:y1, x0:x1], np.minimum(add, 255))
    return out

def screen(a, b): return 255 - (255 - np.minimum(a, 255)) * (255 - np.minimum(b, 255)) / 255

def light(path, t, under=True):
    img = Image.open(path).convert("RGBA")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    a = np.asarray(img, np.float32); fg, al = a[..., :3], a[..., 3:] / 255
    s = tl.state(t); name = s["scene"]
    p = t / DUR * 6.2832
    far = np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1))
    near = np.roll(NEAR, (int(150 * math.sin(p * 2)), int(80 * math.cos(p * 2))), (0, 1))
    k = {"body": .5, "city": .4, "family": .5}.get(name, 1.0)
    bg = screen(BG[s["shot"] if s["shot"] in BG else name], far * k)
    out = fg * al + bg * (1 - al)
    thr, amt = {"city": (140, .8), "waits": (170, .65), "cure": (165, .65), "body": (135, .8)}.get(name, (145, .75))
    bright = Image.fromarray(np.clip((out - thr) * 1.5, 0, 255).astype(np.uint8))
    out = out * 1.02 + (blur(bright, 8, 2) * .28 + blur(bright, 28, 4) * .22 + blur(bright, 90, 8) * .16) * amt
    out = screen(np.minimum(out, 255), near * k)
    pts = []
    for q, kk, r, col in tl.flashes(s["shot"], t):
        x, y = tl.project(s["cam"], (q[0] + tl.OFF[name], q[1], q[2])); pts.append((x, y, kk, r, col))
    if pts: out = glare(np.ascontiguousarray(out), pts)
    if under:   # dịu phần nằm sau phụ đề
        y = np.clip((np.arange(H) - 1180) / 190, 0, 1)
        out = out * (1 - .36 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    return np.clip(out, 0, 255).astype(np.uint8)

def zoom(a, k, cy=800):
    if k <= 1.001: return Image.fromarray(a)
    w, h = W / k, H / k
    x0, y0 = (W - w) / 2, cy - cy / k
    return Image.fromarray(a).resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + w, y0 + h))

# mốc đổi cảnh -> màu gợn (lao xuyên)
COL = {"poison": (150, 80, 170), "waits": (210, 130, 70), "touch": (60, 150, 170), "fire": (90, 130, 220), "die": (100, 160, 190),
       "stab": (60, 170, 140), "counter": (170, 70, 160), "family": (70, 40, 30), "cure": (80, 160, 210), "city": (140, 90, 200),
       "body": (90, 130, 220), "back": (190, 110, 90)}
FLASH = [(tl.SHOTS[i][2], COL[tl.SHOTS[i][0]]) for i in range(1, len(tl.SHOTS))]
RAD = np.sqrt((XX - 540) ** 2 + (YY - 820) ** 2)

def compose(raw_dir, fps, i):
    t = i / fps
    cur = light(os.path.join(raw_dir, f"{i:05d}.png"), t)
    for cut, col in FLASH:
        d = t - cut; half = .14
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
