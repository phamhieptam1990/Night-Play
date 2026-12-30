#!/usr/bin/env python3
"""Hậu kỳ: nền đêm xanh - vàng ấm, quầng sáng, phụ đề đặt thấp, nhãn bám điểm 3D, chữ góc.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw> <thư mục ra> [--bia]"""
import os, sys, math, random
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import paths, timeline, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap, dust = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap, v1.dust
T, DUR, C = timeline.T, timeline.DUR, timeline.C
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72  # mép dưới dòng cuối của phụ đề

def base():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([8, 26, 62]), np.array([9, 40, 74]), np.array([7, 14, 36])
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in ((540, 760, 580, 640, (6, 34, 62)), (90, 260, 440, 440, (16, 14, 52)),
                                (1020, 1560, 560, 520, (34, 24, 10))):
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg, 0, 255), vig[..., None]

BG, VIG = base()
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(130, 1, 3, 110, 1, 8)

def under_text(fg, t):
    """Đoạn nhìn ngang đầu / cuối phim: giảm 40% độ sáng phần nằm sau phụ đề."""
    w = 1 - timeline.ramp(t, 3.6, 4.3) + timeline.ramp(t, DUR - 1.5, DUR - .5)
    if w < .01: return fg
    y = np.clip((np.arange(H) - 1180) / 150, 0, 1)
    return fg * (1 - .42 * min(1, w) * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)

def compose(raw, t):
    img = Image.open(raw).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    fg = under_text(np.asarray(img, np.float32), t)
    bright = Image.fromarray(np.clip((fg - 118) * 1.5, 0, 255).astype(np.uint8))
    light = np.minimum(fg * 1.06 + blur(bright, 8, 2) * .36 + blur(bright, 28, 4) * .26 + blur(bright, 90, 8) * .20, 255)
    p = t / DUR * 6.2832  # bụi trôi theo vòng tròn để khung cuối khớp khung đầu
    bg = BG + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    out = 255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255
    return Image.fromarray(np.clip(out * VIG, 0, 255).astype(np.uint8))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

LABEL_Y = 820  # hai nhãn ghim cố định, cùng độ cao

def on_tube(c, y, z):
    """Điểm trên trục ống (cho y3d) hiện đúng ở độ cao màn hình LABEL_Y."""
    lo, hi = 1.15, 1.55
    for _ in range(30):
        m = (lo + hi) / 2
        if timeline.project(c, (z, y, m))[1] > LABEL_Y: lo = m
        else: hi = m
    return timeline.project(c, (z, y, (lo + hi) / 2))[0]

def label(img, t, axis, word, col, side, alpha):
    """Nhãn ở vị trí cố định, vạch dẫn nằm ngang tới ống."""
    if alpha <= .01: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", 48)
    w = d.textlength(word, font=font); tx = 64 if side < 0 else W - 64 - w
    x = on_tube(timeline.cam(t), axis[1], axis[0])
    a, b = (tx + w + 16, x) if side < 0 else (x, tx - 16)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    if b - a > 20:
        ld.line((a, LABEL_Y, b, LABEL_Y), fill=(*col, int(230 * alpha)), width=4)
        ex = b if side < 0 else a
        ld.ellipse((ex - 9, LABEL_Y - 9, ex + 9, LABEL_Y + 9), fill=(*col, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    text(img, [(tx, LABEL_Y - 32, word, font, col)], alpha, 6)

def feel(img, t, level):
    """"Feel it move?": vòng sáng nhẹ quanh chỗ chạm và mũi tên nhỏ chỉ lên, đi theo chỗ nhô."""
    if level <= .01: return
    s = timeline.state(t); up = s["lift"] * .021
    x, y = timeline.project(s["cam"], (0, -.092, 1.438 + up))
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    x, y = x + 6, y - 14  # vòng nửa trên ôm chỗ nhô, không đè lên tay
    r = 40 + 5 * math.sin(t * 9)
    d.arc((x - r, y - r, x + r, y + r), 165, 345, fill=(255, 226, 140, int(230 * level)), width=7)
    ax, ay = x - 66, y - 46 - 6 * math.sin(t * 9)
    d.line((ax, ay + 40, ax, ay - 30), fill=(255, 226, 140, int(255 * level)), width=12)
    d.polygon([(ax - 25, ay - 22), (ax + 25, ay - 22), (ax, ay - 64)], fill=(255, 226, 140, int(255 * level)))
    glow = layer.filter(ImageFilter.GaussianBlur(9))
    img.paste(glow, (0, 0), glow); img.paste(layer, (0, 0), layer)

def overlays(img, t):
    d = ImageDraw.Draw(img)
    s = timeline.state(t)
    label(img, t, (-.0073, -.038), "LUNGS", (255, 208, 100), -1, s["lab_lung"])
    label(img, t, (0, .002), "STOMACH", (140, 196, 255), 1, s["lab_stom"])
    feel(img, t, s["feel"])
    note = F("Inter-SemiBold.ttf", 30)
    close = min(1, max(0, (.21 - s["cam"]["h"]) / .03))
    text(img, [(48, 290, "Illustration", note, (190, 222, 240))], .9 * close, 5)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = min(1, max(0, (t - (DUR - 6.0)) / .4)) * min(1, max(0, (DUR - 1.05 - t) / .3))  # tắt trước khi ngụm mới vào
    text(img, [(48, 330, "Educational animation, not medical advice", note, (214, 232, 240))], a, 5)
    a = min(1, max(0, (t - (DUR - 2.0)) / .3))
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Human 3D", font=brand), 280, "Glass Human 3D", brand, (150, 236, 255))], a, 5)

def one(job):
    fps, i, src, dst = job
    t = i / fps
    img = compose(src, t); overlays(img, t)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    jobs = [(fps, int(f[:-4]), os.path.join(raw, f), os.path.join(out, f[:-4] + ".jpg"))
            for f in sorted(os.listdir(raw)) if f[0].isdigit() and f.endswith(".png")]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
