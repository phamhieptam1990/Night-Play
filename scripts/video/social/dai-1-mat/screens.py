"""Màn thử và đồ hoạ 2D 1920x1080 (phẳng, đứng yên tuyệt đối) + số trò, vòng đếm, phụ đề."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import paths

W, H = paths.W, paths.H
F = lambda name, size: ImageFont.truetype(os.path.join(paths.FONTS, name), size)
DARK = (13, 17, 27)
CROSS, DOT, LINE_Y = (1536, 500), (384, 500), 500
DOT_D = 110
STAR, WORD = (960, 500), (230, 500)          # mép trái chữ cách sao 730 px = 0,38 chiều ngang
HEART = (960, 470)
CYAN, GRAY_MID, GRAY_LIGHT = (0, 214, 206), (116, 116, 116), (194, 194, 194)

def aa(bg, paint, k=4):
    """Vẽ khử răng cưa: mặt nạ phóng to k lần rồi thu lại. paint(draw, k) vẽ bằng 255."""
    m = Image.new("L", (W * k, H * k), 0); paint(ImageDraw.Draw(m), k)
    return m.resize((W, H), Image.LANCZOS)

def fill(img, color, mask): img.paste(Image.new("RGB", (W, H), color), (0, 0), mask)

def circle(c, r): return lambda d, k: d.ellipse(((c[0] - r) * k, (c[1] - r) * k, (c[0] + r) * k, (c[1] + r) * k), fill=255)

def blind(line=False):
    img = Image.new("RGB", (W, H), DARK)
    if line: fill(img, (196, 208, 228), aa(img, lambda d, k: d.rectangle((0, (LINE_Y - 3) * k, W * k, (LINE_Y + 3) * k), fill=255)))
    fill(img, (255, 255, 255), aa(img, circle(DOT, DOT_D / 2)))
    def cross(d, k):
        x, y = CROSS
        d.rectangle(((x - 52) * k, (y - 9) * k, (x + 52) * k, (y + 9) * k), fill=255)
        d.rectangle(((x - 9) * k, (y - 52) * k, (x + 9) * k, (y + 52) * k), fill=255)
    fill(img, (255, 255, 255), aa(img, cross))
    return img

def star_screen(alpha=1.0, word="quilt"):
    img = Image.new("RGB", (W, H), DARK)
    pts = [(STAR[0] + math.sin(i * math.pi / 5) * (46 if i % 2 == 0 else 19),
            STAR[1] - math.cos(i * math.pi / 5) * (46 if i % 2 == 0 else 19)) for i in range(10)]
    fill(img, (255, 208, 84), aa(img, lambda d, k: d.polygon([(x * k, y * k) for x, y in pts], fill=255)))
    if alpha > 0:
        col = tuple(int(a + (b - a) * alpha) for a, b in zip(DARK, (236, 240, 248)))
        ImageDraw.Draw(img).text(WORD, word, font=F("Inter-SemiBold.ttf", 32), fill=col, anchor="lm")
    return img

def heart_points(cx, cy, s):
    out = []
    for i in range(400):
        t = i / 400 * 2 * math.pi
        x = 16 * math.sin(t) ** 3
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        out.append((cx + x * s, cy - (y + 2.5) * s))
    return out

def dot_ring(img):
    fill(img, (24, 24, 24), aa(img, circle(HEART, 17)))
    fill(img, (255, 255, 255), aa(img, circle(HEART, 12)))

def heart_screen():
    img = Image.new("RGB", (W, H), GRAY_MID)
    pts = heart_points(*HEART, 22.0)
    fill(img, CYAN, aa(img, lambda d, k: d.polygon([(x * k, y * k) for x, y in pts], fill=255)))
    dot_ring(img); return img

def gray_screen():
    img = Image.new("RGB", (W, H), GRAY_LIGHT); dot_ring(img); return img

# ---------- trời xanh, chấm sáng chạy cong, không đuôi
def sky_base():
    y = np.linspace(0, 1, H)[:, None, None]
    top, bot = np.array((74, 134, 206), np.float32), np.array((150, 192, 232), np.float32)
    return Image.fromarray(np.broadcast_to(top + (bot - top) * y, (H, W, 3)).astype(np.uint8).copy())

_dot = None
def sprite():
    global _dot
    if _dot is None:
        y, x = np.mgrid[-14:15, -14:15].astype(np.float32); r = np.hypot(x, y)
        _dot = np.clip(1.0 * np.clip(6.6 - r, 0, 1) + .30 * np.exp(-(r / 9) ** 2), 0, 1)
    return _dot

def sky_dots(img, t, strength=1.0):
    """Chấm thứ i sinh ở giây i*0,34; đường Bezier bậc hai, sống 1,0..1,7 s."""
    if t <= 0 or strength <= 0: return img
    a = np.asarray(img, np.float32).copy(); sp = sprite()
    for i in range(max(0, int((t - 2.0) / .34)), int(t / .34) + 1):
        r = np.random.RandomState(1000 + i)
        born, life = i * .34 + r.rand() * .2, 1.0 + .7 * r.rand()
        u = (t - born) / life
        if not 0 < u < 1: continue
        p0 = np.array((260 + 1400 * r.rand(), 150 + 620 * r.rand()))
        ang = r.rand() * 2 * math.pi; d = np.array((math.cos(ang), math.sin(ang)))
        p2 = p0 + d * (190 + 170 * r.rand()); n = np.array((-d[1], d[0]))
        p1 = (p0 + p2) / 2 + n * (r.rand() - .5) * 300
        v = u + .10 * math.sin(u * 2 * math.pi) * .6          # đi theo nhịp tim: lướt rồi chững
        p = (1 - v) ** 2 * p0 + 2 * v * (1 - v) * p1 + v ** 2 * p2
        al = min(1.0, u / .18, (1 - u) / .22) * .95 * strength
        x0, y0 = int(round(p[0])) - 14, int(round(p[1])) - 14
        if x0 < 0 or y0 < 0 or x0 + 29 > W or y0 + 29 > H: continue
        reg = a[y0:y0 + 29, x0:x0 + 29]; m = (sp * al)[..., None]
        reg += (np.array((255, 255, 250), np.float32) - reg) * m
    return Image.fromarray(a.astype(np.uint8))

# ---------- cửa sổ nét chạy theo ánh nhìn
_page = None
def thumb_wall():
    """Trang chữ nhỏ (26 px) cho cảnh ngón cái: trong vòng rộng bằng ngón cái vẫn đọc được một từ."""
    img = Image.new("RGB", (W, H), (16, 22, 36)); d = ImageDraw.Draw(img); r = np.random.RandomState(5)
    words = "river apple stone cloud paper green table light music garden window little".split()
    font = F("Inter-SemiBold.ttf", 26)
    for row in range(25):
        x = 40 + r.rand() * 30; y = 30 + row * 43
        while True:
            w = words[r.randint(len(words))]; L = d.textlength(w, font=font)
            if x + L > W - 40: break
            d.text((x, y), w, font=font, fill=(214, 226, 246), anchor="lm"); x += L + 22
    return img

def pages():
    global _page
    if _page is None:
        img = Image.new("RGB", (W, H), (16, 22, 36)); d = ImageDraw.Draw(img); r = np.random.RandomState(3)
        words = "river apple stone cloud paper green table light music garden window little yellow simple".split()
        font = F("Inter-SemiBold.ttf", 46)
        for row in range(11):
            x = 60 + r.rand() * 40; y = 80 + row * 88
            while True:
                w = words[r.randint(len(words))]; L = d.textlength(w, font=font)
                if x + L > W - 60: break
                d.text((x, y), w, font=font, fill=(214, 226, 246), anchor="lm"); x += L + 40
        soft = img.filter(ImageFilter.GaussianBlur(9))
        _page = (img, soft)
    return _page

GAZE = [(520, 250), (1180, 340), (760, 610), (1440, 700), (380, 520), (980, 170), (1500, 260)]

def window(t):
    sharp, soft = pages()
    i = int(t / 1.25); u = min(1.0, (t - i * 1.25) / .16); u = u * u * (3 - 2 * u)
    a, b = GAZE[(i - 1) % len(GAZE)] if i else GAZE[0], GAZE[i % len(GAZE)]
    c = (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)
    m = Image.new("L", (W // 2, H // 2), 0); r = 80
    ImageDraw.Draw(m).ellipse((c[0] / 2 - r, c[1] / 2 - r, c[0] / 2 + r, c[1] / 2 + r), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(9)).resize((W, H), Image.BILINEAR)
    img = Image.composite(sharp, soft, m)
    ImageDraw.Draw(img).ellipse((c[0] - 165, c[1] - 165, c[0] + 165, c[1] + 165), outline=(120, 225, 255), width=4)
    return img

# ---------- dải khung hình: vài khung tối dần rồi khép lại
def cell(k):
    img = Image.new("RGB", (250, 180), (30, 62, 104)); d = ImageDraw.Draw(img)
    d.ellipse((30 + 22 * k, 34, 74 + 22 * k, 78), fill=(255, 214, 120))
    d.polygon([(0, 180), (80, 96), (160, 180)], fill=(56, 120, 128)); d.polygon([(70, 180), (180, 80), (250, 150), (250, 180)],
                                                                            fill=(40, 98, 112))
    d.rectangle((0, 0, 249, 179), outline=(170, 222, 255), width=4)
    return img

_cells = None
def filmstrip(t, dur):
    global _cells
    if _cells is None: _cells = [cell(k) for k in range(7)]
    img = Image.new("RGB", (W, H), DARK)
    u = t / max(dur, .1)
    s = lambda a, b: (lambda x: x * x * (3 - 2 * x))(min(1.0, max(0.0, (u - a) / (b - a))))
    dim, close = s(.10, .32), s(.42, .68)
    gone = (2, 4); pos = []
    x = 0.0
    for k in range(7):
        pos.append(x); x += 266 * (1 - close) if k in gone else 266
    left = (W - (x - 16)) / 2
    for k in range(7):
        im = _cells[k]
        if k in gone:
            im = Image.blend(im, Image.new("RGB", im.size, (2, 4, 8)), dim * .96)
            w = int(250 * (1 - close))
            if w < 4: continue
            im = im.resize((w, 180))
        img.paste(im, (int(round(left + pos[k])), 360))
    return img

# ---------- chữ góc, vòng đếm, phụ đề
def badge(img, n, dark=False):
    d = ImageDraw.Draw(img); c = (40, 40, 40) if dark else (236, 236, 236)
    m = Image.new("L", (400, 400), 0); ImageDraw.Draw(m).ellipse((10, 10, 390, 390), outline=255, width=22)
    img.paste(Image.new("RGB", (80, 80), c), (44, 40), m.resize((80, 80), Image.LANCZOS))
    d.text((84, 80), str(n), font=F("Inter-ExtraBold.ttf", 40), fill=c, anchor="mm")

def ring(img, frac, left, dark=False):
    c = (40, 40, 40) if dark else (236, 236, 236); base = (150, 150, 150) if dark else (92, 92, 92)
    m = Image.new("L", (400, 400), 0); ImageDraw.Draw(m).ellipse((10, 10, 390, 390), outline=255, width=34)
    img.paste(Image.new("RGB", (80, 80), base), (1796, 40), m.resize((80, 80), Image.LANCZOS))
    m = Image.new("L", (400, 400), 0); ImageDraw.Draw(m).arc((10, 10, 390, 390), -90, -90 + 360 * frac, fill=255, width=34)
    img.paste(Image.new("RGB", (80, 80), c), (1796, 40), m.resize((80, 80), Image.LANCZOS))
    ImageDraw.Draw(img).text((1836, 80), str(max(1, math.ceil(left - 1e-6))), font=F("Inter-ExtraBold.ttf", 34), fill=c, anchor="mm")

_subs = {}
SUB_SIZE, SUB_BASE = 52, 1030
def subtitle(img, txt):
    """Trắng có bóng, không hộp; đáy chữ ở y = 1030."""
    if txt not in _subs:
        font = F("Inter-ExtraBold.ttf", SUB_SIZE); w = int(font.getlength(txt)) + 60; h = 110
        sh = Image.new("L", (w, h), 0); ImageDraw.Draw(sh).text((30, 74), txt, font=font, fill=255, anchor="ls",
                                                             stroke_width=4, stroke_fill=255)
        sh = sh.filter(ImageFilter.GaussianBlur(6)).point(lambda v: min(255, int(v * .85)))
        fg = Image.new("L", (w, h), 0); ImageDraw.Draw(fg).text((30, 74), txt, font=font, fill=255, anchor="ls")
        _subs[txt] = (sh, fg, w, h)
    sh, fg, w, h = _subs[txt]; at = ((W - w) // 2, SUB_BASE - 86)
    img.paste(Image.new("RGB", (w, h), (0, 0, 0)), (at[0], at[1] + 3), sh)
    img.paste(Image.new("RGB", (w, h), (255, 255, 255)), at, fg)
