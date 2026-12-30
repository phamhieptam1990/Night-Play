"""Hình học dùng chung: chiếu điểm, chiếu điểm lên khung, diễn viên."""
import math
import numpy as np

def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def unit(v): v = np.array(v, float); return v / np.linalg.norm(v)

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
