"""Bên trong tế bào: hàng nghìn túi nhỏ phát sáng, mỗi túi một cuộn DNA, trải như thành phố đêm."""
import paths, bpy, math, random
from mathutils import Vector
import common, shaders, mats, geo
import timeline as tl

def membrane(name, rim, alpha_k):
    """Màng túi: trộn alpha (không cộng sáng, vì khung trong suốt sẽ mất phần cộng)."""
    g = mats.G(name); f = g.facing()
    glint = g.math("POWER", g.lambert((-.5, -.6, .65)), 40.0)
    col = g.mix(rim, "ffffff", g.add(g.mul(glint, .9), g.mul(g.math("POWER", f, 4.0), .25)))
    al = g.add(g.add(g.mul(g.math("POWER", f, 2.0), .80), .12), g.mul(glint, .7))
    return shaders.finish(g, col, g.mul(al, alpha_k))

def emit(name, color, strength):
    g = mats.G(name); col = g.mix(color, "ffffff", g.mul(g.math("POWER", g.lambert((-.3, -.7, .6)), 6.0), .6))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); em.inputs["Strength"].default_value = strength
    o = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], o.inputs["Surface"]); return g.m

def as_mesh(curve_obj):
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(curve_obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(curve_obj); return me

def coil(name, seed, mat, rad=.028):
    """Cuộn DNA rối: một vòng kín xoắn, bán kính 1."""
    rng = random.Random(seed); a, b, c = rng.randint(2, 4), rng.randint(3, 5), rng.randint(2, 5)
    ph = [rng.uniform(0, 6.28) for _ in range(3)]; n = 260; pts = []
    for i in range(n + 1):
        t = i / n * 6.2832
        p = Vector((math.sin(a * t + ph[0]), math.sin(b * t + ph[1]), math.sin(c * t + ph[2]))) * .42
        p += Vector((math.cos(23 * t), math.sin(19 * t), math.cos(17 * t))) * .075
        pts.append(p)
    o = common.curve(name, n + 1, rad, mat); common.set_curve(o, pts)
    return as_mesh(o)

def helix_loop(x, name, m1, m2, m3, seed=2):
    """Cuộn DNA cận cảnh: xoắn kép (hai sợi + bậc) chạy theo một vòng rối."""
    def core(t):
        return Vector((math.sin(2 * t) * .62 + .18 * math.sin(5 * t), math.sin(3 * t + 1) * .45, math.sin(t + .5) * .55 * math.cos(2 * t) + .18 * math.sin(4 * t)))
    n = 900; A, B = [], []
    for i in range(n + 1):
        t = i / n * 6.2832; p = core(t); d = (core(t + .002) - core(t - .002)).normalized()
        n1 = d.orthogonal().normalized() if i == 0 else (prev - d * prev.dot(d)).normalized(); prev = n1
        n2 = d.cross(n1); w = t * 30
        off = (n1 * math.cos(w) + n2 * math.sin(w)) * .075
        A.append(p + off); B.append(p - off)
    out = []
    for nm, pts, m in ((name + "a", A, m1), (name + "b", B, m2)):
        o = common.curve(nm, len(pts), .019, m); common.set_curve(o, pts); out.append(o)
    cu = bpy.data.curves.new(name + "r", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .008; cu.materials.append(m3)
    for i in range(0, n, 6):
        sp = cu.splines.new("POLY"); sp.points.add(1)
        sp.points.foreach_set("co", [c for q in (A[i], B[i]) for c in (q.x, q.y, q.z, 1.0)])
    r = bpy.data.objects.new(name + "r", cu); bpy.context.scene.collection.objects.link(r); out.append(r)
    return out

def ground_z(x, y): return .030 * x * x + .10 * math.sin(x * 1.1 + y * .4) - .12

class City:
    def __init__(self):
        x = tl.OFF["city"]; before = set(bpy.context.scene.collection.objects); rng = random.Random(31)
        kinds = (("36d8ff", "ffd070"), ("ffb040", "7ff0ff"), ("d868ff", "ffe0a0"), ("58a0ff", "ff9ad0"))
        shells, coils = [], []
        for i, (rim, dna) in enumerate(kinds):
            bm = common.ico(f"ves{i}", 4, 1.0, membrane(f"mem{i}", rim, .92)); shells.append(bm)
            coils.append([coil(f"coil{i}{j}", i * 5 + j, emit(f"dna{i}{j}", dna, 1.05)) for j in range(2)])
        self.lights = []
        hero = Vector((x + .12, 2.75, 1.2))
        def sac(name, p, r, k):
            a = common.inst(name, shells[k], p, r); b = common.inst(name + "d", rng.choice(coils[k]), p, r * .86)
            b.rotation_euler = (rng.uniform(0, 6), rng.uniform(0, 6), rng.uniform(0, 6))
            self.lights.append((b, b.rotation_euler.z, rng.uniform(-.25, .25)))
        n = 0; y = -4.5
        while y < 34:
            step = .80 if y < 14 else 1.1
            gx = -11.0 + rng.uniform(0, .4)
            while gx < 11:
                if abs(gx) % 3.6 > .45:                                             # đại lộ
                    r = rng.uniform(.25, .44); px, py = gx + rng.uniform(-.14, .14), y + rng.uniform(-.2, .2)
                    k = rng.choices(range(4), weights=(5, 3, 1.4, 2))[0]
                    stack = 1 if rng.random() > .24 else rng.randint(2, 4)
                    z = ground_z(px, py) + r
                    for h in range(stack):
                        p = Vector((x + px, py, z))
                        if (p - hero).length > 1.15: sac(f"s{n}", p, r, k); n += 1
                        z += r * 1.75; r *= .86
                gx += step
            y += step
        dots = [common.ico(f"dot{i}", 1, 1.0, emit(f"dotm{i}", c, 1.4)) for i, c in enumerate(("7ae0ff", "ffc060", "e090ff"))]
        for i in range(3200):                                                       # hàng nghìn đèn xa
            px, py = rng.uniform(-22, 22), rng.uniform(14, 70)
            common.inst(f"far{i}", rng.choice(dots), (x + px, py, ground_z(px * .6, py) + rng.uniform(0, .5)), rng.uniform(.03, .09))
        big = common.inst("heroves", common.ico("heromem", 5, 1.0, membrane("herom", "7ae8ff", .80)), hero, .66)
        parts = helix_loop(x, "hero", emit("h1", "e8a030", 1.0), emit("h2", "20b8e8", 1.0), emit("h3", "b8a880", .8))
        self.hero = parts
        for o in parts: o.location = hero; o.scale = (.62,) * 3
        fl = [(x - 24, -10, -1.2), (x + 24, -10, -1.2), (x + 24, 40, -1.2), (x - 24, 40, -1.2)]
        g = mats.G("cfloor"); geom = g.n("ShaderNodeNewGeometry"); p = g.position()
        vo = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); vo.inputs["Scale"].default_value = .9
        g.link(geom.outputs["Position"], vo.inputs["Vector"])
        col = g.mix("04061a", "141c56", g.range(vo.outputs["Distance"], 0.0, .06, 1.0, 0.0))
        geo.mesh_from("cityfloor", fl, [(0, 1, 2, 3)], shaders.finish(g, col, g.range(p["Y"], 14.0, 34.0, 1.0, 0.0), cull=False))
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t = s["t"]
        for o, base, v in self.lights: o.rotation_euler.z = base + v * t
        for o in self.hero: o.rotation_euler = (.15 * math.sin(t * .7), .1, t * .35)
