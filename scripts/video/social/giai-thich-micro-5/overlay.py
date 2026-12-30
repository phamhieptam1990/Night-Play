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
    shot = s["shot"]
    if shot in ("eyeA", "eyeB"):
        tag(img, s, (.74, -.45, .44), "EYELASH", (190, 215, 255), (330, 390), show(t, C[1], C[4] - .1))
        tag(img, s, tl.EYE_FIL[1], "ONE BACTERIUM", (255, 238, 200), (640, 1180), show(t, C[4] - .05, C[5] - .3))
    elif shot == "lineA":
        tag(img, s, (OFF["line"] + .72, 3.0, .12), "ORDINARY BACTERIA", (255, 214, 110), (660, 1180), show(t, C[6] + .2, C[8] - .2), 44)
    elif shot == "lineB":
        tag(img, s, (OFF["line"] - .9, 2.4, .9), "ONE BACTERIUM", (215, 240, 255), (330, 450), show(t, C[9] - .5, C[10] - .2), 44)
    elif shot == "cityB":
        tag(img, s, (OFF["city"] + .12, 2.75, 1.2), "DNA", (255, 226, 140), (230, 520), show(t, C[24] - .1, C[25] - .15), 60)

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
        d = ImageDraw.Draw(img)
        text(img, [((W - d.textlength(word, font=note)) / 2, 285, word, note, (222, 234, 250))], .92 * a, 6)
    small("Shown beside an eyelash for scale", show(t, -1, C[5] - .3))
    small("Illustration, not to scale", show(t, C[6], C[10] - .2) + show(t, C[20] + .5, C[25] - .15))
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
