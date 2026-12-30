"""Não: đại não mờ, tiểu não, thân não (trung não, cầu não, hành não) nối tuỷ sống, cụm tế bào giữ nhịp."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, noise
import mats, geo
from mats import knob

def fold_mesh(name, center, radii, mat, sub=6, freq=44.0, depth=.085, stripes=0, gap=0.0):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    c = Vector(center); vals = []
    for v in bm.verts:
        d = v.co.copy(); p = Vector((d.x * radii[0], d.y * radii[1], d.z * radii[2]))
        if stripes:
            k = abs(math.sin(p.z * stripes + noise.noise(p * 60) * 1.2))
        else:
            n = noise.noise(p * freq + Vector((7, 3, 1))) + .35 * noise.noise(p * freq * 2.1)
            k = min(1.0, abs(n) * 3.2)
        groove = max(0.0, 1 - abs(d.x) / .10) if gap else 0.0   # khe giữa hai bán cầu
        s = 1 - depth * (1 - k) - gap * groove
        if d.z < -.35 and not stripes: p.z = -.35 * radii[2] + (p.z + .35 * radii[2]) * .45
        v.co = c + p * s; vals.append(k)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.attributes.new("u", "FLOAT", "POINT").data.foreach_set("value", vals)
    return geo.obj(name, me, mat)

def folded(name, color, rim, fill, ridge):
    """Kính có nếp: gờ sáng hơn rãnh. Núm 'gain'."""
    g = mats.G(name); u = g.attr("u"); f = g.facing()
    total = g.add(g.mul(g.math("POWER", f, 2.2), .22), g.add(fill, g.mul(g.range(u, .25, .9), ridge)))
    total = g.add(total, g.mul(g.math("POWER", g.lambert((-.2, -.8, .55)), 6.0), g.range(u, .3, 1), ridge * 1.6))
    col = g.mix(color, rim, g.math("POWER", f, 1.5))
    return g.additive(col, g.mul(total, g.val("gain", 1.0)))

# thân não: (tâm, bán kính ngang x, bán kính trước sau y)
STEM = [((0, -.029, 1.642), .0135, .0150), ((0, -.026, 1.630), .0122, .0130), ((0, -.022, 1.614), .0100, .0095), ((0, -.026, 1.598), .0112, .0105), ((0, -.031, 1.584), .0140, .0150),
        ((0, -.031, 1.572), .0142, .0160), ((0, -.023, 1.561), .0100, .0100), ((0, -.015, 1.549), .0092, .0090),
        ((0, -.007, 1.536), .0072, .0070), ((0, .002, 1.522), .0050, .0048), ((0, .010, 1.495), .0042, .0042),
        ((0, .013, 1.440), .0040, .0040), ((0, .020, 1.360), .0036, .0036)]

def stem_mesh(mat, k=1.0, name="stem"):
    path = geo.Path([p for p, _, _ in STEM]); ls = [path.u_near(p) for p, _, _ in STEM]
    n, segs, verts, faces = 130, 40, [], []
    for i in range(n + 1):
        u = i / n; pos, tan, n1, n2 = path.at(u)
        for (a, (_, xa, ya)), (b, (_, xb, yb)) in zip(zip(ls, STEM), zip(ls[1:], STEM[1:])):
            if u <= b: break
        x = geo_clamp((u - a) / max(1e-6, b - a)); x = x * x * (3 - 2 * x)
        rx, ry = (xa + (xb - xa) * x) * k, (ya + (yb - ya) * x) * k
        cap = math.sqrt(geo_clamp(u / .05)); rx, ry = rx * cap, ry * cap      # đầu trên bo tròn, không cụt
        side = Vector((1, 0, 0)); fwd = tan.cross(side).normalized()
        for s in range(segs):
            a2 = s / segs * 6.2832
            verts.append(pos + side * math.cos(a2) * rx + fwd * math.sin(a2) * ry)
    for i in range(n):
        for s in range(segs):
            a, b = i * segs + s, i * segs + (s + 1) % segs
            faces.append((a, b, b + segs, a + segs))
    return geo.mesh_from(name, verts, faces, mat)

def geo_clamp(x): return max(0.0, min(1.0, x))

CENTER = Vector((0, -.012, 1.541))

class Brain:
    def __init__(self):
        self.cortex = folded("cortex", "5a78d8", "b8c8ff", .012, .085)
        for side in (1, -1):
            fold_mesh(f"hemi{side}", (.026 * side, -.036, 1.628), (.036, .078, .044), self.cortex, gap=.0)
        self.cere = folded("cerebellum", "6a80d8", "b0c4ff", .018, .09)
        for side in (1, -1):
            fold_mesh(f"cb{side}", (.019 * side, .007, 1.573), (.027, .028, .024), self.cere, sub=5, stripes=1250, depth=.10)
        for side in (1, -1):      # cuống tiểu não: nối cầu não với tiểu não
            geo.tube(f"ped{side}", [(.006 * side, -.026, 1.578), (.011 * side, -.014, 1.576), (.016 * side, .000, 1.573)],
                     .0062, self.cere_link(), segs=16, n=24)
        self.stem_m = mats.glass("stem", "ffb46a", power=1.3, k=.46, fill=.050, rim2="ffd098")
        stem_mesh(self.stem_m)
        self.cord_in = mats.glass("stem_in", "ff9a50", power=.7, k=.10, fill=.030)
        stem_mesh(self.cord_in, .6, "stem_in")
        self.cells()

    def cere_link(self):
        if not hasattr(self, "ped_m"):
            self.ped_m = mats.glass("ped", "8a98e0", power=1.2, k=.22, fill=.030)
        return self.ped_m

    def cells(self):
        random.seed(4)
        self.cell_m = mats.glass("cell", "ffd58a", power=1.1, k=.55, fill=.16, spec=.3)
        self.core_m = mats.glow("cellcore", "fff2c8", 1.0, soft=1.6)
        self.aura_m = mats.glow("cellaura", "ffc060", 1.0, soft=3.0)
        self.link_m = mats.glow("celllink", "ffd890", .5, soft=.8)
        pts = []
        while len(pts) < 17:
            p = Vector((random.uniform(-.0052, .0052), random.uniform(-.005, .0045), random.uniform(-.0075, .0075)))
            if (p.x / .0054) ** 2 + (p.y / .0052) ** 2 + (p.z / .008) ** 2 < 1 and all((p - q).length > .0030 for q in pts):
                pts.append(p)
        self.pts = [CENTER + p for p in pts]; done = set()
        for i, p in enumerate(self.pts):
            r = random.uniform(.00115, .0016)
            geo.sphere(f"nc{i}", p, r, self.cell_m); geo.sphere(f"nn{i}", p, r * .5, self.core_m)
            for j in sorted(range(len(self.pts)), key=lambda j: (self.pts[j] - p).length)[1:4]:
                if (min(i, j), max(i, j)) in done: continue
                done.add((min(i, j), max(i, j)))
                q = self.pts[j]; mid = (p + q) / 2 + Vector((random.uniform(-1, 1), random.uniform(-1, 1), 0)) * .0006
                geo.tube(f"ln{i}_{j}", [p, mid, q], .00022, self.link_m, segs=6, n=10)
        self.aura = geo.sphere("aura", CENTER, .011, self.aura_m, scale=(1, 1, 1.25))

    def set(self, s):
        knob(self.cortex, "gain", s["brain"] * (.8 + .9 * s["dream"] * (1 + .25 * math.sin(s["t"] * 7))))
        knob(self.cere, "gain", s["brain"] * .75); knob(self.ped_m, "gain", s["brain"])
        b, c = s["beat"], s["cells"]
        near = 1.0 if s["cam"]["h"] < .2 else 0.0
        knob(self.stem_m, "gain", s["stem"] * (1.0 - .25 * near + .15 * b)); knob(self.cord_in, "gain", s["stem"])
        knob(self.cell_m, "gain", c * (.3 + .6 * b)); knob(self.core_m, "gain", c * (.15 + .65 * b))
        knob(self.link_m, "gain", c * (.2 + .5 * b)); knob(self.aura_m, "gain", c * (.03 + .25 * b))
        self.aura.scale = (1 + .35 * b, 1 + .35 * b, 1.25 + .4 * b)
