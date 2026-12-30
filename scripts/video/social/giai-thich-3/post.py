#!/usr/bin/env python3
"""Hậu kỳ: nền đêm xanh, quầng sáng, chuyển cảnh tay <-> mạch, phụ đề đặt thấp, chữ góc.
  tts-server/.venv/bin/python post.py <fps> <thư mục raw (có hand/ vessel/)> <thư mục ra>"""
import os, sys, math
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
import paths, timeline, importlib.util

spec = importlib.util.spec_from_file_location("v1post", os.path.join(paths.SHARED, "post.py"))
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)
W, H, F, text, blur, wrap, dust = v1.W, v1.H, v1.F, v1.text, v1.blur, v1.wrap, v1.dust
T, DUR = timeline.T, timeline.DUR
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72

def base():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([8, 24, 60]), np.array([10, 32, 68]), np.array([7, 13, 34])
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in ((540, 740, 600, 660, (10, 26, 52)), (80, 260, 440, 440, (20, 12, 48)),
                                (1020, 1560, 560, 520, (38, 14, 22))):
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg, 0, 255), vig[..., None]

BG, VIG = base()
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(120, 1, 3, 90, 1, 8)

def load(path, zoom):
    img = Image.open(path).convert("RGB")
    if img.size != (W, H): img = img.resize((W, H), Image.BICUBIC)
    if abs(zoom - 1) > .002:  # phóng quanh điểm (540, 768) = chỗ máy nhắm
        cx, cy = 540, 768
        img = img.transform((W, H), Image.AFFINE, (1 / zoom, 0, cx - cx / zoom, 0, 1 / zoom, cy - cy / zoom), Image.BICUBIC)
    return np.asarray(img, np.float32)

def layers(raw, i, t):
    """Ảnh tiền cảnh: một cảnh, hoặc hai cảnh chồng mờ khi chuyển."""
    name = f"{i:05d}.png"
    IN, OUT = timeline.IN, timeline.OUT
    for a, b, src, dst in ((IN[0], IN[1], "hand", "vessel"), (OUT[0], OUT[1], "vessel", "hand")):
        if a <= t < b:
            k = timeline.ramp(t, a, b)
            out_img = load(os.path.join(raw, src, name), 1 + .9 * k * k if src == "hand" else 1 + .35 * k)
            in_img = load(os.path.join(raw, dst, name), 1.3 - .3 * k if dst == "vessel" else 1 + .45 * (1 - k) ** 2)
            flash = 1 + .25 * math.sin(3.14159 * k)
            return np.minimum((out_img * (1 - k) + in_img * k) * flash, 255)
    clip = "hand" if (t < IN[0] or t >= OUT[1]) else "vessel"
    return load(os.path.join(raw, clip, name), 1.0)

def compose(raw, i, t):
    fg = layers(raw, i, t).astype(np.float32)
    bright = Image.fromarray(np.clip((fg - 140) * 1.4, 0, 255).astype(np.uint8))
    light = np.minimum(fg * 1.0 + blur(bright, 8, 2) * .28 + blur(bright, 28, 4) * .2 + blur(bright, 90, 8) * .14, 255)
    p = t / DUR * 6.2832
    bg = BG + np.roll(FAR, (int(60 * math.sin(p)), int(40 * math.cos(p))), (0, 1)) \
        + np.roll(NEAR, (int(150 * math.sin(p)), int(80 * math.cos(p))), (0, 1))
    y = np.clip((np.arange(H) - 1160) / 170, 0, 1) * (1 - np.clip((np.arange(H) - 1520) / 200, 0, 1))
    light = light * (1 - .30 * y * y * (3 - 2 * y))[:, None, None].astype(np.float32)  # dịu nhẹ sau phụ đề
    out = 255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255
    return Image.fromarray(np.clip(out * VIG, 0, 255).astype(np.uint8))

def subtitle(t):
    c = T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def overlays(img, t):
    d = ImageDraw.Draw(img)
    note = F("Inter-SemiBold.ttf", 30)
    a = timeline.ramp(t, timeline.IN[1] - .2, timeline.IN[1] + .2) * (1 - timeline.ramp(t, timeline.OUT[0], timeline.OUT[0] + .3))
    text(img, [(48, 290, "Illustration, not to scale", note, (200, 224, 244))], .9 * a, 5)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    fade = 1 - timeline.ramp(t, DUR - .35, DUR - .05)
    a = timeline.ramp(t, DUR - 6.0, DUR - 5.6) * timeline.ramp(DUR - 2.1 - t, 0, .3)
    text(img, [(48, 332, "Educational animation, not medical advice", note, (214, 232, 240))], a, 5)
    a = timeline.ramp(t, DUR - 2.0, DUR - 1.7) * fade
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Human 3D", font=brand), 280, "Glass Human 3D", brand, (150, 236, 255))], a, 5)

def one(job):
    fps, i, raw, dst = job
    t = i / fps
    img = compose(raw, i, t); overlays(img, t)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    fps, raw, out = float(sys.argv[1]), sys.argv[2], sys.argv[3]
    os.makedirs(out, exist_ok=True)
    have = set()
    for clip in ("hand", "vessel"):
        d = os.path.join(raw, clip)
        if os.path.isdir(d): have |= {int(f[:-4]) for f in os.listdir(d) if f[0].isdigit() and f.endswith(".png")}
    jobs = [(fps, i, raw, os.path.join(out, f"{i:05d}.jpg")) for i in sorted(have)]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print("hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
