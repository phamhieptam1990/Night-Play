"""Chữ trên khung: nhãn (tối đa hai), ô định vị khuôn mặt, chữ nhỏ, phụ đề đặt thấp, tên kênh.
Nhãn chỉ dùng từ có trong lời."""
import os, math
from PIL import Image, ImageDraw
import paths, timeline as tl, post
from timeline import C, DUR

F, text, wrap = post.v1.F, post.v1.text, post.v1.wrap
W, H = post.W, post.H
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72

def show(t, a, b, f=.22): return tl.ramp(t, a, a + f) * (1 - tl.ramp(t, b - f, b))

def locator(img, raw_dir, fps, alpha, where):
    """Ô tròn góc phải: khuôn mặt, vòng vàng ở cánh mũi, để luôn biết đang ở đâu."""
    if alpha <= .01: return
    src = os.path.join(raw_dir, "00000.png")
    if not os.path.exists(src): return
    s = tl.state(0.0)
    cx, cy = tl.project(s["cam"], tl.ALA)
    full = Image.fromarray(post.light(src, 0.0, False, "face"))
    side = 640; ox, oy = cx - side * .56, cy - side * .52
    crop = full.crop((int(ox), int(oy), int(ox + side), int(oy + side)))
    R = 122; crop = crop.resize((2 * R, 2 * R), Image.LANCZOS)
    mask = Image.new("L", (8 * R, 8 * R), 0); ImageDraw.Draw(mask).ellipse((0, 0, 8 * R - 1, 8 * R - 1), fill=255)
    mask = mask.resize((2 * R, 2 * R), Image.LANCZOS).point(lambda v: int(v * alpha))
    x, y = W - 48 - 2 * R, 288
    img.paste(crop, (x, y), mask)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    d.ellipse((x, y, x + 2 * R, y + 2 * R), outline=(150, 236, 255, int(230 * alpha)), width=4)
    px, py = x + int((cx - ox) / side * 2 * R), y + int((cy - oy) / side * 2 * R)
    d.ellipse((px - 26, py - 26, px + 26, py + 26), outline=(255, 214, 90, int(255 * alpha)), width=5)
    img.paste(layer, (0, 0), layer)
    font = F("Inter-ExtraBold.ttf", 30)
    w = ImageDraw.Draw(img).textlength(where, font=font)
    text(img, [(x + R - w / 2, y + 2 * R + 12, where, font, (255, 222, 130))], alpha, 5)

def tag(img, s, p, word, col, at, alpha, size=44):
    """Nhãn: chữ ở vị trí cố định 'at' (tâm), vạch dẫn tới điểm 3D p."""
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    w = d.textlength(word, font=font); x, y = at
    px, py = tl.project(s["cam"], p)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    sy = y + (size * .75 if py > y else -size * .75)
    ld.line((x, sy, px, py), fill=(0, 10, 20, int(150 * alpha)), width=9)
    ld.line((x, sy, px, py), fill=(*col, int(235 * alpha)), width=4)
    ld.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*col, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    text(img, [(x - w / 2, y - size * .6, word, font, col)], alpha, 8)

def labels(img, t, s):
    X, Y = tl.FOL, tl.NIGHT
    if s["scene"] == "follicle":
        m = tl.fol_mite(0, t)
        tag(img, s, (m[0] - .06, m[1] - .1, m[2] + .05), "FACE MITE", (170, 240, 255), (220, 620), show(t, C[3], C[6] - .05), 50)
        tag(img, s, (X - .05, 0, -.30), "HAIR", (214, 208, 255), (240, 560), show(t, C[7] - .1, C[8] + .2), 50)
        tag(img, s, (X + 1.10, -.1, -1.05), "OIL", (255, 205, 90), (900, 1150), show(t, C[8] + .15, tl.CUT2 - .2), 52)
    elif s["scene"] == "night":
        tag(img, s, (tl.NIGHT + tl.PORES[6][0], tl.PORES[6][1], .02), "PORE", (170, 225, 255), (880, 990),
            show(t, C[14] + .1, C[15] - .1), 50)
        tag(img, s, tl.mel_hero(t)[0], "MELATONIN", (110, 225, 255), (250, 620), show(t, C[16] - .1, C[17] - .05), 50)

def subtitle(t):
    c = tl.T["chunks"]
    for i, x in enumerate(c):
        start = x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def draw(img, raw_dir, fps, t):
    s = tl.state(t)
    labels(img, t, s)
    locator(img, raw_dir, fps, max(show(t, tl.CUT1 + .2, tl.CUT2 - .1), show(t, tl.CUT2 + .2, tl.CUT3 - .1)), "YOUR FACE")
    note = F("Inter-SemiBold.ttf", 30)
    text(img, [(48, 290, "Illustration, not to scale", note, (205, 222, 245))], .85 * show(t, tl.CUT1 + .15, C[15]), 5)
    text(img, [(48, 290, "Educational animation, not medical advice", note, (214, 232, 240))], show(t, C[21], DUR - 2.0), 5)
    d = ImageDraw.Draw(img)
    sub, age = subtitle(t)
    if sub:
        font = F("Inter-ExtraBold.ttf", SIZE)
        lines = wrap(d, sub.rstrip(","), font, 900)
        y = SUB_BOTTOM - font.getbbox("Ag")[3] - (len(lines) - 1) * LINE
        k = 1.0 if t < .2 else min(1.0, (age + .03) / .10); lift = int((1 - k) * 12)
        text(img, [((W - d.textlength(l, font=font)) / 2, y + i * LINE + lift, l, font, (255, 255, 255))
                   for i, l in enumerate(lines)], .35 + .65 * k)
    a = show(t, DUR - 2.0, DUR + 1)
    brand = F("Inter-ExtraBold.ttf", 36)
    text(img, [(W - 48 - d.textlength("Glass Micro 3D", font=brand), 290, "Glass Micro 3D", brand, (150, 236, 255))],
         a * (1 - .6 * tl.ramp(t, DUR - .2, DUR)), 5)
