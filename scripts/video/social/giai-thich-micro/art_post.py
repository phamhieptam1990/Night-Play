#!/usr/bin/env python3
"""Ghép ảnh kênh: nền vẽ bằng numpy (đêm, hố đen, sao) + lớp 3D + quầng sáng + chữ. Kèm tờ kiểm (tròn, 48px, vùng an toàn)."""
import os, sys, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import paths

RAW = os.path.join(paths.WORK, "art")
F = lambda name, size: ImageFont.truetype(os.path.join(paths.FONTS, name), size)
arr = lambda im: np.asarray(im, np.float32)

def grid(w, h):
    return np.mgrid[0:h, 0:w].astype(np.float32)

def night(w, h, base, glows):
    y, x = grid(w, h); bg = np.zeros((h, w, 3), np.float32) + np.array(base, np.float32)
    for cx, cy, rx, ry, col in glows:
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))[..., None] * np.array(col, np.float32)
    return bg

def screen(bg, light): return 255 - (255 - np.clip(bg, 0, 255)) * (255 - np.clip(light, 0, 255)) / 255

def specks(w, h, n, r0, r1, cols, seed, soft=.8, alpha=1.0):
    rng = random.Random(seed); layer = Image.new("RGB", (w, h)); d = ImageDraw.Draw(layer)
    for _ in range(n):
        x, y, r, k = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(r0, r1), rng.uniform(.25, 1) * alpha
        d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(int(c * k) for c in rng.choice(cols)))
    return arr(layer.filter(ImageFilter.GaussianBlur(soft)))

