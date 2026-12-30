"""Đạo cụ: đường mũi-họng-miệng (khép khi sưng), thực quản, vòng mở, sóng tiếng."""
import math
from mathutils import Vector
import mats, geo

Z0 = 1.393  # cao độ lối mở: ngay dưới sụn nhẫn, phía trước cổ
SWELL_Z = 1.474
NOSE = [(0, -.149, 1.537), (0, -.128, 1.556), (0, -.095, 1.566), (0, -.060, 1.562), (0, -.036, 1.540),
        (0, -.029, 1.505), (0, -.032, 1.474), (0, -.040, 1.455), (0, -.043, 1.436)]
MOUTH = [(0, -.146, 1.512), (0, -.110, 1.514), (0, -.072, 1.521), (0, -.046, 1.516), (0, -.031, 1.498),
         (0, -.031, 1.485)]

class Passage:
    """Đường thở phía trên: thành ống phồng đỏ và khép lại theo mức close."""
    SEG, N = 22, 90

    def __init__(self, name, points, radius):
        self.path = geo.Path(points); self.r = radius; self.close = None
        self.wall = self.make(name, mats.glass(name, "5fd8ff", power=1.8, k=.21, fill=.007, ends=True), 1.0)
        self.red = [(self.make(f"{name}_s{i}", self.red_mat(f"{name}_red{i}", strength), scale), scale)
                    for i, (scale, strength) in enumerate(((1.0, 1.1), (1.5, .60), (2.1, .28), (2.6, .12)))]

    def red_mat(self, name, strength):
        g = mats.G(name); z = g.position()["Z"]
        band = g.math("POWER", g.range(g.math("ABSOLUTE", g.math("SUBTRACT", z, SWELL_Z)), 0.0, .030, 1, 0), 1.3)
        body = g.add(g.mul(g.math("POWER", g.facing(), 1.2), .7), .3)
        return g.additive("ff7a7a", g.mul(band, body, g.val("gain", 0.0), strength))

    def verts(self, close, scale):
        samples = [self.path.at(i / self.N) for i in range(self.N + 1)]
        radii = []
        for s in samples:
            d = s[0].z - SWELL_Z
            inner = self.r * (1 - .93 * close * math.exp(-(d / .0125) ** 2))
            radii.append(inner + self.r * (scale - 1) * close * math.exp(-(d / .019) ** 2))
        return geo.rings([s[0] for s in samples], [(s[2], s[3]) for s in samples], radii, self.SEG)

    def make(self, name, mat, scale):
        S = self.SEG
        faces = [(i * S + k, i * S + k + S, i * S + (k + 1) % S + S, i * S + (k + 1) % S)
                 for i in range(self.N) for k in range(S)]
        return geo.mesh_from(name, self.verts(0, scale), faces, mat,
                             [i / self.N for i in range(self.N + 1) for _ in range(S)])

    def set(self, close):
        for o, scale in self.red:
            o.hide_render = close < .01; mats.knob(o.data.materials[0], "gain", close)
        if self.close == close: return
        for o, scale in [(self.wall, 1.0)] + self.red:
            o.data.vertices.foreach_set("co", [c for v in self.verts(close, scale) for c in v])
            o.data.update()
        self.close = close

def esophagus(center):
    eso = mats.glass("eso", "8b7cff", power=1.5, k=.26, fill=.010, ends=True)
    pts = [(0, -.022, 1.487), (0, -.004, 1.447)]
    for z in (1.40, 1.35, 1.30, 1.23, 1.15):
        c = center(z); pts.append((0.004 if z > 1.3 else .012, max(c.y, -.02) + .028, z))
    geo.tube("eso", pts, .009, eso, segs=20)

class Rings:
    """ring: vòng mở; flash: vòng nhỏ loé ở đoạn mở đầu; beam: luồng sáng vào khí quản; scar: dấu vòng sau khi rút ống."""
    def __init__(self, y):
        self.items = []
        def circle(tag, r, th, color, strength, key):
            m = mats.glow(tag, color, strength)
            pts = [Vector((math.cos(i / 40 * 6.2832) * r, y - .002, Z0 + math.sin(i / 40 * 6.2832) * r)) for i in range(41)]
            self.items.append((geo.tube(tag, pts, th, m, segs=8), m, strength, key))
        circle("op1", .0080, .00105, "e6fff9", 1.2, "ring"); circle("op2", .0135, .0005, "35ffd8", .8, "ring")
        circle("op3", .0200, .00035, "35ffd8", .42, "ring"); circle("scar", .0052, .0006, "8ffff0", .75, "scar")
        circle("fl1", .0062, .0009, "f0fffc", 1.4, "flash"); circle("fl2", .0125, .0004, "35ffd8", .7, "flash")
        def extra(o, m, strength, key): self.items.append((o, m, strength, key))
        m = mats.glow("beam", "bffff0", .2)
        extra(geo.tube("beam", [(0, y, Z0), (0, y + .030, Z0 - .006)], .0065, m, segs=20,
                       taper=lambda u: 1 - u * .3), m, .2, "beam")
        m = mats.glow("oph", "35ffd8", .12, soft=2.4)
        extra(geo.sphere("op_h", (0, y, Z0), .026, m, 3), m, .12, "ring")
        m = mats.glow("flh", "8dffe8", .5, soft=2.6)
        extra(geo.sphere("fl_h", (0, y, Z0), .022, m, 3), m, .5, "flash")

    def set(self, s):
        for o, m, strength, key in self.items:
            o.hide_render = s[key] < .02
            mats.knob(m, "gain", strength * s[key] * (1 + .18 * math.sin(s["t"] * 7)))

class Waves:
    def __init__(self, center=(0, -.160, 1.509)):
        c = Vector(center); self.items = []
        for i in range(4):
            r = .018 + i * .019; m = mats.glow(f"wave{i}", "ffd27a", 0)
            pts = [c + Vector((0, -math.cos(a) * r, math.sin(a) * r)) for a in [(-.85 + 1.7 * k / 30) for k in range(31)]]
            o = geo.tube(f"wave{i}", pts, .0019 - i * .0002, m, taper=lambda u: math.sin(math.pi * (.04 + .92 * u)), segs=10)
            self.items.append((o, m, i))

    def set(self, level, t):
        for o, m, i in self.items:
            o.hide_render = level < .02
            mats.knob(m, "gain", level * (.35 + .9 * (0.5 + 0.5 * math.sin(t * 9 - i * 1.6))) * (1 - i * .17))
