"""Nhãn EYE / LIVER dính vào đúng tế bào: chiếu vị trí tế bào ra màn hình, vạch dẫn có chấm tới mép màng."""
import math
import numpy as np
from PIL import Image, ImageDraw
import timeline as tl

# (chữ, góc của chấm trên mép tế bào (độ, ngược kim đồng hồ), độ dài vạch dẫn, màu)
TAGS = {"eye": ("EYE", 34, 74, (150, 236, 255)), "liver": ("LIVER", 214, 74, (255, 214, 90))}

def project(t, p):
    """Toạ độ màn hình (1080x1920) và hệ số px/đơn vị của một điểm, theo đúng máy trong lib.Cam."""
    x, z, h, az, el = tl.twins_cam(t)
    a, e = math.radians(az), math.radians(el); target = np.array((x, 0.0, z))
    back = np.array((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    f = -back; right = np.cross(f, (0, 0, 1)); right /= np.linalg.norm(right); up = np.cross(right, f)
    v = np.array(p) - (target + back * h * tl.TWIN_LENS / 36); depth = v @ f; k = tl.TWIN_LENS / 36 * 1920 / depth
    return 540 + (v @ right) * k, 1920 * .42 - (v @ up) * k, k

def draw(img, t, alpha, F, text):
    font = F("Inter-ExtraBold.ttf", 66); d = ImageDraw.Draw(img)
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(layer); words = []
    for key, (word, ang, lead, col) in TAGS.items():
        cx, cy, k = project(t, tl.hero_pos(key, t))
        ux, uy = math.cos(math.radians(ang)), -math.sin(math.radians(ang))
        ex, ey = cx + ux * k * .985, cy + uy * k * .985          # chấm trên màng (bán kính tế bào = 1)
        bx, by = ex + ux * lead, ey + uy * lead
        w = d.textlength(word, font=font); side = 1 if ux > 0 else -1
        tx = bx + 14 if side > 0 else bx - 14 - w
        ld.line((ex, ey, bx, by, bx + side * 10, by), fill=(*col, int(235 * alpha)), width=6, joint="curve")
        ld.ellipse((ex - 12, ey - 12, ex + 12, ey + 12), fill=(*col, int(255 * alpha)))
        words.append((tx, by - 42, word, font, col))
    img.paste(layer, (0, 0), layer)
    text(img, words, alpha, 6)