def place(bg, name, width, cx, cy, gain=1.0, shade=0.0, glow=1.0, fade_left=0.0):
    """Cộng sáng lớp 3D (nền đen) có tâm (cx, cy), rộng width; shade: làm tối nền phía sau để tách hình."""
    h, w = bg.shape[:2]
    src = Image.open(os.path.join(RAW, name + ".png")).convert("RGB")
    src = src.resize((width, round(src.height * width / src.width)), Image.LANCZOS)
    if fade_left:  # cẳng tay tan dần vào nền, không cụt ngang
        ramp = np.clip(np.arange(src.width, dtype=np.float32) / (src.width * fade_left), 0, 1) ** 1.5
        src = Image.fromarray((arr(src) * ramp[None, :, None]).astype(np.uint8))
    canvas = Image.new("RGB", (w, h)); canvas.paste(src, (cx - src.width // 2, cy - src.height // 2))
    fg = np.minimum(arr(canvas) * gain, 255)
    if shade:
        mask = Image.fromarray(((arr(canvas).max(2) > 14) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(width / 200))
        bg = bg * (1 - shade * arr(mask)[..., None] / 255)
    bright = Image.fromarray(np.clip((fg - 100) * 1.35, 0, 255).astype(np.uint8))
    k = width / 1600
    halo = sum(arr(bright.filter(ImageFilter.GaussianBlur(r * k + 1))) * s for r, s in ((8, .4), (32, .32), (90, .24)))
    return screen(bg, fg + halo * glow)

def save(a, path, q=94):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(path, quality=q, subsampling=0)

def words(a, items):
    """items = [(chữ, phông, cỡ, màu, x giữa, y trên)] – có bóng mềm."""
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    shadow = Image.new("L", img.size, 0); sd = ImageDraw.Draw(shadow)
    for s, font, size, col, cx, y in items:
        f = F(font, size); sd.text((cx - sd.textlength(s, font=f) / 2, y + size * .05), s, font=f, fill=255, stroke_width=6, stroke_fill=255)
    img.paste((3, 6, 18), (0, 0), shadow.filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(v * .7)))
    d = ImageDraw.Draw(img); boxes = []
    for s, font, size, col, cx, y in items:
        f = F(font, size); x = cx - d.textlength(s, font=f) / 2
        d.text((x, y), s, font=f, fill=col); boxes.append(d.textbbox((x, y), s, font=f))
    return arr(img), boxes

def blackhole(bg, cx, cy, r, tilt=-.20):
    """Hố đen: lõi đen, vành photon, đĩa bồi tụ nghiêng (nửa trước đè lên lõi), cung thấu kính phía trên."""
    h, w = bg.shape[:2]; y, x = grid(w, h); dx, dy = x - cx, y - cy
    c, s = np.cos(tilt), np.sin(tilt); u, v = dx * c + dy * s, -dx * s + dy * c
    d = np.hypot(dx, dy) / r
    rng = np.random.default_rng(5)
    def streak(rad, ang):
        out = 0
        for i in range(5):
            out = out + np.sin(rad * rng.uniform(9, 34) + ang * rng.integers(1, 5) + rng.uniform(0, 6)) / 5
        return np.clip(.72 + .8 * out, 0, 1.3)
    def disk(mask):
        q = np.hypot(u, v / .24) / r; band = np.clip((q - 1.18) / .12, 0, 1) * np.exp(-np.clip(q - 1.3, 0, None) / .55)
        tex = streak(q, np.arctan2(v / .24, u)); side = 1.0 - .35 * np.clip(u / (2 * r), -1, 1)
        return (band * tex * side * mask)[..., None]
    gold, white = np.array([255, 150, 45], np.float32), np.array([255, 232, 190], np.float32)
    col = lambda i: np.minimum(i * gold * 1.25 + np.clip(i - .45, 0, 1) * white * .9, 255)
    lens = np.exp(-((d - 1.22) / .16) ** 2) * (.45 + .55 * np.clip(-dy / r, 0, 1)) * streak(d * 2.4, np.arctan2(dy, dx) * .5)
    out = screen(bg, col(disk(v < 0))) ; out = screen(out, col(lens[..., None]))
    core = np.clip((1.04 - d) / .05, 0, 1)[..., None]
    out = out * (1 - core) + np.array([2, 3, 9], np.float32) * core
    ringg = np.exp(-((d - 1.05) / .028) ** 2)[..., None]
    out = screen(out, ringg * white + np.exp(-((d - 1.08) / .16) ** 2)[..., None] * gold * .45)
    front = disk(v >= 0)
    return screen(out, col(front))

STARS = [(255, 255, 255), (170, 200, 255), (255, 214, 150)]
MICRO = [(120, 235, 170), (170, 140, 255)]

def micro_avatar():
    bg = night(1600, 1600, (12, 10, 34), [(800, 800, 620, 620, (6, 52, 48)), (300, 1350, 500, 500, (26, 6, 58))])
    bg = screen(bg, specks(1600, 1600, 150, 2, 6, MICRO, 3, 2, .7))
    a = place(bg, "cell", 1580, 800, 800, gain=1.08)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((800, 800), Image.LANCZOS)

def micro_cover(w, h, hand_w, hand_c, cluster=None, texts=()):
    bg = night(w, h, (11, 10, 32), [(hand_c[0], hand_c[1], w * .2, h * .42, (4, 46, 40)), (w * .9, h * .2, w * .22, h * .5, (30, 8, 62)),
                                    (w * .5, h * 1.05, w * .4, h * .5, (4, 30, 46))])
    bg = screen(bg, specks(w, h, w // 7, 1, 3.5, MICRO, 7, 1, .8) + specks(w, h, 40, 6, 20, MICRO, 8, 9, .2))
    if cluster: bg = place(bg, "cluster", cluster[0], cluster[1], cluster[2], gain=.95)
    bg = place(bg, "hand", hand_w, *hand_c, gain=1.1, fade_left=.34)
    return words(bg, list(texts))

def astro_avatar():
    bg = night(1600, 1600, (7, 12, 34), [(800, 760, 700, 700, (20, 20, 60))])
    bg = screen(bg, specks(1600, 1600, 420, 1, 3.4, STARS, 11, .7))
    bg = blackhole(bg, 800, 690, 430)
    a = place(bg, "astro", 1460, 800, 860, gain=1.12, shade=.62)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((800, 800), Image.LANCZOS)

def cosmos_cover(w, h, body_w, body_c, hole, texts):
    bg = night(w, h, (6, 11, 32), [(body_c[0], body_c[1], w * .22, h * .5, (30, 22, 52)), (w * .85, h * .15, w * .3, h * .5, (8, 26, 66))])
    bg = screen(bg, specks(w, h, w // 3, .7, 2.6, STARS, 21, .5) + specks(w, h, 26, 3, 7, STARS, 22, 3, .8))
    bg = blackhole(bg, *hole)
    bg = place(bg, "body", body_w, *body_c, gain=1.15, shade=.35, glow=.8)
    return words(bg, list(texts))

def safe_check(path, boxes, box):
    bad = [b for b in boxes if b[0] < box[0] or b[1] < box[1] or b[2] > box[2] or b[3] > box[3]]
    print(os.path.basename(path), "chữ trong vùng an toàn" if not bad else f"CHỮ RA NGOÀI {bad}")

def main():
    X, B = "Inter-ExtraBold.ttf", "Inter-SemiBold.ttf"
    M, C = os.path.join(paths.KENH, "glass-micro"), os.path.join(paths.KENH, "glass-cosmos")
    os.makedirs(M, exist_ok=True); os.makedirs(C, exist_ok=True)
    safe_yt, safe_fb = (507, 508, 2053, 931), (265, 0, 1375, 624)
    micro_avatar().save(M + "/avatar.jpg", quality=95, subsampling=0)
    astro_avatar().save(C + "/avatar.jpg", quality=95, subsampling=0)
    green, gold, white = (170, 255, 195), (255, 206, 130), (255, 255, 255)
    for path, (a, boxes), safe in (
        (M + "/bia-youtube.jpg", micro_cover(2560, 1440, 940, (740, 728), (520, 2270, 330),
            [("Glass Micro 3D", X, 112, white, 1590, 612), ("The tiny world on you and inside you", B, 46, green, 1590, 772)]), safe_yt),
        (M + "/bia-facebook.jpg", micro_cover(1640, 624, 660, (170, 330), (420, 1500, 300),
            [("Glass Micro 3D", X, 100, white, 820, 215), ("The tiny world on you and inside you", B, 37, green, 820, 355)]), safe_fb),
        (C + "/bia-youtube.jpg", cosmos_cover(2560, 1440, 690, (800, 718), (2330, 230, 190),
            [("Glass Cosmos 3D", X, 112, white, 1550, 612), ("What would space do to you?", B, 54, gold, 1550, 772)]), safe_yt),
        (C + "/bia-facebook.jpg", cosmos_cover(1640, 624, 600, (195, 312), (1500, 170, 110),
            [("Glass Cosmos 3D", X, 96, white, 850, 218), ("What would space do to you?", B, 42, gold, 850, 355)]), safe_fb)):
        save(a, path); safe_check(path, boxes, safe); print(os.path.basename(path), os.path.getsize(path) // 1024, "KB")
    sheet(M, C)

def sheet(M, C):
    """Tờ kiểm: avatar cắt tròn + 48px; bìa thu nhỏ có khung an toàn; khung nhìn điện thoại (cắt giữa)."""
    s = Image.new("RGB", (1800, 1700), (128, 128, 128)); d = ImageDraw.Draw(s)
    for n, folder in enumerate((M, C)):
        x = n * 900; av = Image.open(folder + "/avatar.jpg")
        mask = Image.new("L", av.size, 0); ImageDraw.Draw(mask).ellipse((0, 0, 799, 799), fill=255)
        s.paste(av.resize((400, 400)), (x + 20, 20), mask.resize((400, 400)))
        s.paste(av.resize((48, 48), Image.LANCZOS), (x + 450, 40), mask.resize((48, 48), Image.LANCZOS))
        s.paste(av.resize((48, 48), Image.LANCZOS).resize((192, 192), Image.NEAREST), (x + 520, 40), mask.resize((192, 192)))
        yt = Image.open(folder + "/bia-youtube.jpg")
        full = yt.resize((860, 484), Image.LANCZOS); ImageDraw.Draw(full).rectangle([v * 860 / 2560 for v in (507, 508, 2053, 931)], outline=(255, 0, 0))
        s.paste(full, (x + 20, 440))
        s.paste(yt.crop((507, 508, 2053, 931)).resize((860, 235), Image.LANCZOS), (x + 20, 950))
        fb = Image.open(folder + "/bia-facebook.jpg")
        s.paste(fb.resize((860, 327), Image.LANCZOS), (x + 20, 1200))
        s.paste(fb.crop((265, 0, 1375, 624)).resize((284, 160), Image.LANCZOS), (x + 20, 1535))
        s.paste(yt.crop((507, 508, 2053, 931)).resize((390, 107), Image.LANCZOS), (x + 340, 1560))
    s.save(os.path.join(RAW, "kiem.jpg"), quality=90)

if __name__ == "__main__": main()
