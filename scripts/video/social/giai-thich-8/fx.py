"""Hiệu ứng 2D: nền từng cảnh, rừng thông mờ, tuyết rơi, hơi thở trắng, hơi nước bốc, vòng nhiệt."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import timeline as tl

W, H = 1080, 1920
YY, XX = np.mgrid[0:H // 4, 0:W // 4].astype(np.float32) * 4

def up(a): return np.asarray(Image.fromarray(a.astype(np.float32), "F").resize((W, H), Image.BILINEAR), np.float32)

def grad(top, mid, bot, lights):
    top, mid, bot = np.array(top, np.float32), np.array(mid, np.float32), np.array(bot, np.float32)
    v = (YY / H)[..., None]
    bg = np.where(v < .5, top + (mid - top) * (v / .5), mid + (bot - mid) * ((v - .5) / .5))
    for cx, cy, rx, ry, col in lights:
        bg = bg + np.exp(-(((XX - cx) / rx) ** 2 + ((YY - cy) / ry) ** 2) * 1.6)[..., None] * np.array(col, np.float32)
    vig = 1 - .34 * np.clip((((XX - 540) / 720) ** 2 + ((YY - 820) / 1150) ** 2) - .2, 0, 1)
    bg = bg * vig[..., None]
    return np.stack([up(bg[..., i]) for i in range(3)], -1)

PAL = {
    "snow": ((3, 9, 28), (12, 36, 74), (30, 66, 108), ((860, 330, 260, 260, (38, 62, 92)), (860, 330, 70, 70, (70, 92, 112)),
             (180, 1150, 520, 420, (6, 30, 56)))),
    "brain": ((8, 6, 30), (22, 18, 64), (8, 8, 30), ((600, 640, 520, 520, (20, 16, 50)),)),
    "hypo": ((26, 6, 46), (58, 18, 82), (14, 6, 34), ((540, 820, 480, 480, (48, 20, 40)), (120, 1500, 500, 380, (10, 30, 60)))),
    "cord": ((2, 22, 28), (6, 48, 54), (3, 16, 24), ((540, 760, 420, 760, (8, 34, 30)), (900, 300, 320, 320, (40, 30, 6)))),
    "pec": ((26, 3, 14), (58, 9, 26), (16, 2, 10), ((820, 560, 520, 520, (50, 18, 8)), (150, 1500, 500, 420, (20, 4, 30)))),
    "heat": ((34, 10, 8), (86, 32, 12), (24, 8, 8), ((540, 900, 560, 660, (60, 26, 4)),)),
    "chest": ((3, 18, 36), (10, 44, 66), (4, 12, 28), ((540, 760, 520, 640, (10, 30, 40)), (940, 1500, 420, 380, (30, 8, 10)))),
    "back": ((12, 10, 30), (34, 24, 56), (8, 8, 24), ((200, 700, 460, 640, (26, 22, 20)),)),
    "quiet": ((1, 1, 5), (3, 3, 10), (1, 1, 4), ()),
    "warm": ((20, 8, 30), (92, 36, 30), (38, 14, 22), ((540, 860, 560, 720, (84, 38, 4)), (540, 1500, 700, 420, (44, 18, 4)))),
    "fear": ((14, 2, 30), (40, 8, 62), (8, 2, 20), ((600, 900, 480, 520, (40, 4, 40)),)),
    "adrenal": ((8, 2, 22), (26, 8, 54), (10, 2, 22), ((540, 900, 420, 620, (28, 6, 46)), (540, 1600, 620, 380, (30, 14, 6)))),
}
LOOK_PAL = {"hook": "snow", "jaw": "snow", "side": "snow", "tonight": "snow", "brain": "brain", "dive": "hypo", "hypo": "hypo",
            "cord": "cord", "pec": "pec", "heat": "heat", "chest": "chest", "back": "back", "quiet": "quiet", "power": "snow",
            "glow": "warm", "fear": "fear", "adrenal": "adrenal"}
_cache = {}

def bg(name):
    if name not in _cache: _cache[name] = grad(*PAL[name])
    return _cache[name]

def pines(shift, seed, base, hmin, hmax, col, blurr, n):
    """Dải rừng thông mờ (RGBA), trôi nhẹ theo góc máy."""
    key = ("pine", seed)
    if key not in _cache:
        r = random.Random(seed); img = Image.new("RGBA", (W * 2, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
        for i in range(n):
            x = i * W * 2 / n + r.uniform(-30, 30); h = r.uniform(hmin, hmax); w = h * .22; y0 = base + r.uniform(-30, 30)
            for k in range(7):
                a = k / 7; top = y0 - h + a * h * .8; ww = w * (.25 + a * .9)
                d.polygon([(x, top - h * .09), (x - ww, top + h * .2), (x + ww, top + h * .2)], fill=(*col, 255))
        d.rectangle((0, base, W * 2, H), fill=(*col, 255))
        _cache[key] = img.filter(ImageFilter.GaussianBlur(blurr))
    x = int(shift) % W
    return _cache[key].crop((x, 0, x + W, H))

def forest(arr, az):
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    for p in (pines(az * 5, 3, 1300, 180, 400, (14, 36, 68), 12, 34), pines(az * 9 + 400, 9, 1560, 260, 520, (7, 20, 44), 8, 20)):
        img.paste(p, (0, 0), p)
    a = np.asarray(img, np.float32)
    k = np.clip((np.arange(H) - 1430) / 260, 0, 1)[:, None, None].astype(np.float32)     # nền tuyết dưới chân
    return a * (1 - k) + np.array((38, 74, 116), np.float32) * k

def sprite(r, soft):
    key = ("s", r, soft)
    if key not in _cache:
        s = int(r * 2 + soft * 4 + 4); im = Image.new("L", (s, s), 0); d = ImageDraw.Draw(im)
        d.ellipse((s / 2 - r, s / 2 - r, s / 2 + r, s / 2 + r), fill=255)
        _cache[key] = im.filter(ImageFilter.GaussianBlur(soft))
    return _cache[key]

def snow(img, t, amount, front=False):
    """Tuyết nhiều lớp; chu kỳ khít độ dài phim để nối vòng."""
    if amount <= .01: return
    layers = [(3, 3.6, 1.0, 14, 8.0, .9)] if front else [(230, 2.2, .7, 1, 0, .55), (90, 4.0, 1.0, 2, 0, .8), (26, 7.5, 2.4, 3, 0, .7)]
    if front: layers = [(7, 19.0, 9.0, 3, 0, .34)]
    for li, (n, r, soft, speed, _, alpha) in enumerate(layers):
        rr = random.Random(11 + li + 50 * front); sp = sprite(r, soft); white = Image.new("RGB", sp.size, (222, 240, 255))
        mask = sp.point(lambda v: int(v * alpha * amount))
        for _ in range(n):
            x0, y0, ph, k = rr.uniform(0, W), rr.uniform(0, H), rr.uniform(0, 6.28), rr.choice((1, 1, 2))
            y = (y0 + t / tl.DUR * H * k * max(1, speed * 2)) % (H + 80) - 40
            x = (x0 + 34 * math.sin(ph + t / tl.DUR * 6.2832 * 7) - t / tl.DUR * W * (speed if speed < 3 else 1)) % (W + 80) - 40
            img.paste(white, (int(x), int(y)), mask)

def noise_tex(seed, cells, size=(W // 4, H // 4)):
    key = ("n", seed, cells)
    if key not in _cache:
        r = np.random.RandomState(seed)
        a = r.rand(int(cells * size[1] / size[0]), cells).astype(np.float32)
        ry, rx = a.shape
        big = Image.fromarray(np.tile(a, (3, 3)), "F").resize((size[0] * 3, size[1] * 3), Image.BICUBIC)
        _cache[key] = np.asarray(big, np.float32)[size[1]: size[1] * 2, size[0]: size[0] * 2]
    return _cache[key]

def screen(out, mask, col, k):
    a = (up(mask) * k)[..., None]
    return out + (np.array(col, np.float32) - out) * np.clip(a, 0, 1)

def breath(out, s, t, strength=1.0):
    """Hơi thở trắng phả từ miệng, mỗi 1,4 giây."""
    c = s["cam"]; m = tl.MOUTH; pos = tl.cam_pos(c)
    ppm = c["lens"] / 36 * H / math.dist(pos, m)
    acc = np.zeros_like(XX)
    n1, n2 = noise_tex(1, 34), noise_tex(2, 70)
    for k in range(2):
        a = ((t + .55 + k * .7) % 1.4) / 1.4
        for j in range(4):
            d = a - j * .07
            if d <= 0: continue
            p = (m[0] + .012 * math.sin(j * 2 + k), m[1] - .012 - .12 * d ** .7, m[2] - .030 * d + .02 * d * d)
            x, y = tl.project(c, p); rad = (.010 + .050 * d) * ppm
            f = max(0.0, 1 - d) ** 1.3 * min(1.0, d * 6)
            acc += np.exp(-(((XX - x) / rad) ** 2 + ((YY - y) / (rad * .8)) ** 2) * 1.5) * f * .36
    tex = .45 + .7 * np.roll(n1, int(-t * 30), 0) + .35 * np.roll(n2, int(t * 45), 1) - .2
    return screen(out, np.clip(acc * tex * max(1.0, strength), 0, .85), (224, 242, 255), min(1.0, strength))

def steam(out, fg, t, amount):
    """Hơi nước bốc lên từ viền người (mặt nạ dịch lên + nhiễu cuộn)."""
    if amount <= .01: return out
    small = Image.fromarray(np.clip(fg.max(-1), 0, 255).astype(np.uint8)).resize((W // 4, H // 4))
    mask = np.asarray(small.point(lambda v: 255 if v > 26 else 0), np.float32) / 255
    acc = np.zeros_like(mask)
    for k, lift in enumerate((14, 34, 58, 86)):
        acc += np.roll(mask, -lift, 0) * (1 - k * .2)
    acc = np.asarray(Image.fromarray(np.clip(acc * 110, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(15)), np.float32) / 255
    body = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(5)), np.float32) / 255
    def tall(seed, cx, cy, speed):      # nhiễu kéo dài theo chiều đứng, cuộn lên
        key = ("t", seed)
        if key not in _cache:
            a = np.random.RandomState(seed).rand(cy, cx).astype(np.float32)
            big = Image.fromarray(np.tile(a, (3, 1)), "F").resize((W // 4, H // 4 * 3), Image.BICUBIC)
            _cache[key] = np.asarray(big, np.float32)[H // 4: H // 4 * 2]      # nối vòng không lộ đường cắt
        a = np.roll(_cache[key], int(-t * speed), 0)
        sway = int(5 * math.sin(t * 2.3 + seed))
        return np.roll(a, sway, 1)
    wisp = np.clip((tall(5, 14, 17, 55) * .65 + tall(6, 34, 44, 105) * .45 - .46) * 1.7, 0, 1)
    face = np.clip((YY - 300) / 200, .25, 1)
    return screen(out, acc * wisp * (1 - .7 * body) * face, (255, 236, 226), amount * .75)

def gauge(img, s, t, a, level):
    """Vòng nhiệt kế ánh sáng quanh vùng dưới đồi: level 1 ấm .. 0 quá lạnh."""
    if a <= .02: return
    x, y = tl.project(s["cam"], tl.HYPO); R = 270
    col = tuple(int(c0 + (c1 - c0) * level) for c0, c1 in zip((90, 190, 255), (255, 170, 70)))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    box = (x - R, y - R, x + R, y + R); end = 135 + 270 * (.10 + .80 * level)
    g.arc(box, 135, end, fill=(*col, int(255 * a)), width=26)
    soft = glow.filter(ImageFilter.GaussianBlur(16)); img.paste(soft, (0, 0), soft)
    top = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(top)
    d.arc(box, 135, 45, fill=(230, 230, 255, int(60 * a)), width=8)
    d.arc(box, 135, end, fill=(*col, int(255 * a)), width=10)
    for k in range(28):
        an = math.radians(135 + k * 10); r0, r1 = R + 20, R + (44 if k % 3 == 0 else 32)
        d.line((x + r0 * math.cos(an), y + r0 * math.sin(an), x + r1 * math.cos(an), y + r1 * math.sin(an)),
               fill=(220, 225, 255, int(150 * a)), width=4)
    an = math.radians(end); px, py = x + R * math.cos(an), y + R * math.sin(an)
    d.ellipse((px - 17, py - 17, px + 17, py + 17), fill=(255, 255, 255, int(255 * a)), outline=(*col, 255), width=6)
    img.paste(top, (0, 0), top)
