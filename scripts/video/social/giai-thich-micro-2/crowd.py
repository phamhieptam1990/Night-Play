"""Đoạn bất ngờ: đám tế bào cùng một búi sợi (một nhịp sáng chạy qua tất cả) -> áp vào hai tế bào lớn xếp chéo
(mắt, gan) -> mỗi bên sáng và phồng ra những đoạn khác nhau -> nhập một để về khung đầu."""
import paths, bpy, math, random
import numpy as np
from mathutils import Vector, Matrix
import geo, mats, lib, timeline as tl
from lib import matsm
from mats import knob

NR, TR = .80, .66                 # bán kính nhân, búi sợi
HERO = {k: Vector(v) for k, v in tl.HERO.items()}

def tangle(seed=23):
    """Một sợi liền cuộn thành búi len 3D: đi vòng quanh khối cầu, trục quay đổi dần, bán kính nhấp nhô."""
    r = random.Random(seed)
    def rv(): return Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
    u, axis, ctrl = Vector((1, 0, 0)), Vector((0, .4, 1)).normalized(), []
    for k in range(62):
        ctrl.append(u * TR * (.8 + .2 * math.sin(k * .83) + r.uniform(-.08, .08)))
        if k % 7 == 6: axis = (axis * .35 + rv()).normalized()
        axis = (axis - u * axis.dot(u)).normalized()
        u = (Matrix.Rotation(.78, 3, axis) @ u).normalized()
    return np.array(geo.spline(ctrl, 10))

def windows(pts, sign, count=2):
    """Chọn các đoạn nằm cao nhất (sign=1) hoặc thấp nhất (-1), ưu tiên phía gần máy, không chồng nhau."""
    L = 46; score = [(1.8 * sign * pts[i:i + L, 2].mean() - .6 * pts[i:i + L, 1].mean(), i) for i in range(10, len(pts) - L - 10, 6)]
    out = []
    for _, i in sorted(score, reverse=True):
        if all(abs(i - j) > L + 14 for j in out): out.append(i)
        if len(out) == count: break
    return [(i, i + L) for i in sorted(out)]

