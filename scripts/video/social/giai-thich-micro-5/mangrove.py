"""Dưới nước rừng ngập mặn: mặt nước gợn sáng, rễ đước, lá chìm phủ sợi óng ánh đung đưa theo nước."""
import paths, bpy, math, random
from mathutils import Vector, noise
import common, shaders, mats, geo, filament
import timeline as tl

def caustic(g, scale, phase):
    geom = g.n("ShaderNodeNewGeometry")
    vo = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); vo.voronoi_dimensions = "4D"
    vo.inputs["Scale"].default_value = scale
    g.link(geom.outputs["Position"], vo.inputs["Vector"]); g.link(g.val("phase", phase), vo.inputs["W"])
    return g.math("POWER", g.range(vo.outputs["Distance"], 0.0, .16, 1.0, 0.0), 2.0)

def surface_mat():
    g = mats.G("water"); c = caustic(g, .9, 0.0); p = g.position()
    col = g.mix("2aa8a0", "e8fff0", c)
    al = g.mul(g.add(.25, g.mul(c, .75)), g.range(p["Y"], 6.0, 22.0, 1.0, 0.0))
    return shaders.finish(g, col, al, cull=False)

def mud_mat():
    g = mats.G("mud"); c = caustic(g, 1.5, 3.0); p = g.position()
    geom = g.n("ShaderNodeNewGeometry")
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.2; nz.inputs["Detail"].default_value = 9
    g.link(geom.outputs["Position"], nz.inputs["Vector"])
    col = g.mix("03161a", "2c3a1c", g.range(nz.outputs["Fac"], .35, .7))
    col = shaders.add_col(g, col, "b8e890", g.mul(c, .22))
    col = g.mix(col, "0a5458", g.range(p["Y"], 2.0, 16.0, 0.0, 1.0))
    return shaders.finish(g, col, g.range(p["Y"], 12.0, 24.0, 1.0, 0.0), cull=False)

def root_mat():
    g = mats.G("root"); p = g.position(); f = g.facing()
    geom = g.n("ShaderNodeNewGeometry")
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 7; g.link(geom.outputs["Position"], nz.inputs["Vector"])
    col = g.mix("0a1410", "4a3a1e", g.mul(g.range(nz.outputs["Fac"], .35, .65), g.lambert((-.2, -.4, .9))))
    col = shaders.add_col(g, col, "d8c060", g.mul(g.math("POWER", g.lambert((.2, -.2, .95)), 3.0), .45))
    col = shaders.add_col(g, col, "50e0c0", g.mul(g.math("POWER", f, 2.5), .45))
    col = g.mix(col, "0c5c60", g.range(p["Y"], 1.5, 12.0, 0.0, .95))
    return shaders.finish(g, col, cull=False)

def leaf_mat(name, dark, light):
    g = mats.G(name); u = g.attr("u"); v = g.attr("v"); av = g.math("ABSOLUTE", v)
    rib = g.range(av, .0, .07, 1.0, 0.0)
    veins = g.math("SINE", g.math("MULTIPLY", g.math("SUBTRACT", u, g.mul(av, .22)), 48.0))
    veins = g.mul(g.range(veins, .90, 1.0), g.range(av, .05, .9, 1.0, .1))
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 5; nz.inputs["Detail"].default_value = 8
    tc = g.n("ShaderNodeTexCoord"); g.link(tc.outputs["Object"], nz.inputs["Vector"])
    col = g.mix(dark, light, g.range(nz.outputs["Fac"], .35, .68))
    col = shaders.add_col(g, col, "d8c868", g.mul(g.add(rib, veins), .38))
    col = shaders.add_col(g, col, "a0f0b0", g.mul(g.range(av, .75, 1.0), .22))
    return shaders.finish(g, col, cull=False)

def leaf(name, rng, mat):
    nu, nv = 30, 13; verts, faces, us, vs = [], [], [], []
    for i in range(nu):
        u = i / (nu - 1); w = .34 * math.sin(math.pi * min(.999, u ** .85)) ** .8 * (1 - .25 * u)
        for k in range(nv):
            v = k / (nv - 1) * 2 - 1
            z = .10 * v * v * w * 3 + .05 * math.sin(u * 5 + v * 2) * w
            verts.append(((u - .5) * 1.4, v * w, z)); us.append(u); vs.append(v)
    for i in range(nu - 1):
        for k in range(nv - 1):
            a = i * nv + k; faces.append((a, a + nv, a + nv + 1, a + 1))
    o = geo.mesh_from(name, verts, faces, mat, us)
    o.data.attributes.new("v", "FLOAT", "POINT").data.foreach_set("value", vs)
    return o

def thread_mesh(name, h, r, bend, mat):
    pts = [Vector((0, 0, 0)), Vector((bend * .25, 0, h * .5)), Vector((bend, 0, h))]
    path = geo.Path(pts); v, f = filament.capsule(path.at, r, n=20, segs=10, cap=4)
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    return me

