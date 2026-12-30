"""Hiệu ứng 2D cho hậu kỳ Video 9: nền từng bộ cảnh, bụi, quầng sỏi, bọt, hơi thở, vòng ho, nhoè lao xuyên."""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 1080, 1920
PALS = {"A": ((12, 34, 76), (3, 8, 24)), "B": ((44, 22, 66), (8, 6, 22)), "C": ((14, 40, 86), (3, 8, 24)),
        "D": ((48, 24, 66), (9, 6, 22)), "E": ((18, 32, 70), (4, 7, 22))}
_bg, _dust = {}, None

def bg(kind):
    if kind not in _bg:
        mid, edge = PALS[kind]
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.clip(np.hypot((x - 540) / 900, (y - 860) / 1150), 0, 1)[..., None]
        _bg[kind] = np.array(mid, np.float32) * (1 - r) + np.array(edge, np.float32) * r
    return _bg[kind]

def motes(t):
    global _dust
    if _dust is None:
        rr = np.random.RandomState(4); a = Image.new("L", (W, H), 0); d = ImageDraw.Draw(a)
        for _ in range(130):
            x, y, r = rr.rand() * W, rr.rand() * H, rr.rand() * 3 + 1
            d.ellipse((x - r, y - r, x + r, y + r), fill=int(20 + 60 * rr.rand()))
        _dust = np.asarray(a.filter(ImageFilter.GaussianBlur(2)), np.float32)[..., None]
    return np.roll(_dust, (int(-t * 26), int(14 * math.sin(t))), (0, 1))

def halo(out, x, y, rad, col, k):
    """Quầng mềm quanh điểm (cộng sáng nhẹ, rỗng ở giữa để không làm cháy vật)."""
    if k <= .01 or rad <= 2: return out
    x0, x1 = max(0, int(x - 2.6 * rad)), min(W, int(x + 2.6 * rad)); y0, y1 = max(0, int(y - 2.6 * rad)), min(H, int(y + 2.6 * rad))
    if x0 >= x1 or y0 >= y1: return out
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    d = np.hypot(xx - x, yy - y) / rad
    g = np.exp(-((d - 1.05) / .55) ** 2) * k
    g = np.where(d < .9, g * np.clip((d - .5) / .4, 0, 1), g)
    out[y0:y1, x0:x1] += g[..., None] * np.array(col, np.float32)
    return out

def layer(): return Image.new("RGBA", (W, H), (0, 0, 0, 0))

def paste(img, lay, blur=0):
    if blur: lay = lay.filter(ImageFilter.GaussianBlur(blur))
    img.paste(lay, (0, 0), lay)

def bubbles(img, x, y, k, t, n=12, spread=150):
    """Bọt tròn nổi lên từ chỗ viên sỏi (không đuôi)."""
    if k <= .02: return
    lay = layer(); d = ImageDraw.Draw(lay); rr = np.random.RandomState(9)
    for i in range(n):
        ph, a, r0 = rr.rand(), rr.rand() * 6.283, rr.rand()
        u = (t * .55 + ph) % 1.0
        px = x + math.cos(a) * spread * (.55 + u * .6) + 14 * math.sin(t * 3 + i)
        py = y + math.sin(a) * spread * .5 - u * spread * .9
        r = 7 + 15 * r0 * (1 - .3 * u); al = int(230 * k * math.sin(math.pi * u))
        if al <= 0: continue
        d.ellipse((px - r, py - r, px + r, py + r), outline=(206, 240, 255, al), width=3, fill=(160, 220, 255, al // 6))
        d.ellipse((px - r * .45, py - r * .5, px - r * .1, py - r * .15), fill=(255, 255, 255, al))
    paste(img, lay)

def puffs(img, x, y, dx, dy, t, k):
    """Hơi thở ám vàng lục: các cụm mờ mềm tan dần."""
    if k <= .02: return
    lay = layer(); d = ImageDraw.Draw(lay); rr = np.random.RandomState(17)
    for i in range(46):
        ph, side, sz = rr.rand(), rr.rand() - .5, rr.rand()
        u = (t * .62 + ph) % 1.0
        px = x + dx * u * 520 + side * 260 * u + 26 * math.sin(t * 2.2 + i)
        py = y + dy * u * 520 + side * 120 * u - 90 * u * u + 20 * math.cos(t * 1.7 + i)
        r = 20 + 66 * u * (.6 + sz); al = int(120 * k * math.sin(math.pi * u) ** .8 * (1 - .4 * u))
        d.ellipse((px - r, py - r * .75, px + r, py + r * .75), fill=(176, 214, 74, al))
    paste(img, lay, 20)

def shock(img, x, y, age, strength=1.0):
    """Vòng sóng của cơn ho."""
    if not 0 <= age < .5: return
    lay = layer(); d = ImageDraw.Draw(lay)
    for i in range(3):
        u = age / .5 - i * .14
        if u <= 0: continue
        r = 70 + 620 * u; al = int(200 * strength * (1 - u))
        for a0 in (-38, 142):
            d.arc((x - r, y - r, x + r, y + r), a0, a0 + 76, fill=(214, 244, 255, al), width=int(10 - 6 * u))
    paste(img, lay, 2)

def rush(a, k, cx=540, cy=900):
    """Nhoè theo hướng lao vào (chồng các bản phóng to dần); k 0..1."""
    if k <= .02: return a
    img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); acc = np.zeros_like(a)
    n = 7
    for i in range(n):
        s = 1 + .16 * k * i / (n - 1)
        acc += np.asarray(img.transform((W, H), Image.AFFINE, (1 / s, 0, cx - cx / s, 0, 1 / s, cy - cy / s),
                                        resample=Image.BILINEAR), np.float32)
    return acc / n
