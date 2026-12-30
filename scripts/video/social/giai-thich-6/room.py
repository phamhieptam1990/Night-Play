"""Phòng ngủ đêm: nệm có vệt trăng qua cửa sổ, gối sau đầu, chăn mỏng phủ từ hông (vẫn thấy chân)."""
import paths, bpy, bmesh, math
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
import mats, geo, shaders
from mats import knob

AZ = math.radians(36)
N = Vector((-math.sin(AZ), math.cos(AZ), 0))      # hướng từ máy vào nệm
R = Vector((math.cos(AZ), math.sin(AZ), 0))       # sang phải màn hình
UP = Vector((0, 0, 1))
BED = .25

def at(s, z, d): return R * s + N * d + UP * z

def sheet_material():
    g = mats.G("bed"); pos = g.n("ShaderNodeNewGeometry")
    def dot(v):
        n = g.n("ShaderNodeVectorMath", operation="DOT_PRODUCT"); n.inputs[1].default_value = v
        g.link(pos.outputs["Position"], n.inputs[0]); return n.outputs["Value"]
    s, z = dot(R), g.position()["Z"]
    a = g.add(g.mul(s, .86), g.mul(z, .50)); b = g.add(g.mul(s, -.50), g.mul(z, .86))
    pane = lambda v, lo, hi, soft=.05: g.mul(g.range(v, lo - soft, lo + soft), g.range(v, hi - soft, hi + soft, 1, 0))
    moon = g.mul(g.math("MINIMUM", g.add(pane(a, .34, .54), pane(a, .62, .82)), 1.0),
                 g.math("MINIMUM", g.add(pane(b, .60, 1.02), pane(b, 1.10, 1.60)), 1.0))
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5.0; nz.inputs["Detail"].default_value = 2.0
    g.link(pos.outputs["Position"], nz.inputs["Vector"])
    col = g.mix("070a1c", "101a3a", g.range(nz.outputs["Fac"], .35, .7))
    col = g.mix(col, "33528c", g.mul(moon, .85))
    fall = g.range(g.math("ABSOLUTE", s), .45, 1.3, 1.0, .35)
    col = g.mix("000000", col, g.mul(fall, g.val("gain", 1.0)))
    return shaders.out(g, col)

def cloth_material(name, dark, mid, light, alpha=None):
    g = mats.G(name)
    col = g.mix(dark, mid, g.range(g.lambert((-.75, -.35, .55)), .05, .75))
    col = g.mix(col, light, g.mul(g.math("POWER", g.lambert((-.55, -.55, .62)), 5.0), .75))
    col = g.mix("000000", col, g.val("gain", 1.0))
    if alpha is None: return shaders.out(g, col)
    al = g.add(alpha, g.mul(g.math("POWER", g.facing(), 2.0), .3))
    return shaders.out(g, col, g.mul(al, g.val("alpha", 1.0)), blended=True)

def pillow(mat):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=6, radius=1)
    c = at(.0, 1.615, .185)
    pw = lambda v, e: math.copysign(abs(v) ** e, v)
    tilt = math.radians(-12)
    for v in bm.verts:
        d = v.co.copy()
        s, z, d_ = pw(d.dot(Vector((1, 0, 0))), .6) * .23, pw(d.z, .7) * .16, d.y * .062
        d_ *= 1 - .45 * (abs(s) / .23) ** 4 - .45 * (abs(z) / .16) ** 4
        d_ += .012 * noise.noise(Vector((s * 14, z * 14, d_)))
        d_ += .030 * math.exp(-(s / .09) ** 2 - ((z + .01) / .09) ** 2) * (1 if d.y < 0 else 0)   # lõm chỗ đầu
        s, z = s * math.cos(tilt) - z * math.sin(tilt), s * math.sin(tilt) + z * math.cos(tilt)
        v.co = c + R * s + UP * z + N * d_
    me = bpy.data.meshes.new("pillow"); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    return geo.obj("pillow", me, mat)

def blanket(mat, edge, skin):
    """Độ nhô = chỗ cao nhất của cơ thể dưới chăn, loang rộng rồi làm mờ nhiều lần: nếp mềm, không gãy góc."""
    tree = BVHTree.FromPolygons([v.co for v in skin.data.vertices], [p.vertices for p in skin.data.polygons])
    ns, nz = 120, 110
    ss = np.linspace(-.70, .66, ns); zz = np.linspace(-.12, .955, nz)
    h = np.zeros((nz, ns))
    for j, z in enumerate(zz):
        for i, s in enumerate(ss):
            hit = tree.ray_cast(at(s, z, -1.2), N)[0]
            if hit is not None: h[j, i] = max(0.0, BED - hit.dot(N))
    def around(a):
        p = np.pad(a, 1, "edge"); return p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    for _ in range(4): h = np.maximum.reduce([h, *around(h)])
    for _ in range(90): h = sum(around(h)) / 4
    top = lambda s: .935 + .030 * math.sin(s * 6 + 1) - .05 * s
    verts, faces = [], []
    for j in range(nz):
        for i, s in enumerate(ss):
            z = -.12 + (top(s) + .12) * j / (nz - 1)
            y = np.interp(z, zz, h[:, i])
            fold = .014 * noise.noise(Vector((s * 9 + z * 6, z * 3, 0))) + .004 * math.sin((s + z * .6) * 46)
            verts.append(at(s, z, BED - .012 - y * 1.04 + fold))
    for j in range(nz - 1):
        for i in range(ns - 1):
            a = j * ns + i; faces.append((a, a + 1, a + ns + 1, a + ns))
    o = geo.mesh_from("blanket", verts, faces, mat)
    hem = [verts[(nz - 1) * ns + i] - N * .006 for i in range(0, ns, 6)]
    geo.tube("hem", hem, .011, edge, segs=10, n=120)
    return o

class Room:
    def __init__(self, skin):
        before = set(bpy.data.objects)
        self.sheet = sheet_material()
        geo.mesh_from("bed", [at(-4, -3, BED), at(4, -3, BED), at(4, 5, BED), at(-4, 5, BED)], [(0, 1, 2, 3)], self.sheet)
        self.pillow = cloth_material("pillow", "1c2656", "48589c", "a8b8ee")
        pillow(self.pillow)
        self.cloth = cloth_material("blanket", "1a1c52", "44489a", "93a0ee", alpha=.66)
        self.hem = cloth_material("hem", "23286a", "4a54a8", "a0b0f4", alpha=.7)
        blanket(self.cloth, self.hem, skin)
        self.objects = [o for o in bpy.data.objects if o not in before]

    def set(self, s):
        k = s["room"]
        for o in self.objects: o.hide_render = k < .01
        knob(self.sheet, "gain", k); knob(self.pillow, "gain", k); knob(self.hem, "gain", k * .85); knob(self.hem, "alpha", k)
        knob(self.cloth, "gain", k); knob(self.cloth, "alpha", k)
