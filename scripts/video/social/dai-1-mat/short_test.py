"""Màn thử của short (dọc 1080x1920): chấm cam + cộng trắng đứng yên tuyệt đối trên nền xanh đêm phẳng;
chỉ vùng trên (y < 700) có chữ TRY THIS, hình hai mắt, hình điện thoại tiến gần mặt."""
from PIL import Image, ImageDraw
import screens as S

W, H = 1080, 1920
DOT, CROSS, DOT_D = (151, 820), (929, 820), 70                     # cách nhau 778 px = 0,72 chiều ngang
BG, ORANGE, LINE = (10, 22, 48), (255, 150, 36), (200, 228, 255)
BOX = (0, 440, 1080, 690)                                          # vùng vẽ hình minh hoạ

def smooth(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)

def screen():
    k = 4; img = Image.new("RGB", (W, H), BG)
    def shape(color, paint):
        m = Image.new("L", (W * k, H * k), 0); paint(ImageDraw.Draw(m))
        img.paste(Image.new("RGB", (W, H), color), (0, 0), m.resize((W, H), Image.LANCZOS))
    x, y = DOT; r = DOT_D / 2
    shape(ORANGE, lambda d: d.ellipse(((x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k), fill=255))
    x, y = CROSS
    def cross(d):
        d.rectangle(((x - 40) * k, (y - 7) * k, (x + 40) * k, (y + 7) * k), fill=255)
        d.rectangle(((x - 7) * k, (y - 40) * k, (x + 7) * k, (y + 40) * k), fill=255)
    shape((255, 255, 255), cross)
    return img

def layer(img, alpha, paint, k=3):
    """Vẽ RGBA trong vùng BOX (toạ độ khung), khử răng cưa, mờ theo alpha."""
    if alpha <= .02: return
    x0, y0, x1, y1 = BOX; size = (x1 - x0, y1 - y0)
    top = Image.new("RGBA", (size[0] * k, size[1] * k), LINE + (0,)); d = ImageDraw.Draw(top)
    paint(d, lambda x, y: ((x - x0) * k, (y - y0) * k), k)
    top = top.resize(size, Image.LANCZOS)
    img.paste(top, (x0, y0), top.getchannel("A").point(lambda v: int(v * alpha)))

def bez(a, b, c, n=40):
    return [tuple((1 - u) ** 2 * p + 2 * u * (1 - u) * q + u * u * r for p, q, r in zip(a, b, c))
            for u in (i / n for i in range(n + 1))]

def stroke(d, T, k, pts, color, width):
    q = [T(*p) for p in pts]; d.line(q, fill=color, width=width * k, joint="curve")
    for x, y in (q[0], q[-1]):
        r = width * k / 2; d.ellipse((x - r, y - r, x + r, y + r), fill=color)

def eyes(img, alpha, shut):
    """Mắt trái của người xem mở; mắt phải (bên phải khung hình) nhắm dần theo shut 0..1."""
    def paint(d, T, k):
        for cx, s in ((395, 0.0), (685, shut)):
            cy, half = 560, 100
            up = -62 + s * 112                                     # mí trên hạ dần xuống đúng mí dưới
            top = bez((cx - half, cy), (cx, cy + up * 2), (cx + half, cy)); low = bez((cx + half, cy), (cx, cy + 100), (cx - half, cy))
            if s < .97:
                white = Image.new("L", d._image.size, 0); ImageDraw.Draw(white).polygon([T(*p) for p in top + low], fill=255)
                iris = Image.new("RGBA", d._image.size, (236, 244, 255, 255)); e = ImageDraw.Draw(iris)
                for rad, col in ((42, (60, 160, 230, 255)), (20, (8, 20, 44, 255))):
                    e.ellipse((*T(cx - rad, cy - rad), *T(cx + rad, cy + rad)), fill=col)
                e.ellipse((*T(cx + 6, cy - 22), *T(cx + 22, cy - 6)), fill=(255, 255, 255, 255))
                d._image.paste(iris, (0, 0), white)
                stroke(d, T, k, low, LINE + (255,), 9)
            stroke(d, T, k, top, LINE + (255,), 12)
            if s >= .97:
                for u in (.2, .4, .6, .8):
                    x, y = top[int(u * 40)]
                    stroke(d, T, k, [(x, y + 4), (x + (u - .5) * 40, y + 34)], LINE + (255,), 9)
    layer(img, alpha, paint)

def phone(img, alpha, near):
    """Mặt nhìn ngang (bên trái) và điện thoại trượt lại gần theo near 0..1."""
    def paint(d, T, k):
        face = (bez((330, 462), (420, 468), (422, 530)) + bez((422, 530), (424, 545), (458, 584))
                + [(428, 592)] + bez((428, 592), (442, 605), (424, 614)) + bez((424, 614), (436, 626), (418, 632))
                + bez((418, 632), (420, 668), (372, 662)) + [(362, 686)])
        back = bez((330, 462), (240, 462), (240, 560)) + bez((240, 560), (242, 620), (288, 642)) + [(288, 686)]
        for p in (face, back): stroke(d, T, k, p, LINE + (255,), 10)
        d.ellipse((*T(384, 540), *T(404, 560)), fill=LINE + (255,))
        x = 800 - 235 * near
        d.rounded_rectangle((*T(x, 470), *T(x + 36, 670)), 14 * k, fill=(30, 58, 104, 255), outline=LINE + (255,), width=8 * k)
        a = int(255 * (1 - near * .6))
        for p in ([(x + 130, 570), (x + 66, 570)], [(x + 92, 546), (x + 66, 570), (x + 92, 594)]):
            stroke(d, T, k, p, (255, 196, 90, a), 10)
    layer(img, alpha, paint)

def words(img, txt, size, y, alpha):
    if alpha <= .02: return
    font = S.F("Inter-ExtraBold.ttf", size)
    m = Image.new("L", (W, size * 2), 0); ImageDraw.Draw(m).text((W / 2, size), txt, font=font, fill=255, anchor="mm")
    img.paste(Image.new("RGB", m.size, (255, 255, 255)), (0, y - size), m.point(lambda v: int(v * alpha)))

def frame(t, start, subs, sil):
    """Khung màn thử tại giây t (chưa có vòng đếm, phụ đề)."""
    at = lambda s: next(x for x in subs if x[2].startswith(s))
    close, stare, move = at("Close your"), at("stare at"), at("Now move")
    img = screen()
    out = 1 - smooth((t - (move[0] - .45)) / .4)                  # tắt hẳn trước "Now move closer"
    words(img, "TRY THIS", 124, 375, smooth((t - start) / .15 + .6) * out)
    eyes(img, smooth((t - close[0] + .15) / .3) * out, smooth((t - close[0] - .35) / .5))
    a, b = move[0], min(move[0] + 3.3, sil[0] - .2)
    phone(img, smooth((t - a) / .3) * (1 - smooth((t - b + .4) / .4)), smooth((t - a - .3) / (b - a - .8)))
    return img
