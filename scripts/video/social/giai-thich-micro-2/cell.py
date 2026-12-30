"""Tế bào thủy tinh: màng xanh lá, nhân tím đầy sợi nhiễm sắc xanh sáng; dùng cho cảnh đầu/cuối, cảnh người."""
import paths, bpy, math, random
import numpy as np
from mathutils import Vector
import geo, mats, lib, timeline as tl
from lib import matsm
from mats import knob

def threads(parent, radius, n=34, seed=5, width=.012):
    """Búi sợi trong nhân: sợi cong ngẫu nhiên, hai đầu thuôn, nằm trọn trong bán kính."""
    r = random.Random(seed)
    cols = [lib.solid(f"chr{seed}a", "0c6a45", "2fe08a", "d8ffe6", "8affc0", .92),
            lib.solid(f"chr{seed}b", "123f66", "2fb8b0", "d0fff8", "90fff0", .78)]
    def rv(): return Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
    for i in range(n):
        p = rv() * radius * r.random() ** .4 * .86; d = rv(); ctrl = [p.copy()]
        for k in range(10):
            d = (d * .55 + rv() * .85).normalized()
            p = p + d * radius * .2
            if p.length > radius * .88: d = (d - p.normalized() * 2 * d.dot(p.normalized())).normalized(); p = p.normalized() * radius * .86
            ctrl.append(p.copy())
        pts = np.array(geo.spline(ctrl, 8)); m = len(pts)
        taper = np.minimum(1, np.minimum(np.arange(m), np.arange(m)[::-1]) / (m * .18))
        o = lib.curve(f"th{seed}-{i}", [cols[i % 3 == 0]], radius * width, 2, parent)
        lib.set_splines(o, [(pts, .28 + .72 * taper ** .5, 0)])

def shell(name, parent, R=1.0, nucleus=.56):
    """Màng tế bào + nhân (chưa có sợi)."""
    out = []
    for nm, rad, mat in ((name + "w", R, matsm.membrane(name + "w", "4dff9a", "0f8a6a", k=1.15, fill=.055, dense=.82, mott=2.2)),
                         (name + "w2", R * .945, matsm.shell(name + "w2", "8a6bff", power=4.0, k=.45)),
                         (name + "n", nucleus, matsm.membrane(name + "n", "c59bff", "4a18c8", k=1.0, fill=.10, dense=.72, mott=4.5))):
        o = geo.sphere(nm, (0, 0, 0), rad, mat, 6); o.parent = parent; out.append(o)
    return out

def helices(parent, count=7, seed=31):
    """Vài đoạn xoắn kép (xoắn phải) ở mặt gần máy của nhân: hai mạch và các bậc, hai đầu thuôn."""
    r = random.Random(seed)
    back = lib.solid("hx", "0a7a4c", "3cf090", "e8fff0", "a0ffc8", .95)
    rung = lib.solid("hxr", "1a6a80", "50d0e0", "e0ffff", "a0f0ff", .9)
    spots = ((-.17, .2), (.2, .12), (-.02, -.05), (.14, -.24), (-.23, -.17), (.0, .3), (.27, -.05))
    for i, (x, z) in enumerate(spots[:count]):
        ang = r.uniform(0, 3.14); d = Vector((math.cos(ang), r.uniform(-.2, .2), math.sin(ang))).normalized()
        side = d.cross(Vector((0, 1, 0))).normalized(); c = Vector((x, -math.sqrt(max(.01, .33 - x * x - z * z)) * .92, z))
        L, n = r.uniform(.24, .34), 90
        axis = [c + d * L * (u - .5) + side * .03 * math.sin(u * 4 + i) for u in np.linspace(0, 1, n)]
        T = [(axis[min(k + 1, n - 1)] - axis[max(k - 1, 0)]).normalized() for k in range(n)]
        tp = [min(1.0, min(k, n - 1 - k) / 14) for k in range(n)]
        pair = []
        for off in (0.0, 2.6):
            pts = []
            for k in range(n):
                nv = (Vector((0, 1, 0)) - T[k] * T[k].y).normalized(); b = T[k].cross(nv)
                th = 6.2832 * L * k / (n - 1) / .085 + off
                pts.append(axis[k] + (nv * math.cos(th) + b * math.sin(th)) * .022 * (.3 + .7 * tp[k]))
            pair.append(np.array(pts))
        o = lib.curve(f"hx{i}", [back], .0062, 2, parent)
        lib.set_splines(o, [(p, [.2 + .8 * v for v in tp], 0) for p in pair])
        g = lib.curve(f"hxr{i}", [rung], .0034, 1, parent)
        lib.set_splines(g, [(np.array((pair[0][k], pair[1][k])), None, 0) for k in range(8, n - 8, 4)])

class Cell:
    def __init__(self):
        r = random.Random(8)
        self.root = lib.empty("cell"); shell("c", self.root, 1.0, .58)
        self.nuc = lib.empty("nuc", self.root)
        threads(self.nuc, .53, 36, 5, .0085)
        helices(self.nuc)
        core = geo.sphere("halo", (0, 0, 0), .72, mats.glow("nh", "7a34ff", .12, soft=2.4), 4); core.parent = self.root
        mito = matsm.membrane("mito", "b8ff7a", "1ca050", k=.9, fill=.12, mott=9)
        for k, (x, z, a) in enumerate(((.66, .34, 1.0), (.6, -.5, -.6), (-.3, -.76, .2), (-.76, .2, 1.9), (.1, .8, -.1))):
            o = geo.sphere("m", (x, -.05 * (k % 3), z), .1, mito, 4, (1.7, .8, .8)); o.rotation_euler = (0, a, 0); o.parent = self.root
        dot = mats.glow("vd", "a8ffd0", .9); self.dots = []
        for i in range(120):
            v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * r.uniform(.66, .9)
            o = geo.sphere(f"v{i}", v, r.uniform(.007, .019), dot, 2); o.parent = self.root
            self.dots.append((o, v, r.uniform(0, 6.28), 4 + i % 5))
        self.cam = lib.Cam()

    def apply(self, t):
        p = t / tl.DUR * 6.2832
        self.nuc.rotation_euler = (.1 * math.sin(p * 2), .12 * math.sin(p), .45 * math.sin(p))
        k = 1 + .012 * math.sin(p * 14); self.root.scale = (k, k, k)
        for o, v, ph, f in self.dots:
            o.location = v + Vector((math.sin(p * f + ph), math.cos(p * f * 2 + ph), math.sin(p * f + ph * 2))) * .025
        self.cam.look(0, 0, tl.cell_h(t))
