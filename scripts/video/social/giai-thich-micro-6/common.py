"""Đồ dùng chung trong Blender: lưới, chất liệu đặc/thạch."""
import paths, bpy, bmesh, math
from mathutils import Vector, noise
import geo, mats
from mats import knob

def V(x, z, y=0.0): return Vector((x, y, z))

def ico(name, sub, r, mat, bump=0.0, freq=1.6):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if bump:
        for v in bm.verts: v.co *= 1 + bump * noise.noise(v.co * freq / r)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

def inst(name, me, loc=(0, 0, 0), scale=(1, 1, 1)):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.scale = scale if hasattr(scale, "__len__") else (scale,) * 3
    return o

def lit(name, dark, mid, light, rim, glow=1.0, rimk=.75):
    """Vật đặc phát sáng có khối. Núm 'gain'."""
    g = mats.G(name); lam = g.lambert((-.45, -.65, .6))
    col = g.mix(dark, mid, g.range(lam, 0.0, .7))
    col = g.mix(col, light, g.mul(g.math("POWER", lam, 8.0), .8))
    col = g.mix(col, rim, g.mul(g.math("POWER", g.facing(), 2.2), rimk))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", glow), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    return g.m

def jelly(name, core, mid, rim, a0=.34, a1=.96, grain=.12):
    """Thạch thủy tinh: giữa trong, mép đục sáng, hạt li ti; chỉ vẽ lớp trước. Núm 'gain', 'alpha'."""
    g = mats.G(name); f = g.facing()
    col = g.mix(core, mid, g.range(f, .0, .55))
    col = g.mix(col, rim, g.math("POWER", f, 2.6))
    lam = g.lambert((-.5, -.6, .62))
    col = g.mix(col, "ffffff", g.mul(g.math("POWER", lam, 22.0), .85))
    al = g.add(g.range(g.math("POWER", f, 1.7), 0.0, .85, a0, a1), g.mul(g.math("POWER", lam, 22.0), .5))
    if grain:
        tc = g.n("ShaderNodeTexCoord"); nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 4.2
        g.link(tc.outputs["Object"], nz.inputs["Vector"])
        al = g.add(al, g.mul(g.range(nz.outputs["Fac"], .56, .72), grain))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", 1.0), em.inputs["Strength"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.mul(g.math("MINIMUM", al, 1.0), g.val("alpha", 1.0)), mix.inputs[0])
    g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True; g.m.use_transparency_overlap = False
    return g.m

def curve(name, n, rad, mat):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = rad; cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY"); sp.points.add(n - 1)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat)
    return o

def set_curve(o, pts, radii=None):
    sp = o.data.splines[0]
    sp.points.foreach_set("co", [c for p in pts for c in (p[0], p[1], p[2], 1.0)])
    if radii: sp.points.foreach_set("radius", radii)
    o.data.update_tag()

class Arc:
    """Bảng độ dài cung của một đường chạy -> lấy điểm cách vị trí hiện tại một đoạn về phía sau."""
    def __init__(self, fn, t0=-3.0, t1=23.0, dt=1 / 120):
        self.fn, self.t0, self.dt = fn, t0, dt
        self.p = [fn(t0 + i * dt) for i in range(int((t1 - t0) / dt) + 1)]; self.l = [0.0]
        for a, b in zip(self.p, self.p[1:]): self.l.append(self.l[-1] + math.dist(a, b))

    def behind(self, t, d):
        x = max(0.0, min((t - self.t0) / self.dt, len(self.p) - 2)); i = int(x)
        s = self.l[i] + (self.l[i + 1] - self.l[i]) * (x - i) - d
        if s <= 0: return self.p[0]
        lo, hi = 0, len(self.l) - 2
        while lo < hi:
            m = (lo + hi + 1) // 2
            if self.l[m] <= s: lo = m
            else: hi = m - 1
        a, b = self.p[lo], self.p[lo + 1]; dl = self.l[lo + 1] - self.l[lo]; k = (s - self.l[lo]) / dl if dl > 1e-9 else 0
        return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
