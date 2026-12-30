"""Hiệu ứng 2D của hậu kỳ: vệt khí mảnh sau người rơi (cảnh đầu/cuối), chuyển cảnh lao xuyên qua màn khí."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

W, H = 1080, 1920

def wake(img, a, k, t):
    """Vệt khí lam nhạt từ lưng người kéo ra xa hành tinh (hướng ngược tâm hành tinh)."""
    if k <= .02: return img
    px, py, h = a["sx"] * W, a["sy"] * H, a["h"] * H
    dx, dy = px - a["holeX"] * W, py - a["holeY"] * H
    n = math.hypot(dx, dy) or 1; dx, dy = dx / n, dy / n
    soft, core = Image.new("L", (W // 2, H // 2)), Image.new("L", (W // 2, H // 2))
    for layer, strands, width, amp, gain in ((soft, 5, .11, .16, 130), (core, 4, .016, .10, 190)):
        d = ImageDraw.Draw(layer)
        for s in range(strands):
            off = (s - (strands - 1) / 2) * .075 * h
            prev = None
            for j in range(27):
                u = j / 26
                r = h * (.28 + 2.6 * u)
                sway = off * (1 + 1.2 * u) + math.sin(u * 7 + s * 2.1 - t * 3.0) * amp * h * u * .5
                p = ((px + dx * r - dy * sway) / 2, (py + dy * r + dx * sway) / 2)
                if prev:
                    v = gain * (1 - u) ** 1.5 * min(1, u * 6 + .25)
                    d.line([prev, p], fill=int(v), width=max(1, int(h * width * (1 - .5 * u) / 2)))
                prev = p
    m = ImageChops.add(soft.filter(ImageFilter.GaussianBlur(h * .035)), core.filter(ImageFilter.GaussianBlur(2.2)))
    m = m.resize((W, H), Image.BILINEAR).point(lambda v: int(v * .85 * k))
    return Image.composite(Image.new("RGB", (W, H), (158, 204, 255)), img, m)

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
    cuts = ((sh.CUT2, (232, 220, 200), 1), (sh.CUT3, (225, 220, 214), 1), (sh.CUT4, (220, 160, 100), 1),
            (sh.CUT5, (120, 70, 40), 1), (sh.CUT5B, (130, 72, 38), 1), (sh.CUT7B, (40, 90, 170), 1), (sh.CUT8, (210, 190, 160), 1), (sh.CUT9, (60, 80, 130), -1))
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
