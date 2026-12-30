"""Hiệu ứng 2D của hậu kỳ: dòng khí uốn quanh người, người ngược sáng, chuyển cảnh lao xuyên."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

W, H = 1080, 1920

def streams(img, a, k, t, col=(176, 236, 232)):
    """Dòng khí từ dưới lên, tách ra hai bên người rồi khép lại phía trên."""
    if k <= .02: return img
    px, py, h = a["sx"] * W, a["sy"] * H, a["h"] * H
    soft, core = Image.new("L", (W // 2, H // 2)), Image.new("L", (W // 2, H // 2))
    rng = np.random.default_rng(5)
    for layer, n, width, gain, L in ((soft, 12, 17, 105, .55), (core, 18, 3, 190, .30)):
        d = ImageDraw.Draw(layer)
        for s in range(n):
            x0 = (rng.random() * 2 - 1) * h * .85
            ph, sp = rng.random(), .55 + rng.random() * .7
            head = 1.25 - ((t * sp + ph) % 1.0) * 2.5
            side = 1 if x0 >= 0 else -1
            prev = None
            for j in range(22):
                u = j / 21
                v = head + u * L * 1.5
                bulge = math.exp(-(v / .48) ** 2)
                x = x0 * (1 + .25 * v * v) + side * h * .34 * bulge + math.sin(v * 5 + s - t * 4) * h * .05
                p = ((px + x) / 2, (py + v * h * 1.15) / 2)
                if prev:
                    val = gain * math.sin(math.pi * u) ** .8
                    d.line([prev, p], fill=int(val), width=max(1, int(width * (1 - .5 * u))))
                prev = p
    m = ImageChops.add(soft.filter(ImageFilter.GaussianBlur(9)), core.filter(ImageFilter.GaussianBlur(1.3)))
    m = m.resize((W, H), Image.BILINEAR).point(lambda v: int(min(255, v * k)))
    return Image.composite(Image.new("RGB", (W, H), col), img, m)
def silhouette(img, fg_png, k):
    """Người ngược sáng: tô tối theo mặt nạ diễn viên (nửa phải của PNG lớp diễn viên), viền trắng-lam mảnh."""
    if k <= .02 or not os.path.exists(fg_png): return img
    g = Image.open(fg_png).convert("RGB"); w = g.width // 2
    m = g.crop((w, 0, g.width, g.height)).split()[0].resize((W, H), Image.BICUBIC)
    m = m.point(lambda v: min(255, int(v * 1.7))).filter(ImageFilter.GaussianBlur(1.0))
    out = Image.composite(Image.new("RGB", (W, H), (6, 18, 46)), img, m.point(lambda v: int(v * k)))
    rim = ImageChops.subtract(m, m.filter(ImageFilter.MinFilter(7))).filter(ImageFilter.GaussianBlur(1.2))
    return Image.composite(Image.new("RGB", (W, H), (205, 232, 255)), out, rim.point(lambda v: int(v * .75 * k)))

def _veil(seed):
    """Màn khí loang từ tâm ra (mặt nạ mềm)."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((240, 135), np.float32)
    for size, g in ((6, .55), (13, .3), (30, .15)):
        n = (rng.random((size * 16 // 9, size)) * 255).astype(np.uint8)
        acc += np.asarray(Image.fromarray(n).resize((135, 240), Image.BICUBIC), np.float32) * g
    return np.clip((acc - 105) / 75, 0, 1)

def _zoom(img, z):
    w, h = W / z, H / z
    return img.resize((W, H), Image.BILINEAR, box=((W - w) / 2, (H - h) / 2, (W + w) / 2, (H + h) / 2))

def _radial(img, s):
    if s <= .004: return img
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(6): acc += np.asarray(_zoom(img, 1 + s * i / 5), np.float32)
    return Image.fromarray((acc / 6 + .5).astype(np.uint8))

def dive(img, t, sh):
    """Quanh mỗi chỗ cắt: phóng nhoè vào giữa + màn khí mỏng lướt qua (không loá đặc, không chồng hai cảnh)."""
    cuts = ((sh.CUT3, (90, 150, 230), 1), (sh.CUT4, (60, 70, 100), 1), (sh.CUT5, (90, 130, 150), 1), (sh.CUT6, (70, 160, 160), 1),
            (sh.CUT7, (170, 60, 20), 1), (sh.CUT8, (255, 185, 70), 1), (sh.CUT9, (230, 140, 70), 1), (sh.CUT10, (80, 30, 90), 1),
            (sh.CUT11, (40, 90, 140), 1), (sh.CUT12, (60, 80, 130), -1), (sh.CUT2, (80, 120, 190), 1))
    for n, (c, col, way) in enumerate(cuts):
        d = t - c
        if not -.28 < d < .28: continue
        k = (1 - abs(d) / .28) ** 2
        if way > 0: z = 1 + .22 * k if d < 0 else 1 + .14 * k
        else: z = 1 + .10 * k
        out = _radial(_zoom(img, z), .10 * k)
        grow = 1 + (d + .28) * 2.2 * way
        v = _zoom(Image.fromarray((_veil(n + 3) * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR), max(1.0, grow))
        m = v.point(lambda x: int(x * .72 * k))
        return Image.composite(Image.new("RGB", (W, H), col), out, m)
    return img