class Mangrove:
    def __init__(self):
        x = tl.OFF["mangrove"]; before = set(bpy.context.scene.collection.objects); rng = random.Random(21)
        n = 120; verts = [(x - 16 + 32 * i / (n - 1), -8 + 36 * j / (n - 1),
                           .28 * noise.noise(Vector((i * .12, j * .12, 0))) - .12) for j in range(n) for i in range(n)]
        faces = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)]
        geo.mesh_from("mudbed", verts, faces, mud_mat())
        self.water = surface_mat()
        geo.mesh_from("surface", [(x - 30, -10, 7.4), (x + 30, -10, 7.4), (x + 30, 30, 7.4), (x - 30, 30, 7.4)], [(0, 1, 2, 3)], self.water)
        rm = root_mat()
        def root(i, bx, by, top, spread, r):
            a = rng.uniform(0, 6.28)
            p = [Vector((x + bx, by, top)), Vector((x + bx + spread * .35, by, top * .80)),
                 Vector((x + bx + spread * .8, by + .3 * math.sin(a), top * .42)), Vector((x + bx + spread, by + .4 * math.sin(a), -.2))]
            geo.tube(f"root{i}", p, r, rm, taper=lambda u: 1.25 - .5 * u, segs=10, n=40)
        k = 0
        for cx, cy, r in ((-3.3, 2.2, .17), (3.5, 3.2, .19), (-1.8, 6.5, .15), (1.6, 8.5, .16), (-5.5, 7, .2), (5.8, 8, .2)):
            for j in range(6):
                root(k, cx + rng.uniform(-.4, .4), cy + rng.uniform(-.5, .5), 7.6, rng.uniform(-2.2, 2.2), r * rng.uniform(.6, 1.0)); k += 1
        for j in range(26):
            root(k, rng.uniform(-10, 10), rng.uniform(10, 18), 7.6, rng.uniform(-2, 2), rng.uniform(.08, .16)); k += 1
        leaves = [leaf_mat("leafa", "10301c", "4c6a20"), leaf_mat("leafb", "2a2208", "8a6418"), leaf_mat("leafc", "0c2c24", "246048")]
        hero = [(-1.0, -.7, .16, .5, 1.6), (.75, -1.15, .22, -.6, 1.75), (.0, .7, .12, 2.2, 1.5), (1.9, .5, .15, .2, 1.6),
                (-2.2, .9, .10, -1.1, 1.7), (.1, -2.6, .08, .1, 1.5)]
        spots = [(a, b, c, d, e) for a, b, c, d, e in hero]
        spots += [(rng.uniform(-6, 6), rng.uniform(-1, 9), rng.uniform(.04, .2), rng.uniform(0, 6.28), rng.uniform(.8, 1.5)) for _ in range(55)]
        fm = [filament.pearl("th1", .55, 1.0), filament.pearl("th2", .50, .9)]
        meshes = [thread_mesh(f"tm{i}", h, r, b, fm[i % 2]) for i, (h, r, b) in enumerate(
            ((.95, .017, .26), (.75, .016, -.20), (1.15, .018, -.32), (.55, .015, .14), (.85, .017, .36)))]
        self.threads = []
        for i, (lx, ly, lz, rz, sc) in enumerate(spots):
            o = leaf(f"leaf{i}", rng, leaves[i % 3]); o.location = (x + lx, ly, lz); o.scale = (sc,) * 3
            o.rotation_euler = (rng.uniform(-.15, .2), rng.uniform(-.15, .15), rz)
            for j in range(14 if i < 4 else 7 if i < 6 else 3):
                u, v = rng.uniform(-.55, .55), rng.uniform(-.2, .2)
                px = lx + sc * (u * math.cos(rz) - v * math.sin(rz)); py = ly + sc * (u * math.sin(rz) + v * math.cos(rz))
                t = common.inst(f"th{i}_{j}", rng.choice(meshes), (x + px, py, lz + .02), rng.uniform(.6, 1.15))
                self.threads.append((t, rng.uniform(-.28, .28), rng.uniform(-.2, .2), rng.uniform(-.4, .4), px))
        path = geo.Path([Vector((0, 0, 0)), Vector((-.10, 0, .48)), Vector((.02, 0, .95)), Vector((.24, 0, 1.45))])
        v, f = filament.capsule(path.at, .030, n=60, segs=18, cap=6)
        self.hero = geo.mesh_from("herothread", v, f, filament.pearl("heroth", .66, 1.05))
        self.hero.location = (x + .20, -1.2, .2)
        dot = common.ico("herogr", 1, 1.0, mats.glow("herog", "fff4dc", 1.6))
        for i in range(150):
            p, tg, a1, a2 = path.at(rng.uniform(.02, .98)); an = rng.uniform(0, 6.2832)
            o = common.inst(f"hg{i}", dot, p + (a1 * math.cos(an) + a2 * math.sin(an)) * .023, rng.uniform(.0018, .0045))
            o.parent = self.hero
        for i in range(10):                                   # lá đang chìm
            o = leaf(f"fall{i}", rng, leaves[i % 3]); o.location = (x + rng.uniform(-4, 4), rng.uniform(1, 7), rng.uniform(1.8, 5.5))
            o.scale = (rng.uniform(.3, .6),) * 3; o.rotation_euler = (rng.uniform(0, 3), rng.uniform(0, 3), rng.uniform(0, 6))
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t = s["t"]
        mats.knob(self.water, "phase", t * .5)
        for o, lx, ly, ph, px in self.threads:
            o.rotation_euler = (ly, lx + .24 * math.sin(t * 1.9 - px * 1.3), ph)
        self.hero.rotation_euler.y = .10 * math.sin(t * 1.5)
