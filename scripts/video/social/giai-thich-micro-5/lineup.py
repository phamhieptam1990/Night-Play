"""Sợi khổng lồ: góc lướt dọc (Glide) và hàng vi khuẩn thường nối đuôi bên cạnh (Line)."""
import paths, bpy, math, random
from mathutils import Vector
import common, shaders, mats, geo, filament
import timeline as tl

def made(fn):
    before = set(bpy.context.scene.collection.objects); fn()
    return [o for o in bpy.context.scene.collection.objects if o not in before]

class Glide:
    def __init__(self):
        x = tl.OFF["glide"]
        def build():
            pts = [Vector((x - 6, .5, -2.7)), Vector((x - 2, 0, -.55)), Vector((x + 2, -.05, .7)), Vector((x + 7, .8, 3.0))]
            self.f = filament.Filament("glide", pts, .72, seed=11, grains=5200, alpha=.34, grain=.34)
            # hai sợi xa, mờ: chiều sâu, không để nền trống
            for i, (dz, dy, r) in enumerate(((2.3, 2.6, .34), (-2.4, 1.8, .30))):
                p = [Vector((x - 7, dy, dz - 2.4)), Vector((x, dy + .6, dz)), Vector((x + 8, dy, dz + 2.8))]
                filament.Filament(f"far{i}", p, r, seed=20 + i, grains=500, alpha=.30, gain=.7, grain=.5)
        self.objects = made(build)

    def set(self, s): self.f.set(s["t"], 1.0, sway=.03)

def rod_mat():
    g = mats.G("rod"); f = g.facing()
    col = g.mix("7a3c08", "ffb83c", g.range(g.lambert((-.3, -.6, .75)), 0.0, 1.0))
    col = shaders.add_col(g, col, "ffe9a0", g.math("POWER", f, 2.2))
    col = shaders.add_col(g, col, "ffffff", shaders.spec(g, (-.4, -.5, .77), 30, .7))
    return shaders.finish(g, col)

def floor_mat(x0):
    g = mats.G("floor"); p = g.position()
    tc = g.n("ShaderNodeNewGeometry")
    vo = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); vo.inputs["Scale"].default_value = 1.3
    g.link(tc.outputs["Position"], vo.inputs["Vector"])
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = .5; g.link(tc.outputs["Position"], nz.inputs["Vector"])
    col = g.mix("021418", "0e4a44", g.range(nz.outputs["Fac"], .35, .68))
    col = shaders.add_col(g, col, "3ad0a8", g.mul(g.range(vo.outputs["Distance"], 0.0, .06, 1.0, 0.0), .16))
    dx = g.math("ABSOLUTE", g.math("SUBTRACT", p["X"], x0))
    al = g.mul(g.range(p["Y"], 8.0, 34.0, 1.0, 0.0), g.range(dx, 5.0, 12.0, 1.0, 0.0))
    return shaders.finish(g, col, al)

class Line:
    def __init__(self):
        x = tl.OFF["line"]; rng = random.Random(4); self.rods = []
        def build():
            pts = [Vector((x - 1.9, -9, .7)), Vector((x - 1.75, 3, 1.0)), Vector((x - 1.7, 18, .9)), Vector((x - 2.2, 130, 1.0))]
            self.f = filament.Filament("giant", pts, 1.15, seed=13, grains=9000, alpha=.34, grain=.28)
            mat = rod_mat()
            verts, faces = filament.capsule(lambda u: (Vector((0, -.13 + .26 * u, 0)), Vector((0, 1, 0)),
                                                       Vector((1, 0, 0)), Vector((0, 0, 1))), .085, n=2, segs=14, cap=6)
            me = bpy.data.meshes.new("rodme"); me.from_pydata(verts, [], faces); me.materials.append(mat)
            for poly in me.polygons: poly.use_smooth = True
            for i in range(150):
                y = -2.6 + i * .47
                o = common.inst(f"rod{i}", me, (x + .62 + .10 * math.sin(y * .5) + rng.uniform(-.02, .02), y, .09))
                o.rotation_euler = (0, 0, -.05 * math.cos(y * .5) + rng.uniform(-.06, .06))
                self.rods.append(o)
            fl = [(x - 14, -12, -.22), (x + 14, -12, -.22), (x + 14, 44, -.22), (x - 14, 44, -.22)]
            geo.mesh_from("ground", fl, [(0, 1, 2, 3)], floor_mat(x))
        self.objects = made(build)

    def set(self, s):
        t = s["t"]; self.f.set(t, .52 if s["shot"] == "lineA" else .62, sway=.0)
        front = -1.0 + 90 * tl.ramp(t, tl.C[6], tl.C[9] + .6) ** 1.6           # hàng chạy hun hút ra xa
        for i, o in enumerate(self.rods):
            y = -2.6 + i * .47; k = max(0.0, min(1.0, (front - y) / 1.2 + .25))
            o.scale = (k,) * 3; o.hide_render = k <= .01
            o.location.z = .09 + (1 - k) * .6
