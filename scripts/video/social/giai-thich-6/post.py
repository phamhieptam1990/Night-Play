#!/usr/bin/env python3
"""Hậu kỳ: nền, quầng sáng, ô định vị "đang ở đâu", nhãn, phụ đề đặt thấp.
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

NIGHT = base((8, 24, 60), (9, 34, 70), (6, 12, 32), ((540, 800, 600, 660, (5, 28, 52)), (90, 300, 440, 440, (16, 14, 50))))
ROOM = base((5, 12, 34), (7, 18, 44), (5, 9, 26), ((120, 220, 520, 520, (16, 28, 60)),))
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(120, 1, 3, 100, 1, 8)

def light(path, t, under=True):
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(img, np.float32)
    bright = Image.fromarray(np.clip((fg - 125) * 1.4, 0, 255).astype(np.uint8))
    out = np.minimum(fg * 1.05 + blur(bright, 8, 2) * .30 + blur(bright, 28, 4) * .20 + blur(bright, 90, 8) * .14, 255)
    if under:   # dịu phần nằm sau phụ đề
        y = np.clip((np.arange(H) - 1190) / 170, 0, 1)
        out = out * (1 - .30 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)
    p = t / DUR * 6.2832
    room = tl.state(t)["room"]
    bg = NIGHT + (ROOM - NIGHT) * room + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) * (1 - .6 * room) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1)) * (1 - .6 * room)
    return np.clip(255 - (255 - np.minimum(bg, 255)) * (255 - out) / 255, 0, 255).astype(np.uint8)

def compose(raw_dir, fps, i):
    return Image.fromarray(light(os.path.join(raw_dir, f"{i:05d}.png"), i / fps))

def locator(img, raw_dir, fps, alpha, ring, where):
    """Ô tròn góc phải: người thủy tinh đang ngủ, vòng vàng chỉ chỗ đang xem."""
    if alpha <= .01: return
    src = os.path.join(raw_dir, "00000.png")
    if not os.path.exists(src): return
    s = tl.state(0.0)
    cx, cy = tl.project(s["cam"], (0, -.04, 1.43))
    full = Image.fromarray(light(src, 0.0, False))
    side = 900
    x0, y0 = cx - side / 2, cy - side * .50
    crop = full.crop((int(x0), int(y0), int(x0 + side), int(y0 + side)))
    R = 122; crop = crop.resize((2 * R, 2 * R), Image.LANCZOS)
    mask = Image.new("L", (8 * R, 8 * R), 0); ImageDraw.Draw(mask).ellipse((0, 0, 8 * R - 1, 8 * R - 1), fill=255)
    mask = mask.resize((2 * R, 2 * R), Image.LANCZOS).point(lambda v: int(v * alpha))
    x, y = W - 48 - 2 * R, 288
    img.paste(crop, (x, y), mask)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    d.ellipse((x, y, x + 2 * R, y + 2 * R), outline=(150, 236, 255, int(230 * alpha)), width=4)
    q = tl.project(s["cam"], ring)
    px, py = x + (q[0] - x0) * 2 * R / side, y + (q[1] - y0) * 2 * R / side
    d.ellipse((px - 30, py - 30, px + 30, py + 30), outline=(255, 214, 90, int(255 * alpha)), width=5)
    img.paste(layer, (0, 0), layer)
    font = F("Inter-ExtraBold.ttf", 30)
    for n, line in enumerate(where.split("\n")):
        w = ImageDraw.Draw(img).textlength(line, font=font)
        text(img, [(x + R - w / 2, y + 2 * R + 12 + n * 36, line, font, (255, 222, 130))], alpha, 5)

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

def blood_sensor():
    return (.0055, -.0330, 1.5600)

def labels(img, t, s):
    """Tối đa hai nhãn một lúc; điểm neo là toạ độ vật trong cảnh."""
    tag(img, s, (.006, -.038, 1.574), "BRAINSTEM", (255, 196, 130), (250, 1120), show(t, C[3] + 1.0, C[4] + 1.1))
    tag(img, s, (.004, -.014, 1.538), "PACEMAKER CELLS", (255, 224, 150), (330, 1200), show(t, C[4] + 1.2, C[6] - .1))
    tag(img, s, (.040, -.062, 1.350), "PHRENIC NERVES", (255, 232, 154), (760, 620), show(t, C[6] + .8, C[8] - .1))
    tag(img, s, (.070, -.040, 1.195 - .03 * s["breath"]), "DIAPHRAGM", (255, 170, 185), (870, 800), show(t, C[7] + .5, C[10] - .25))
    tag(img, s, (.012, -.0455, 1.540), "CARBON DIOXIDE", (255, 180, 140), (300, 620), show(t, C[12] + .1, C[14] + .7))
    tag(img, s, blood_sensor(), "SENSORS", (190, 255, 120), (850, 760), show(t, C[13] + .1, C[14] + .7))
    tag(img, s, (.070, -.050, 1.172 - .02 * s["breath"]), "STILL WORKING", (255, 214, 120), (770, 1220),
        show(t, C[21], C[22] + .2))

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
    locator(img, raw_dir, fps, show(t, C[3] + 1.1, C[6] + .2), (0, -.02, 1.575), "IN YOUR\nBRAINSTEM")
    locator(img, raw_dir, fps, show(t, C[11] - .1, C[15] - .2), (0, -.02, 1.565), "BY YOUR\nBRAINSTEM")
    note = F("Inter-SemiBold.ttf", 30)
    text(img, [(48, 290, "Illustration, not to scale", note, (205, 222, 245))], .85 * show(t, C[3] + 1.0, C[15] - .2), 5)
    text(img, [(48, 290, "Educational animation, not medical advice", note, (214, 232, 240))],
         show(t, C[15], C[22] + .5), 5)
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
