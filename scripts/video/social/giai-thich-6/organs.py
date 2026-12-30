"""Phổi, đường thở, luồng khí, cơ hoành hình vòm (hít vào thì hạ), xương sườn mờ, hai dây thần kinh hoành."""
import paths, bpy, math
import numpy as np
from mathutils import Vector
import anatomy, mats, geo
from mats import knob

HILUM = Vector((0, -.015, 1.29))
DROP = .036

def dome(r, a, b):
    """Một điểm trên cơ hoành: r 0..1, góc a, b = độ hít vào."""
    x, y = .128 * r * math.cos(a), .093 * r * math.sin(a) - .004
    rim = 1.128 - .34 * y
    cup = max(0.0, 1 - r ** 2) ** .55
    two = .014 * math.exp(-((abs(x) - .062) / .045) ** 2) * (1 - r)
    z = rim + (.075 + two) * cup - DROP * b * (1 - r ** 3)
    return (x, y, z)

class Diaphragm:
    N, M = 72, 20
    def __init__(self):
        self.mat = mats.glass("dia6", "ff8a9c", power=1.1, k=.30, fill=.060, rim2="ffa882")
        self.rib_m = mats.glass("dia_f", "ffc2b8", power=.8, k=.5, fill=.25)
        verts = [dome(j / self.M, i / self.N * 6.2832, 0) for j in range(self.M + 1) for i in range(self.N)]
        faces = []
        for j in range(self.M):
            for i in range(self.N):
                a, b = j * self.N + i, j * self.N + (i + 1) % self.N
                faces.append((a, a + self.N, b + self.N, b))
        self.o = geo.mesh_from("dia", verts, faces, self.mat); self.mat.use_backface_culling = False
        self.fibres = []
        for k in range(30):
            a = k / 30 * 6.2832
            o = geo.tube(f"fib{k}", [dome(r, a, 0) for r in (.42, .6, .78, .9, .995)], .0011, self.rib_m, segs=6, n=16,
                         taper=lambda u: .35 + .65 * math.sin(math.pi * u))
            self.fibres.append((o, a))
        self.rim = geo.tube("rim", [dome(1, i / 24 * 6.2832, 0) for i in range(25)], .0022, self.rib_m, segs=8, n=96)

    def set(self, b, gain):
        pts = [c for j in range(self.M + 1) for i in range(self.N) for c in dome(j / self.M, i / self.N * 6.2832, b)]
        self.o.data.vertices.foreach_set("co", pts); self.o.data.update()
        for o, a in self.fibres:
            base = o.get("base")
            if base is None:
                base = [c for v in o.data.vertices for c in v.co]; o["base"] = base
            co = np.array(base, np.float32).reshape(-1, 3)
            r = np.sqrt((co[:, 0] / .128) ** 2 + ((co[:, 1] + .004) / .093) ** 2)
            co[:, 2] -= DROP * b * np.clip(1 - r ** 3, 0, 1)
            o.data.vertices.foreach_set("co", co.ravel()); o.data.update()
        knob(self.mat, "gain", gain); knob(self.rib_m, "gain", gain * .55)

class Lungs:
    def __init__(self):
        org = anatomy.respiratory()
        self.lung_m = mats.glass("lung6", "49aef2", power=1.7, k=.30, fill=.012, dense=.95)
        anatomy.paint(org["lungs"], self.lung_m)
        self.air_m = mats.glass("airway", "8ad8ff", power=1.6, k=.20, fill=.006)
        for k in ("larynx", "rings", "mucosa"): anatomy.paint(org[k], self.air_m)
        self.base = []
        for o in org["lungs"]:
            co = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", co)
            self.base.append((o, co.reshape(-1, 3)))
        self.flows = []
        trunk = [(0, -.168, 1.540), (0, -.135, 1.548), (0, -.075, 1.546), (0, -.035, 1.515), (0, -.040, 1.465),
                 (0, -.048, 1.425), (0, -.030, 1.365), (0, -.016, 1.305)]
        for side in (1, -1):
            pts = trunk + [(.030 * side, -.012, 1.272), (.062 * side, -.010, 1.238), (.080 * side, -.010, 1.185)]
            m = mats.flow(f"air{side}", "bff0ff", 1.0, soft=1.6, freq=34.0)
            geo.tube(f"air{side}", pts, .0045, m, segs=14, n=110)
            self.flows.append(m)

    def set(self, s):
        b = s["breath"]
        for o, co in self.base:
            c = co.copy()
            low = np.clip(-c[:, 2] / .17, 0, 1)
            c[:, 2] -= DROP * .95 * b * low
            c[:, 0] *= 1 + .06 * b; c[:, 1] *= 1 + .06 * b
            o.data.vertices.foreach_set("co", c.ravel()); o.data.update()
        knob(self.lung_m, "gain", s["lung"] * (.72 + .75 * b)); knob(self.air_m, "gain", (.6 + .4 * s["lung"]) * (.15 + .85 * s["airway"]))
        for m in self.flows:
            knob(m, "amp", s["air"]); knob(m, "phase", s["t"] * 11.0); knob(m, "head", 2.0)

