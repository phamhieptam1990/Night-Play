#!/usr/bin/env python3
"""Hậu kỳ từng khung: nền xanh đêm có chiều sâu, quầng sáng, phụ đề khớp giọng, chữ góc.
  tts-server/.venv/bin/python post.py <intro|body> <fps> <thư mục raw> <thư mục ra>"""
import json, os, sys, random
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
D = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d"
T = json.load(open(os.path.join(D, "b2", "timing.json")))
SUB_Y = 1180  # vùng an toàn Reels: 269 .. 1248
F = lambda name, size: ImageFont.truetype(os.path.join(D, "phong", name), size)

def base():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([9, 30, 56]), np.array([10, 46, 70]), np.array([6, 16, 36])
    v = (y / H)[..., None]
    bg = np.where(v < .42, top + (mid - top) * (v / .42), mid + (bot - mid) * ((v - .42) / .58)).astype(np.float32)
    for cx, cy, rx, ry, col in ((540, 720, 560, 640, (8, 46, 52)), (80, 260, 420, 420, (14, 20, 52)),
                                (1040, 1500, 520, 520, (4, 34, 46))):
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((x - 540) / 760) ** 2 + ((y - 800) / 1250) ** 2) - .25, 0, 1)
    return np.clip(bg, 0, 255), vig[..., None]

def dust(n, r0, r1, alpha, soft, seed):
    """Lớp bụi sáng cao gấp đôi để cuộn chậm, nối vòng được."""
    rng = random.Random(seed); layer = Image.new("RGB", (W, H)); d = ImageDraw.Draw(layer)
    for _ in range(n):
        px, py, r = rng.uniform(0, W), rng.uniform(30, H - 30), rng.uniform(r0, r1); k = rng.uniform(.35, 1) * alpha / 255
        d.ellipse((px - r, py - r, px + r, py + r), fill=(int(90 * k), int(225 * k), int(230 * k)))
    return np.asarray(layer.filter(ImageFilter.GaussianBlur(soft)), np.float32)

BG, VIG = base()
FAR, NEAR = dust(34, 7, 22, 34, 9, 7), dust(140, 1, 3, 115, 1, 8)

def blur(img, r, down):
    s = img.resize((W // down, H // down), Image.BILINEAR).filter(ImageFilter.GaussianBlur(r / down))
    return np.asarray(s.resize((W, H), Image.BILINEAR), np.float32)

def compose(raw, clock):
    fg_img = Image.open(raw).convert("RGB")
    if fg_img.size != (W, H): fg_img = fg_img.resize((W, H), Image.BICUBIC)
    fg = np.asarray(fg_img, np.float32)
    bright = Image.fromarray(np.clip((fg - 112) * 1.5, 0, 255).astype(np.uint8))
    light = np.minimum(fg * 1.06 + blur(bright, 8, 2) * .42 + blur(bright, 28, 4) * .30 + blur(bright, 90, 8) * .24, 255)
    bg = BG + np.roll(FAR, -int(clock * 9), 0) + np.roll(NEAR, -int(clock * 22), 0)
    out = 255 - (255 - np.minimum(bg, 255)) * (255 - light) / 255
    return Image.fromarray(np.clip(out * VIG, 0, 255).astype(np.uint8))

def wrap(d, s, font, mx=920):
    if d.textlength(s, font=font) <= mx: return [s]
    w = s.split()
    i = min(range(1, len(w)), key=lambda i: max(d.textlength(" ".join(w[:i]), font=font), d.textlength(" ".join(w[i:]), font=font)))
    return [" ".join(w[:i]), " ".join(w[i:])]

def text(img, items, alpha=1.0, blur_r=8):
    """items = [(x, y, chữ, phông, màu)] – chữ trắng có bóng, không hộp."""
    if alpha <= .01: return
    shadow = Image.new("L", (W, H), 0); sd = ImageDraw.Draw(shadow)
    for x, y, s, font, _ in items: sd.text((x, y + 3), s, font=font, fill=255, stroke_width=5, stroke_fill=255)
    box = shadow.getbbox()
    if not box: return
    box = (max(0, box[0] - 30), max(0, box[1] - 30), min(W, box[2] + 30), min(H, box[3] + 30))
    sh = shadow.crop(box).filter(ImageFilter.GaussianBlur(blur_r)).point(lambda v: int(v * .74 * alpha))
    img.paste((0, 6, 16), box, sh)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    for x, y, s, font, col in items:
        d.text((x, y), s, font=font, fill=(*col, int(255 * alpha)), stroke_width=1, stroke_fill=(2, 20, 34, int(220 * alpha)))
    img.paste(layer, (0, 0), layer)

def subtitle(clip, t):
    """(chữ, giây đã hiện) của cụm đang nói."""
    c = T[clip]["chunks"]
    for i, x in enumerate(c):
        nxt = c[i + 1]["start"] if i + 1 < len(c) else T[clip]["dur"]
        if x["start"] <= t < min(nxt, x["end"] + .45): return x["text"], t - x["start"]
    return None, 0

def overlays(img, clip, t):
    big = F("Inter-ExtraBold.ttf", 74); small = F("Inter-SemiBold.ttf", 28); note = F("Inter-SemiBold.ttf", 32)
    d = ImageDraw.Draw(img)
    text(img, [(48, 286, "Illustration", small, (160, 204, 216))], .9, 5)
    s, age = subtitle(clip, t)
    if s:
        s = s.rstrip(",")
        lines = wrap(d, s, big); y = SUB_Y - (len(lines) - 1) * 88
        k = 1.0 if clip == "intro" and t < .2 else min(1.0, (age + .001) / .10); lift = int((1 - k) * 14)
        text(img, [((W - d.textlength(l, font=big)) / 2, y + i * 88 + lift, l, big, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    if clip == "body":
        dur = T["body"]["dur"]
        a = min(1, max(0, (t - (dur - 5.2)) / .4))
        text(img, [(48, 330, "Educational animation, not medical advice", note, (214, 232, 240))], a, 5)
        a = min(1, max(0, (t - (dur - 2.0)) / .35))
        brand = F("Inter-ExtraBold.ttf", 36)
        text(img, [(W - 48 - d.textlength("Glass Human 3D", font=brand), 280, "Glass Human 3D", brand, (150, 255, 232))], a, 5)

def one(job):
    clip, fps, i, src, dst = job
    t = i / fps
    img = compose(src, t + (0 if clip == "intro" else T["intro"]["dur"]))
    overlays(img, clip, t)
    img.save(dst + ".part", "JPEG", quality=94, subsampling=0); os.replace(dst + ".part", dst)

def main():
    clip, fps, raw, out = sys.argv[1], float(sys.argv[2]), sys.argv[3], sys.argv[4]
    os.makedirs(out, exist_ok=True)
    jobs = [(clip, fps, int(f[:-4]), os.path.join(raw, f), os.path.join(out, f[:-4] + ".jpg"))
            for f in sorted(os.listdir(raw)) if f[0].isdigit() and f.endswith(".png")]
    with Pool(4) as p: p.map(one, jobs, chunksize=4)
    print(clip, "hậu kỳ", len(jobs), "khung")

if __name__ == "__main__": main()
