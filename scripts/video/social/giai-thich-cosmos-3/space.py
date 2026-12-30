"""Hình học dùng chung của cảnh nhìn từ không gian và mặt cắt: xoay hành tinh, chiếu điểm lên khung, diễn viên."""
import math
import numpy as np
from scipy.optimize import minimize

def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def unit(v): v = np.array(v, float); return v / np.linalg.norm(v)

# Vết Đỏ Lớn trên bản đồ: u = .363, v (từ trên) = .607
_lon, _lat = (.363 - .5) * 2 * math.pi, (.5 - .607) * math.pi
GRS = np.array([math.cos(_lat) * math.sin(_lon), math.sin(_lat), math.cos(_lat) * math.cos(_lon)])

def orient(target, roll):
    """Ma trận hành tinh -> thế giới đưa Vết Đỏ về hướng target, trục nghiêng roll (rad)."""
    tg = unit(target)
    f = lambda p: float(((rz(roll) @ rx(p[0]) @ ry(p[1]) @ GRS - tg) ** 2).sum()) + .02 * p[0] ** 2
    best = min((minimize(f, (p, y), method="Nelder-Mead") for p in (-.4, .4) for y in (0, 2, 4)), key=lambda r: r.fun)
    return rz(roll) @ rx(best.x[0]) @ ry(best.x[1])

def project(cam, p):
    """Điểm thế giới -> (x, y) phần khung, tính từ trên-trái."""
    pos, at = np.array(cam["pos"], float), np.array(cam["at"], float)
    fwd = unit(at - pos); right = unit(np.cross(fwd, [0, 1, 0])); up = np.cross(right, fwd)
    r = math.radians(cam["roll"])
    right, up = right * math.cos(r) + up * math.sin(r), up * math.cos(r) - right * math.sin(r)
    v = np.array(p, float) - pos; z = v @ fwd; t = math.tan(math.radians(cam["fov"]) / 2)
    x = v @ right / (z * t * 9 / 16) + cam["cx"] * 2 - 1
    y = v @ up / (z * t) + 1 - cam["cy"] * 2
    return (x + 1) / 2, (1 - y) / 2

def cam(pos, at, fov, roll=0, cx=.5, cy=.5): return dict(pos=list(pos), at=list(at), fov=fov, roll=roll, cx=cx, cy=cy)

def actor(sx, sy, h, rot, pose="drift", pose2=None, mix=0.0, **kw):
    a = dict(show=1, sx=sx, sy=sy, h=h, rot=list(rot), pose=pose, pose2=pose2 or pose, mix=mix, stretch=0.0, front=1.3,
             gain=1.0, tint=[1, 1, 1], red=0.0, parts="all", trail=0.0, pull=0.0, halo=0.0, depth=3.0, spin=0.0, path=None,
             key=[-.8, .6], knobs={}, holeX=.6, holeY=.6)
    a.update(kw); return a

NOBODY = actor(.5, .5, .1, [0, 0, 0], show=0)
