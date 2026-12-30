"""Sợi tế bào khổng lồ: ống thanh, nhẵn, đầu bo tròn đều; vỏ ngọc trai trong, hạt li ti bên trong.
Không đốt, không thon đuôi, chỉ đung đưa nhẹ theo nước."""
import paths, bpy, math, random
from mathutils import Vector
import common, shaders, mats, geo
from mats import knob

def pearl(name, alpha=.42, gain=1.0):
    g = mats.G(name); f = g.facing()
    col = g.mix("6fb8e8", "dcb4ff", g.range(f, .05, .42))
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 7.0; nz.inputs["Distortion"].default_value = 1.0
    tc = g.n("ShaderNodeTexCoord"); g.link(tc.outputs["Object"], nz.inputs["Vector"])
    col = g.mix(col, "ffc8e4", g.range(nz.outputs["Fac"], .48, .66))
    col = g.mix(col, "96ffee", g.range(f, .35, .72))
    col = g.mix(col, "fff0d8", g.range(f, .72, .98))
    lam = g.lambert((-.5, -.6, .62))
    col = shaders.add_col(g, col, "ffffff", g.mul(g.math("POWER", lam, 26.0), .9))
    col = shaders.add_col(g, col, "ffb8e6", g.mul(g.math("POWER", g.lambert((.8, -.3, -.3)), 3.0), .45))
    col = g.mix("000000", col, g.val("gain", gain))
    al = g.add(g.range(g.math("POWER", f, 1.5), 0.0, .80, alpha, .96), g.mul(g.math("POWER", lam, 26.0), .6))
    return shaders.finish(g, col, al)

def capsule(path, radius, n=90, segs=24, cap=6):
    """Đỉnh và mặt của ống hai đầu bo tròn; path(u) -> (điểm, tiếp tuyến, n1, n2)."""
    rings = []
    for i in range(cap, 0, -1):
        a = i / cap * math.pi / 2; p, tg, a1, a2 = path(0.0)
        rings.append((p - tg * radius * math.sin(a), a1, a2, radius * max(.04, math.cos(a))))
    for i in range(n + 1):
        p, tg, a1, a2 = path(i / n); rings.append((p, a1, a2, radius))
    for i in range(1, cap + 1):
        a = i / cap * math.pi / 2; p, tg, a1, a2 = path(1.0)
        rings.append((p + tg * radius * math.sin(a), a1, a2, radius * max(.04, math.cos(a))))
    verts = [p + (a1 * math.cos(k / segs * 6.2832) + a2 * math.sin(k / segs * 6.2832)) * r
             for p, a1, a2, r in rings for k in range(segs)]
    faces = []
    for i in range(len(rings) - 1):
        for k in range(segs):
            a, b = i * segs + k, i * segs + (k + 1) % segs
            faces.append((a, a + segs, b + segs, b))
    return verts, faces

class Filament:
    def __init__(self, name, pts, radius, seed=1, grains=200, alpha=.42, gain=1.0, inner=True, grain=1.0):
        rng = random.Random(seed); self.path = geo.Path(pts); self.base = pts[0].copy()
        self.mat = pearl(name + "m", alpha, gain); self.core = None; self.seed = seed
        v, f = capsule(self.path.at, radius)
        self.shell = geo.mesh_from(name, v, f, self.mat)
        self.parts = [self.shell]
        if inner:                                   # không bào trung tâm: ống trong mờ hơn
            v, f = capsule(lambda u: self.path.at(.03 + .94 * u), radius * .58, n=70, segs=16)
            self.core = pearl(name + "c", .10, .7)
            self.parts.append(geo.mesh_from(name + "core", v, f, self.core))
        self.gm = mats.glow(name + "g", "fff4dc", 1.8)
        me = common.ico(name + "gr", 1, 1.0, self.gm)
        for i in range(grains):                     # túi nhỏ trong lớp vỏ
            p, tg, a1, a2 = self.path.at(rng.uniform(.01, .99)); an = rng.uniform(0, 6.2832)
            q = p + (a1 * math.cos(an) + a2 * math.sin(an)) * radius * rng.uniform(.66, .86)
            self.parts.append(common.inst(f"{name}gr{i}", me, q, radius * rng.uniform(.06, .15) * grain))
        self.homes = [o.location.copy() for o in self.parts]

    def set(self, t, gain=1.0, sway=0.0, sq=1.0):
        d = Vector((math.sin(t * 1.1 + self.seed), 0, .4 * math.sin(t * .8 + self.seed * 2))) * sway
        for o, h in zip(self.parts, self.homes): o.location = h + d
        knob(self.mat, "gain", gain); knob(self.gm, "gain", 1.4 * gain)

class Lone:
    """Một sợi sáng giữa bóng tối (quãng im trước điều bất ngờ)."""
    def __init__(self):
        import timeline as tl
        x = tl.OFF["lone"]; before = set(bpy.context.scene.collection.objects)
        pts = [Vector((x - .55, .25, -1.5)), Vector((x + .12, 0, 0)), Vector((x + .48, -.2, 1.55))]
        self.f = Filament("lone", pts, .11, seed=5, grains=700, alpha=.34)
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        self.f.set(s["t"], 1.05 + .35 * s["k"], sway=.02)
