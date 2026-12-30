"""Chữ trên khung: nhãn (tối đa hai, chỉ dùng từ trong lời), chữ nhỏ, phụ đề đặt thấp, tên kênh."""
from PIL import Image, ImageDraw
import paths, timeline as tl, post
from timeline import C, DUR, OFF

F, text, wrap = post.v1.F, post.v1.text, post.v1.wrap
W, H = post.W, post.H
SUB_BOTTOM, LINE, SIZE = 1460, 86, 72

def show(t, a, b, f=.2): return tl.ramp(t, a, a + f) * (1 - tl.ramp(t, b - f, b))

def tag(img, s, p, word, col, at, alpha, size=46):
    """Nhãn: chữ ở vị trí cố định 'at' (tâm), vạch dẫn tới điểm 3D p."""
    if alpha <= .02: return
    d = ImageDraw.Draw(img); font = F("Inter-ExtraBold.ttf", size)
    w = d.textlength(word, font=font); x, y = at
    px, py = tl.project(s["cam"], p)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(layer)
    sy = y + (size * .75 if py > y else -size * .75)
    ld.line((x, sy, px, py), fill=(0, 8, 20, int(160 * alpha)), width=9)
    ld.line((x, sy, px, py), fill=(*col, int(235 * alpha)), width=4)
    ld.ellipse((px - 9, py - 9, px + 9, py + 9), fill=(*col, int(255 * alpha)))
    img.paste(layer, (0, 0), layer)
    text(img, [(x - w / 2, y - size * .6, word, font, col)], alpha, 8)

def labels(img, t, s):
    shot = s["shot"]; ox = OFF.get(shot, 0.0)
    if shot == "waits":
        p = (ox + .16, -.24, .76)
        tag(img, s, p, "NEEDLE", (150, 255, 235), (225, 400), show(t, C[6] - .45, tl.END["waits"]), 56)
    elif shot == "cure":
        p = (ox - .12, -.55, .25)
        tag(img, s, p, "ANTIDOTE", (170, 255, 250), (545, 440), show(t, C[23] - .05, tl.END["cure"]), 56)

def subtitle(t):
    c = tl.T["chunks"]
    for i, x in enumerate(c):
        start = 0.0 if i == 0 else x.get("sub", x["start"])
        nxt = c[i + 1].get("sub", c[i + 1]["start"]) if i + 1 < len(c) else DUR + 1
        if start <= t < min(nxt, x["end"] + .45): return x["text"], t - start
    return None, 0

def draw(img, t):
    s = tl.state(t)
    labels(img, t, s)
    note = F("Inter-SemiBold.ttf", 30)
    def small(word, a):
        d = ImageDraw.Draw(img); w = d.textlength(word, font=note)
        x, y = {"waits": ((W - w) / 2, 1530), "family": (48, 285), "cure": (48, 285), "stab": (48, 285), "counter": (W - 48 - w, 285),
                "die": ((W - w) / 2, 236)}.get(s["shot"], ((W - w) / 2, 285))
        text(img, [(x, y, word, note, (222, 234, 250))], .92 * a, 6)
    small("Illustration, not to scale", show(t, C[4], tl.ST["fire"] - .1) + show(t, tl.ST["die"], tl.ST["body"] - .1))
    small("Speed measured in the lab", show(t, tl.ST["fire"], tl.END["fire"], .12))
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
    text(img, [(W - 48 - d.textlength("Glass Micro 3D", font=brand), 285, "Glass Micro 3D", brand, (150, 236, 255))],
         a * (1 - .6 * tl.ramp(t, DUR - .2, DUR)), 5)
