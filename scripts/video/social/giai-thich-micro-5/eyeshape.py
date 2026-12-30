"""Hình học khe mắt và da quanh mắt (thuần Python: Blender và dòng thời gian dùng chung)."""
import math
from shape import ss

R = 1.12; CY = 1.07                      # nhãn cầu

def zu(x):
    a = max(0.0, 1 - x * x); return .385 * a ** .72 * (1 - .10 * x) + .075 * x

def zl(x):
    a = max(0.0, 1 - x * x); return -.375 * a ** .85 * (1 + .12 * x) + .075 * x

def ball(x, z):
    return CY - math.sqrt(max(.04, R * R - x * x - z * z))

def smin(a, b, k=.16):
    h = max(0.0, min(1.0, .5 + .5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h)

def face_y(x, z):
    y = .30 + .045 * x * x + .02 * z * z
    y -= .46 * math.exp(-((z - 1.12 + .10 * x * x) / .42) ** 2)          # gờ lông mày
    y -= .42 * math.exp(-((z + 1.60) / .55) ** 2) * math.exp(-((x - .45) / 1.15) ** 2)     # gò má
    y -= .75 * ss((-x - 1.15) / 1.1) * ss((1.2 - z) / 1.2)               # sống mũi
    y += .32 * ss((x - 1.5) / 2.0)                                        # thái dương lùi
    return y

def skin_y(x, z, edge):
    """edge: khoảng cách tới bờ mi (0 = bờ)."""
    lid = ball(x * .92, z * .92) - .10 - .02 * math.exp(-(edge / .06) ** 2)
    y = smin(lid, face_y(x, z), .22) if edge > .05 else lid
    y = lid + (y - lid) * ss(edge / .35)
    cz = zu(max(-1, min(1, x * .86))) + .27 + .02 * x                     # nếp mí
    w = math.exp(-((x - .08) / 1.05) ** 4)
    y += .13 * w * math.exp(-((z - cz) / (.045 if z > cz else .085)) ** 2) * ss(z / .2)
    bz = zl(max(-1, min(1, x * .9))) - .24
    y += .035 * w * math.exp(-((z - bz) / .07) ** 2) * ss(-z / .2)        # bọng dưới
    return y

