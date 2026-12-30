"""Ghép khung 3D (cộng sáng trên nền đen) lên nền xanh đêm + quầng sáng. Dùng cho ảnh tĩnh và hoạt hình mọi cỡ.
python comp.py [id...] -> still/<id>.jpg"""
import json, os, sys, random, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import paths, screens

W, H = paths.W, paths.H
_base = {}

def base(w=W, h=H):
    if (w, h) in _base: return _base[w, h]
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    top, mid, bot = np.array([8, 26, 52]), np.array([9, 40, 66]), np.array([5, 14, 34])
    v = (y / H)[..., None]
    bg = np.where(v < .48, top + (mid - top) * (v / .48), mid + (bot - mid) * ((v - .48) / .52)).astype(np.float32)
    for cx, cy, rx, ry, col in ((960, 500, 700, 520, (7, 40, 50)), (120, 130, 520, 380, (13, 18, 50)),
                                (1820, 960, 620, 420, (20, 14, 46))):
        bg += np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    rng = random.Random(7)
    for n, r0, r1, al, soft in ((40, 7, 24, 30, 9), (190, 1, 3, 105, 1)):
        layer = Image.new("RGB", (W, H)); d = ImageDraw.Draw(layer)
        for _ in range(n):
            px, py, r = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(r0, r1); k = rng.uniform(.35, 1) * al / 255
            d.ellipse((px - r, py - r, px + r, py + r), fill=(int(90 * k), int(215 * k), int(235 * k)))
        bg += np.asarray(layer.filter(ImageFilter.GaussianBlur(soft)), np.float32)
    vig = 1 - .36 * np.clip((((x - 960) / 1250) ** 2 + ((y - 500) / 800) ** 2) - .3, 0, 1)
    bg = np.clip(bg, 0, 255)
    if (w, h) != (W, H):
        bg = np.asarray(Image.fromarray(bg.astype(np.uint8)).resize((w, h), Image.LANCZOS), np.float32)
        vig = np.asarray(Image.fromarray(vig.astype(np.float32), "F").resize((w, h), Image.BILINEAR))
    _base[w, h] = (bg, vig[..., None])
    return _base[w, h]

def blur(img, r, down):
    w, h = img.size
    s = img.resize((w // down, h // down), Image.BILINEAR).filter(ImageFilter.GaussianBlur(r * w / W / down))
    return np.asarray(s.resize((w, h), Image.BILINEAR), np.float32)

_words = None
def word_wall(w, h):
    """Bức tường chữ mờ sau bàn tay: cho thấy chỉ vùng quanh ngón cái là đọc được."""
    global _words
    if _words is None or _words.shape[1] != w:
        sharp = screens.thumb_wall().resize((w, h), Image.LANCZOS)
        a = np.asarray(sharp, np.float32) - np.array((16, 22, 36), np.float32)
        _words = np.clip(a, 0, 255)
    return _words

def thumb_ring(mask, tip, s):
    """(tâm x, tâm y, bán kính) của vòng có đường kính đúng bằng bề ngang ngón cái, đặt ở đầu ngón."""
    x, y = int(tip[0] * s), int(tip[1] * s); widths, mids = [], []
    for yy in range(y - int(14 * s), y + int(30 * s), max(1, int(4 * s))):
        row = mask[min(max(yy, 0), mask.shape[0] - 1)]
        if not row[x]: continue
        a = x - int(np.argmin(row[x::-1])) + 1; b = x + int(np.argmin(row[x:]))
        widths.append(b - a); mids.append((a + b) / 2)
    R = float(np.median(widths)) / 2 if widths else 60 * s
    cx = float(np.median(mids)) if mids else float(x)
    col = mask[:, int(cx)]
    top = int(np.argmax(col)) if col.any() else y
    return cx, top - R * .12, R

def compose(fg_img, name, pts):
    """fg_img: PIL RGBA/RGB từ Blender; pts: toạ độ theo khung 1920x1080. -> PIL RGB cùng cỡ."""
    w, h = fg_img.size; s = w / W
    bg, vig = base(w, h)
    fg = np.asarray(fg_img.convert("RGB"), np.float32)
    bright = Image.fromarray(np.clip((fg - 122) * 1.4, 0, 255).astype(np.uint8))
    light = np.minimum(fg * 1.03 + blur(bright, 7, 2) * .30 + blur(bright, 26, 4) * .22 + blur(bright, 80, 8) * .16, 255)
    solid = ring = None
    if name == "d":                                               # chữ nằm SAU bàn tay
        solid = Image.fromarray(((fg.max(2) > 14) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2 * s))
        ring = thumb_ring(np.asarray(solid) > 127, pts["thumb"], s)
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        inside = np.clip((ring[2] - np.hypot(x - ring[0], y - ring[1])) / (6 * s), 0, 1)
        gain = (.36 + .50 * inside) * (1 - np.asarray(solid, np.float32) / 255)
        bg = bg + word_wall(w, h) * gain[..., None] * (1 - inside[..., None])
        one_word = Image.new("L", (w, h), 0)                     # một từ nhỏ vừa lọt trong vòng, ngay trên đầu ngón
        font = screens.F("Inter-SemiBold.ttf", max(10, int(ring[2] * .56)))
        ImageDraw.Draw(one_word).text((ring[0], ring[1] - ring[2] * .42), "river", font=font, fill=235, anchor="mm")
        bg = bg + np.asarray(one_word, np.float32)[..., None] * (1 - np.asarray(solid, np.float32)[..., None] / 255)
    out = 255 - (255 - bg) * (255 - light) / 255
    if name.startswith("c") and name != "cones" and "fovea" in pts:      # hoàng điểm: quầng ấm mềm + lõm nhỏ
        fx, fy = pts["fovea"][0] * s, pts["fovea"][1] * s
        y, x = np.mgrid[0:h, 0:w].astype(np.float32); r = np.hypot(x - fx, y - fy)[..., None] / s
        out = out + np.exp(-(r / 120) ** 2) * np.array((70, 42, 8), np.float32) + np.exp(-(r / 16) ** 4) * 190
    if name == "g":                                               # xa thì chìm dần vào nền
        k = np.clip((520 * s - np.arange(h, dtype=np.float32)) / (520 * s), 0, 1)[:, None, None] * .8
        out = out * (1 - k) + bg * k
    img = Image.fromarray(np.clip(out * vig, 0, 255).astype(np.uint8))
    if ring:                                                      # nhoè tất cả, trừ vòng rộng đúng bằng ngón cái
        cx, cy, R = ring
        soft = img.filter(ImageFilter.GaussianBlur(7 * s))
        soft = Image.composite(img.filter(ImageFilter.GaussianBlur(2.2 * s)), soft, solid.filter(ImageFilter.GaussianBlur(2 * s)))
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        m = np.clip((R + 3 * s - np.hypot(x - cx, y - cy)) / (6 * s), 0, 1)
        img = Image.composite(img, soft, Image.fromarray((m * 255).astype(np.uint8)))
        d = ImageDraw.Draw(img, "RGBA")
        for i in range(0, 360, 20):
            d.arc((cx - R, cy - R, cx + R, cy + R), i, i + 13, fill=(255, 224, 150, 245), width=max(2, int(4 * s)))
    return img

def one(name):
    fg = Image.open(os.path.join(paths.STILL, name + ".png"))
    pts = json.load(open(os.path.join(paths.STILL, name + ".json")))["pts"]
    compose(fg, name, pts).save(os.path.join(paths.STILL, name + ".jpg"), quality=96, subsampling=0)

def main():
    for n in sys.argv[1:] or "abcdefghi": one(n)

if __name__ == "__main__": main()
