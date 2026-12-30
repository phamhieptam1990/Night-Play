"""Cảnh người thủy tinh: thân, phổi, cơ hoành, thực quản, dạ dày (lệch trái, dưới cơ hoành), miếng thức ăn."""
import paths, bpy, bmesh, math
from mathutils import Vector
import anatomy, mats, geo, common
from mats import knob

FOOD_PATH = [(0, -.040, 1.486), (0, -.012, 1.450), (0, -.004, 1.405), (0, .004, 1.355), (.004, .006, 1.295),
             (.014, .002, 1.240), (.030, -.008, 1.208), (.050, -.012, 1.178), (.040, -.018, 1.150)]
STOMACH = [((.057, -.004, 1.242), .000), ((.0575, -.0045, 1.2395), .012), ((.0585, -.0055, 1.233), .022),
           ((.0595, -.0068, 1.222), .030), ((.060, -.010, 1.203), .035),
           ((.055, -.016, 1.172), .037), ((.042, -.022, 1.143), .032), ((.020, -.028, 1.126), .022),
           ((-.002, -.030, 1.125), .014), ((-.020, -.026, 1.132), .010), ((-.030, -.016, 1.128), .009)]

def skin():
    o, _ = anatomy.body()
    m = mats.glass("skin5", "35e6d0", power=2.5, k=.42, fill=.005, dense=.93, rim2="4aa8ff", spec=.10)
    g = mats.G.__new__(mats.G); g.m, g.t = m, m.node_tree
    em = next(n for n in g.t.nodes if n.type == "EMISSION")
    old = em.inputs["Strength"].links[0].from_socket
    p = g.position()
    low = g.range(p["Z"], .92, 1.07)
    side = g.range(g.math("ABSOLUTE", p["X"]), .13, .27, 1.0, 0.0)
    g.link(g.mul(old, low, side), em.inputs["Strength"])
    anatomy.paint([o], m)
    return m

def stomach_mesh(name, mat, k=1.0, segs=40, n=90):
    path = geo.Path([p for p, _ in STOMACH])
    ls = [path.u_near(p) for p, _ in STOMACH]
    def radius(u):
        for (a, (_, ra)), (b, (_, rb)) in zip(zip(ls, STOMACH), zip(ls[1:], STOMACH[1:])):
            if u <= b:
                x = (u - a) / max(1e-6, b - a)
                return ra + (rb - ra) * (math.sin(x * math.pi / 2) if ra == 0 else x)
        return STOMACH[-1][1]
    verts, faces = [], []
    for i in range(n + 1):
        u = i / n; pos, tan, n1, n2 = path.at(u)
        for s in range(segs):
            a = s / segs * 6.2832
            verts.append(pos + (n1 * math.cos(a) + n2 * math.sin(a)) * radius(u) * k)
    for i in range(n):
        for s in range(segs):
            a, b = i * segs + s, i * segs + (s + 1) % segs
            faces.append((a, a + segs, b + segs, b))
    return geo.mesh_from(name, verts, faces, mat)

def diaphragm(mat):
    verts, faces, n, m = [], [], 40, 10
    for j in range(m + 1):
        r = j / m * .98
        for i in range(n):
            a = i / n * 6.2832; x, y = .112 * r * math.cos(a), .082 * r * math.sin(a)
            z = 1.180 + .066 * (1 - r ** 2) ** .5 + .012 * math.exp(-((abs(x) - .06) / .04) ** 2) * (1 - r)
            verts.append((x, y - .004, z))
    for j in range(m):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append((a, a + n, b + n, b))
    o = geo.mesh_from("diaphragm", verts, faces, mat); mat.use_backface_culling = False
    return o

class Body:
    def __init__(self):
        before = set(bpy.data.objects)
        self.skin = skin()
        org = anatomy.respiratory()
        for k in ("larynx", "mucosa", "rings"):
            for o in org[k]: bpy.data.objects.remove(o)
        lung = mats.glass("lung5", "2a8fd8", power=1.9, k=.20, fill=.004, dense=.96)
        anatomy.paint(org["lungs"], lung)
        diaphragm(mats.glass("dia", "5ad0c8", power=1.2, k=.16, fill=.010))
        eso = mats.glass("eso5", "ff9ab8", power=1.5, k=.42, fill=.014, ends=False)
        geo.tube("eso", FOOD_PATH[:7], .0085, eso, segs=20, taper=lambda u: min(1, .75 + u * 3))
        self.wall = mats.glass("stom", "ff7fa8", power=1.5, k=.85, fill=.075, dense=.80, rim2="ffa0c0",
                               spec=.45, shade=.10)
        stomach_mesh("stomach", self.wall)
        self.inner = mats.glass("stom_in", "ffb050", power=.6, k=.14, fill=.050)
        stomach_mesh("stomach_in", self.inner, .84)
        self.folds = mats.glass("folds", "ffd0e0", power=1.2, k=.30, fill=.02)
        for i, dx in enumerate((-.014, .002, .017)):
            geo.tube(f"ruga{i}", [(.060 + dx * .6, -.036, 1.205), (.055 + dx, -.052, 1.172), (.040 + dx, -.052, 1.146),
                                  (.012 + dx * .5, -.046, 1.128)], .0016, self.folds,
                     taper=lambda u: min(1, u * 5, (1 - u) * 5) + .05, segs=10, n=40)
        food = common.jelly("food", "ff7a3c", "ffb070", "fff0d8", a0=.80, a1=1.0, grain=0)
        self.food_mat = food
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=.024)
        me = bpy.data.meshes.new("food"); bm.to_mesh(me); bm.free(); me.materials.append(food)
        self.food = common.inst("food", me)
        b = self.food.modifiers.new("bev", "BEVEL"); b.width = .006; b.segments = 5
        for p in me.polygons: p.use_smooth = True
        self.halo_m = mats.glow("halo", "ffb45a", .6, soft=2.5)
        self.halo = geo.sphere("halo", (0, 0, 0), .024, self.halo_m)
        self.splash_m = mats.glow("splash", "ffd08a", 0.0, soft=2.0)
        self.splash = geo.sphere("splash", (.05, -.02, 1.165), .03, self.splash_m)
        self.path = geo.Path(FOOD_PATH)
        self.objects = [o for o in bpy.data.objects if o not in before]

    def set(self, s):
        t = s["t"]; st = s["stom"]
        knob(self.wall, "gain", st); knob(self.folds, "gain", st); knob(self.inner, "gain", st * s["acid_b"])
        u, a = s["food"], s["food_a"]
        pos = self.path.at(u)[0] + Vector((0, -.008, 0))
        self.food.location = pos; self.halo.location = pos
        self.food.rotation_euler = (u * 2.1, u * 1.3, u * 3.0)
        k = 1.0 if u < .85 else 1 - (u - .85) * 1.6
        self.food.scale = (k, k, k); self.food.hide_render = a < .02
        self.halo.hide_render = a < .02; knob(self.halo_m, "gain", .55 * a * k)
        knob(self.food_mat, "alpha", a)
        f = s["flash"]; self.splash.hide_render = f < .02; knob(self.splash_m, "gain", 1.1 * f)
        self.splash.scale = (1 + (1 - f) * .5,) * 3
