#!/usr/bin/env python3
"""Hậu kỳ: nền, quầng sáng, ô định vị "đang ở đâu", nhãn, phụ đề đặt thấp.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--khong-chu]"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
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
    vig = 1 - .24 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg * vig[..., None], 0, 255)

NIGHT = base((8, 24, 60), (9, 34, 70), (11, 28, 66), ((540, 800, 600, 660, (5, 28, 52)), (540, 1620, 720, 430, (8, 46, 92)), (90, 300, 440, 440, (16, 14, 50))))
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(120, 1, 3, 100, 1, 8)

def light(path, t, under=True):
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(img, np.float32)
    bright = Image.fromarray(np.clip((fg - 125) * 1.4, 0, 255).astype(np.uint8))
    out = np.minimum(fg * 1.05 + blur(bright, 8, 2) * .30 + blur(bright, 28, 4) * .20 + blur(bright, 90, 8) * .14, 255)
    if under:   # dịu phần nằm sau phụ đề
        y = np.clip((np.arange(H) - 1190) / 170, 0, 1)
        out = out * (1 - .12 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    p = t / DUR * 6.2832
    bg = NIGHT + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    return np.clip(255 - (255 - np.minimum(bg, 255)) * (255 - out) / 255, 0, 255).astype(np.uint8)

def compose(raw_dir, fps, i):
    return Image.fromarray(light(os.path.join(raw_dir, f"{i:05d}.png"), i / fps))

def tag(img, s, p, word, col, at, alpha, size=42):
    """Nhãn: chữ ở vị trí cố định 'at' (tâm), vạch dẫn tới điểm 3D p."""
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    w = d.textlength(word, font=font); x, y = at
    px, py = tl.project(s["cam"], p)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    sy = y + (size * .75 if py > y else -size * .65)
    ld.line((x, sy, px, py), fill=(0, 10, 20, int(150 * alpha)), width=9)
    ld.line((x, sy, px, py), fill=(*col, int(235 * alpha)), width=4)
    ld.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*col, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    text(img, [(x - w / 2, y - size * .6, word, font, col)], alpha, 8)

def show(t, a, b, f=.22): return tl.ramp(t, a, a + f) * (1 - tl.ramp(t, b - f, b))

def trace(img, t):
    """Đường nhịp: phẳng khi 'cơ thể chờ nhịp tim', gợn sóng khi đĩa nhanh-chậm (chạy từ phải sang)."""
    a = show(t, C[11] + .1, C[15] + .75)
    if a <= .02: return
    y0, pts = 1190, []
    for x in range(70, 1011, 5):
        w = tl.wave(t - (1010 - x) / 520)
        pts.append((x, y0 - 85 * math.copysign(abs(w) ** 1.6, w)))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.line(pts, fill=(255, 90, 110, int(230 * a)), width=16, joint="curve")
    glow = glow.filter(ImageFilter.GaussianBlur(11)); img.paste(glow, (0, 0), glow)
    top = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(top)
    d.line(pts, fill=(255, 214, 220, int(255 * a)), width=5, joint="curve")
    x, y = pts[-1]; d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=(255, 240, 240, int(255 * a)))
    img.paste(top, (0, 0), top)

def labels(img, t, s):
    """Tối đa hai nhãn một lúc; điểm neo là toạ độ vật trong cảnh."""
    def L(x, y, z): 
        P = tl.PUMP; return (P[0] + x, P[1] + y, P[2] + z)
    tag(img, s, L(0, -.008, .016), "ONE SPINNING DISC", (255, 232, 170), (690, 1210), show(t, C[2] + .1, C[3] - .1))
    tag(img, s, L(.006, -.010, -.012), "NO SQUEEZING. NO VALVES.", (190, 232, 255), (540, 1240), show(t, C[4], C[5] - .1))
    tag(img, s, L(-.004, -.010, .017), "MAGNETS", (214, 196, 255), (300, 520), show(t, C[5] + .2, C[7] - .15))
    tag(img, s, L(-.006, -.019, -.004), "GAP: NO CONTACT", (255, 255, 255), (700, 1230), show(t, C[6], C[7] - .15))
    tag(img, s, (-.050, -.050, 1.300), "TO YOUR LUNGS", (150, 205, 255), (330, 470), show(t, C[8] - .1, C[9] - .15))
    tag(img, s, (.000, -.040, 1.425), "TO YOUR BODY", (255, 150, 135), (770, 520), show(t, C[10] - .2, C[11] - .15))
    trace(img, t)
    tag(img, s, L(0, -.014, .016), "FASTER…", (255, 214, 90), (300, 500), show(t, C[14] + .1, C[15] - .05, .12), 64)
    tag(img, s, L(0, -.014, .016), "SLOWER…", (150, 214, 255), (300, 500), show(t, C[15] + .05, C[15] + .78, .12), 64)
    tag(img, s, (2.950, -.014, 1.214), "PULSE", (255, 214, 150), (300, 1180), show(t, C[17] + .1, C[19] - .15), 52)
    tag(img, s, (.205, -.108, 1.105), "BATTERY OUTSIDE", (150, 255, 214), (760, 1230), show(t, C[19] + .4, C[21] - .1), 38)
    tag(img, s, (.020, -.075, 1.252), "DONOR HEART", (255, 180, 170), (790, 470), show(t, C[22] + .9, C[23] - .1), 48)
    a = show(t, C[21] - .02, C[22] - .08, .15)
    if a > .02:
        d = ImageDraw.Draw(img); n = str(int(round(1 + 104 * tl.ramp(t, C[21], C[21] + 1.2))))
        big, small = F("Inter-ExtraBold.ttf", 210), F("Inter-ExtraBold.ttf", 54)
        text(img, [((W - d.textlength(n, font=big)) / 2, 330, n, big, (255, 214, 90)),
                   ((W - d.textlength("DAYS", font=small)) / 2, 565, "DAYS", small, (255, 255, 255))], a, 12)

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def overlays(img, raw_dir, fps, t):
    s = tl.state(t)
    labels(img, t, s)
    note = F("Inter-SemiBold.ttf", 30)
    text(img, [(48, 290, "Illustration, not to scale", note, (205, 222, 245))], .85 * show(t, C[2], C[11]), 5)
    text(img, [(48, 290, "Educational animation, not medical advice", note, (214, 232, 240))],
         show(t, C[19], C[23]), 5)
    d = ImageDraw.Draw(img)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = show(t, DUR - 2.0, DUR - .05)
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Human 3D", font=brand), 290, "Glass Human 3D", brand, (150, 236, 255))], a, 5)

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
