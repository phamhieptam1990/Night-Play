"""Hiệu ứng 2D: quầng tối mềm sau người, bóng phản chiếu trên mặt hồ, giọt mêtan tròn, màn chuyển cảnh mỏng."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import base

W, H = 1080, 1920

def _layers(fg_png):
    g = Image.open(fg_png).convert("RGB"); w = g.width // 2
    col = g.crop((0, 0, w, g.height)).resize((W, H), Image.BICUBIC)
    a = g.crop((w, 0, g.width, g.height)).split()[0].resize((W, H), Image.BICUBIC)
    return col, a

def backing(img, fg_png, k):
    """Tối nền ngay quanh người (không đụng vào người) để khối thủy tinh tách khỏi trời sáng."""
    _, a = _layers(fg_png)
    wide = a.resize((135, 240), Image.BILINEAR).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BICUBIC)
    halo = ImageChops.subtract(wide.point(lambda v: min(255, int(v * 1.6))), a).point(lambda v: int(v * k * .9))
    return Image.composite(Image.new("RGB", (W, H), (16, 6, 8)), img, halo)

def warm(img, fg_png, k):
    """Phần dưới bộ đồ toả ánh ấm (đồ giữ nhiệt): phủ cam tăng dần xuống dưới, lan nhẹ quanh người."""
    _, a = _layers(fg_png)
    y = np.clip((np.arange(H, dtype=np.float32) / H - .52) / .30, 0, 1)
    ramp = Image.fromarray((np.repeat((y * y * (3 - 2 * y))[:, None], W, 1) * 255).astype(np.uint8))
    wide = a.resize((135, 240), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6)).resize((W, H), Image.BICUBIC)
    m = ImageChops.multiply(ImageChops.lighter(a.point(lambda v: int(v * .75)), wide), ramp).point(lambda v: int(v * k))
    glow = ImageChops.screen(img, Image.new("RGB", (W, H), (205, 96, 24)))
    return Image.composite(glow, img, m)

def mirror(img, fg_png, water_y, t):
    col, a = _layers(fg_png)
    y0 = int(water_y * H)
    src = np.asarray(col, np.float32); al = np.asarray(a, np.float32) / 255
    out = np.asarray(img, np.float32).copy()
    ys = np.arange(y0, H)
    back = (y0 - (ys - y0) / .78 - 40).astype(int)             # bóng nén bớt theo phương đứng
    ok = back >= 0; ys, back = ys[ok], back[ok]
    for y, b in zip(ys, back):
        d = (y - y0) / H
        dx = int(round(math.sin(y * .11 + t * 4.2) * (2 + 26 * d) + math.sin(y * .037 - t * 2.6) * 20 * d))
        k = np.roll(al[b], dx)[:, None] * max(0.0, .62 - d * 1.3)
        refl = np.minimum(np.roll(src[b], dx, 0) * 1.1, 255) * np.array((.85, .66, .8), np.float32)
        out[y] = out[y] * (1 - k) + refl * k
    return Image.fromarray(out.astype(np.uint8))

def _drop(img, x, y, r, strength):
    """Một giọt tròn: thấu kính lật ảnh phía sau, mép tối mảnh, một đốm sáng. Không đuôi."""
    R = int(r) + 2
    box = (int(x) - R, int(y) - R, int(x) + R, int(y) + R)
    if box[0] < R or box[1] < R or box[2] > W - R or box[3] > H - R: return       # sát mép thì bỏ (thấu kính sẽ lấy phải vùng đen)
    S = 4 * R
    lens = img.crop((box[0] - R, box[1] - R, box[2] + R, box[3] + R)).transpose(Image.ROTATE_180).resize((S, S), Image.BILINEAR)
    lens = Image.blend(lens, Image.new("RGB", (S, S), (70, 196, 186)), .22)
    edge = Image.new("L", (S, S), 0); e = ImageDraw.Draw(edge)
    e.ellipse([2, 2, S - 3, S - 3], outline=205, width=max(3, S // 9))
    lens = Image.composite(Image.new("RGB", (S, S), (3, 40, 46)), lens, edge.filter(ImageFilter.GaussianBlur(S / 26)))
    glow = Image.new("L", (S, S), 0); g = ImageDraw.Draw(glow)
    g.chord([S * .18, S * .30, S * .82, S * .90], 20, 160, fill=230)
    lens = Image.composite(Image.new("RGB", (S, S), (196, 255, 244)), lens, glow.filter(ImageFilter.GaussianBlur(S / 16)))
    d = ImageDraw.Draw(lens)
    d.ellipse([S * .24, S * .18, S * .42, S * .33], fill=(255, 255, 255))
    mask = Image.new("L", (S, S), 0); ImageDraw.Draw(mask).ellipse([2, 2, S - 3, S - 3], fill=int(248 * strength))
    mask = mask.filter(ImageFilter.GaussianBlur(S / 90))
    size = (2 * R, 2 * R)
    img.paste(lens.resize(size, Image.LANCZOS), box[:2], mask.resize(size, Image.LANCZOS))

def rain(img, t, k):
    img = img.copy(); rng = np.random.default_rng(12)
    for i in range(58):
        x, y0, z = rng.random() * W, rng.random() * (H + 200), rng.random() ** 1.6
        if i % 11 == 0: z = .92 + .08 * rng.random()
        r = 7 + 40 * z ** 2
        y = (y0 + (70 + 190 * z) * t) % (H + 200) - 100          # rơi lững lờ
        x = x + math.sin(t * .9 + i) * 10
        if abs(x - W * .52) < 210 and abs(y - H * .43) < 230 and r > 20: continue      # chừa người
        _drop(img, x, y, r, k)
    return img

def dive(img, t):
    """Chỗ cắt: phóng rất nhẹ vào giữa + màn sương mỏng lướt qua (không nhoè toả tia, không chồng hai cảnh)."""
    cuts = ((base.CUT2, (190, 110, 50)), (base.CUT3, (190, 110, 50)), (base.CUT4, (150, 80, 30)), (base.CUT5, (150, 80, 30)),
            (base.CUT6, (110, 56, 26)), (base.CUT7, (80, 140, 180)), (base.CUT8, (90, 80, 140)), (base.CUT9, (110, 60, 100)),
            (base.CUT10, (50, 140, 135)), (base.CUT11, (100, 125, 135)), (base.CUT12, (100, 110, 130)), (base.CUT13, (150, 90, 50)))
    for n, (c, col) in enumerate(cuts):
        d = t - c
        if not -.2 < d < .2: continue
        k = (1 - abs(d) / .2) ** 2
        z = 1 + (.07 if d < 0 else .045) * k
        w, h = W / z, H / z
        out = img.resize((W, H), Image.BILINEAR, box=((W - w) / 2, (H - h) / 2, (W + w) / 2, (H + h) / 2))
        rng = np.random.default_rng(n + 3)
        acc = np.zeros((240, 135), np.float32)
        for size, g in ((4, .75), (9, .25)):
            nz = (rng.random((size * 16 // 9, size)) * 255).astype(np.uint8)
            acc += np.asarray(Image.fromarray(nz).resize((135, 240), Image.BICUBIC), np.float32) * g
        m = Image.fromarray((np.clip((acc - 70) / 140, 0, 1) * 255 * .42 * k).astype(np.uint8)).resize((W, H), Image.BILINEAR)
        return Image.composite(Image.new("RGB", (W, H), col), out, m)
    return img