class Ribs:
    def __init__(self):
        self.mat = mats.glass("rib", "bfe4ff", power=1.4, k=.22, fill=.012)
        self.objs = []
        for i in range(7):
            z = 1.375 - i * .030; wx = .080 + .052 * math.sin(min(1, (i + 1.2) / 6.5) * 1.57)
            wy = .066 + .022 * math.sin(min(1, (i + 1) / 6) * 1.57)
            for side in (1, -1):
                pts = []
                for k in range(9):
                    a = k / 8 * 2.75
                    pts.append((side * max(.012, wx * math.sin(a) if a < 2.4 else wx * math.sin(a) * .8),
                                .010 + wy * math.cos(a), z - .045 * (1 - math.cos(a)) / 2))
                o = geo.tube(f"rib{i}{side}", pts, .0030, self.mat, segs=8, n=40,
                             taper=lambda u: min(1, .4 + u * 5, (1 - u) * 5 + .3))
                self.objs.append(o)

    def set(self, s):
        b = s["breath"]
        for o in self.objs: o.scale = (1 + .045 * b, 1 + .05 * b, 1); o.location.z = .008 * b
        knob(self.mat, "gain", s["ribs"])

def pulse_material(name, color, base, amp, width):
    g = mats.G(name); u = g.attr("u"); head = g.val("head", -1.0)
    d = g.math("DIVIDE", g.math("SUBTRACT", u, head), width)
    band = g.math("POWER", 2.718, g.mul(g.mul(d, d), -1.0))
    soft = g.math("POWER", g.math("SUBTRACT", 1.0, g.facing()), .8)
    st = g.add(g.mul(g.val("base", base), soft), g.mul(band, amp, soft, g.val("amp", 1.0)))
    return g.additive(color, g.mul(st, g.val("gain", 1.0)))

class Phrenic:
    """Từ hành não xuống tuỷ cổ, tách hai bên ở C3-C5, chạy cạnh tim/trung thất xuống cơ hoành."""
    def __init__(self):
        self.core = pulse_material("nerve", "ffe89a", .55, 2.6, .055)
        self.halo = pulse_material("nerve_h", "ffd070", .0, .75, .075)
        self.paths = []
        for side in (1, -1):
            sx = .0022 * side
            pts = [(sx, -.010, 1.545), (sx, .004, 1.522), (sx, .010, 1.495), (.008 * side, .006, 1.470),
                   (.026 * side, -.020, 1.440), (.034 * side, -.046, 1.395), (.036 * side, -.064, 1.335),
                   (.046 * side, -.068, 1.270), (.058 * side, -.058, 1.232), (.066 * side, -.046, 1.200)]
            geo.tube(f"ph{side}", pts, .0017, self.core, segs=8, n=150)
            geo.tube(f"phh{side}", pts, .0065, self.halo, segs=12, n=150)
            self.paths.append(geo.Path(pts))

    def set(self, s):
        for m in (self.core, self.halo): knob(m, "head", s["head"]); knob(m, "gain", s["nerve"] * s["near"])
        knob(self.halo, "gain", s["nerve"] * s["near"] ** 3)      # sát máy thì quầng không được loá