def pulse_mat(name, dark, mid, light, rim, glow):
    """Như khối sáng, thêm dải sáng quét theo toạ độ thế giới (núm 'front', 'amp')."""
    g = mats.G(name); lam = g.lambert((-.45, -.65, .6))
    col = g.mix(dark, mid, g.range(lam, 0.0, .75)); col = g.mix(col, light, g.mul(g.math("POWER", lam, 9.0), .8))
    col = g.mix(col, rim, g.mul(g.math("POWER", g.facing(), 2.4), .7))
    p = g.position()
    d = g.math("ABSOLUTE", g.math("SUBTRACT", g.add(p["Z"], g.mul(p["X"], .35)), g.val("front", 99.0)))
    band = g.range(d, 0.0, 1.6, 1.0, 0.0)
    col = g.mix(col, "eafff4", g.mul(band, g.val("amp", 1.0), .75))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    g.link(g.mul(g.val("gain", glow), g.add(1.0, g.mul(band, .35))), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    return g.m

def shells(tag):
    ms = [(1.0, matsm.membrane(tag + "w", "4dff9a", "0f8a6a", k=1.1, fill=.05, dense=.84, mott=2.2)),
          (.945, matsm.shell(tag + "w2", "8a6bff", power=4.0, k=.42)),
          (NR, matsm.membrane(tag + "n", "c59bff", "4a18c8", k=.85, fill=.09, dense=.76, mott=4.5))]
    out = []
    for i, (rad, m) in enumerate(ms):
        o = geo.sphere(f"{tag}{i}", (0, 0, 0), rad, m, 5); out.append((o.data, m)); bpy.data.objects.remove(o)
    return out

def cell(name, meshes, loc):
    root = lib.empty(name); root.location = loc
    for i, (me, _) in enumerate(meshes): lib.link(bpy.data.objects.new(f"{name}s{i}", me), root)
    return root

class Twins:
    def __init__(self):
        self.pts = pts = tangle()
        self.base = pulse_mat("tg", "0c5440", "25b27a", "b8ffd8", "58d8a0", .82)
        self.lit = lib.solid("lit", "d89810", "ffd83c", "fff6c0", "ffee90", 1.0)
        self.halo = mats.glow("lithalo", "ffc830", .0, soft=2.0)
        hero, crowd = shells("h"), shells("k")
        self.crowd_mats = [m for _, m in crowd]
        self.cbase = pulse_mat("cg", "0c5440", "25b27a", "b8ffd8", "58d8a0", .82)
        m = len(pts); taper = np.minimum(1, np.minimum(np.arange(m), np.arange(m)[::-1]) / 24)
        self.rad = .2 + .8 * taper
        proto = lib.curve("proto", [self.cbase], .027, 2); lib.set_splines(proto, [(pts, self.rad, 0)])
        proto.hide_render = True
        self.heroes = []
        for key, sign in (("eye", 1), ("liver", -1)):
            root = cell(key, hero, HERO[key])
            o = lib.curve(key + "t", [self.base, self.lit], .027, 3, root)
            h = lib.curve(key + "h", [self.halo], .09, 2, root)
            self.heroes.append((key, root, o, h, windows(pts, sign)))
        r = random.Random(4); spots = [Vector(v) for v in HERO.values()]; self.crowd = []
        for _ in range(4000):
            p = Vector((r.uniform(-8.5, 8.5), r.uniform(-.6, 9), r.uniform(-10, 10)))
            # tránh chồng nhau cả trên màn hình (chiếu về mặt y=0)
            q = Vector((p.x * 14 / (14 + p.y), 0, p.z * 14 / (14 + p.y)))
            if all((q - s).length > 1.85 for s in spots):
                spots.append(q); root = cell(f"k{len(self.crowd)}", crowd, p)
                lib.link(bpy.data.objects.new(f"kt{len(self.crowd)}", proto.data), root)
                self.crowd.append((root, p))
            if len(self.crowd) >= 55: break
        dot = mats.glow("cd", "a8ffd0", .8)
        for i in range(160):
            geo.sphere(f"cd{i}", (r.uniform(-10, 10), r.uniform(1, 14), r.uniform(-12, 12)), r.uniform(.02, .06), dot, 1)
        self.cam = lib.Cam(tl.TWIN_LENS)

    def apply(self, t):
        merge = tl.ramp(t, tl.BOOK - .05, tl.BOOK + .85)
        on = tl.ramp(t, tl.PAGES - .25, tl.PAGES + .45) * (1 - tl.ramp(t, tl.BOOK, tl.BOOK + .45))
        # nhịp sáng quét qua mọi tế bào
        front, amp = 99.0, 0.0
        for a, dur in ((tl.NEARLY + .15, 1.35), (tl.SAME + .05, 1.25)):
            if a <= t < a + dur: front, amp = 10 - 20 * (t - a) / dur, 1.0
        for mat in (self.base, self.cbase): knob(mat, "front", front); knob(mat, "amp", amp)
        knob(self.base, "gain", .82 - .5 * on)
        knob(self.halo, "gain", .38 * on * (1 + .15 * math.sin(t * 5)))
        fade = 1 - tl.ramp(t, tl.EYE - .45, tl.EYE + .35)
        for mat in self.crowd_mats: knob(mat, "gain", fade)
        knob(self.cbase, "gain", .82 * fade)
        spread = 1 + .9 * (1 - fade)
        for root, p in self.crowd:
            root.location = Vector((p.x * spread, p.y, p.z * spread)); lib.show(root, fade > .02)
        turn = (.08 * math.sin(t * .6), 0, .22 * math.sin(t * .45))          # mọi búi sợi cùng hướng
        for root, _ in self.crowd:
            for c in root.children:
                if c.type == "CURVE": c.rotation_euler = turn
        for n, (key, root, o, h, wins) in enumerate(self.heroes):
            root.location = tl.hero_pos(key, t)
            P = self.pts.copy(); R = self.rad.copy(); parts, glow, last = [], [], 0
            for j, (a, b) in enumerate(wins):
                g = tl.ramp(t, tl.PAGES - .25 + j * .2 + n * .15, tl.PAGES + .35 + j * .2 + n * .15) * (1 - merge)
                bump = np.sin(np.linspace(0, math.pi, b - a)) ** .7
                P[a:b] *= (1 + .2 * g * bump)[:, None]; R[a:b] *= 1 + 1.05 * g * np.minimum(1, bump * 1.6)
                if g > .05 and on > .05:
                    parts += [(P[last:a + 1], R[last:a + 1], 0), (P[a:b], R[a:b], 1)]; last = b - 1
                    glow.append((P[a:b], .2 + .8 * bump, 0))
            parts.append((P[last:], R[last:], 0))
            lib.set_splines(o, parts); o.rotation_euler = turn; h.rotation_euler = turn
            h.hide_render = not glow
            if glow: lib.set_splines(h, glow)
        x, z, h, az, el = tl.twins_cam(t)
        self.cam.look(x, z, h, az=az, el=el)
