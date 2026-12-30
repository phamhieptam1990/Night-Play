"""Vi khuẩn hình que vỏ thủy tinh (có ruột), kim T6 (ống thẳng trong bao xoắn), hạt."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, Matrix, noise
import common, mats, geo
from mats import knob

KIND = {"orange": ("5a1c04", "e06a10", "ffdca0", "ffc050", "ff8420"), "blue": ("04184c", "1668d8", "c4ecff", "7ae0ff", "2a90ff"),
        "purple": ("240a58", "7a38d8", "ecd0ff", "ff90f0", "a860ff")}   # lõi, giữa, mép, DNA, hạt

def emit(name, color, strength=1.0, hi=.55):
    """Phát sáng đặc; núm 'gain' (độ sáng), 'alpha'."""
    g = mats.G(name); lam = g.lambert((-.4, -.65, .62))
    shade = "".join(f"{int(int(color[i:i + 2], 16) * .46):02x}" for i in (0, 2, 4))
    col = g.mix(shade, color, g.range(lam, 0.0, .75))
    col = g.mix(col, "ffffff", g.mul(g.math("POWER", lam, 9.0), hi))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", strength), em.inputs["Strength"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.val("alpha", 1.0), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    o = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], o.inputs["Surface"])
    g.m.surface_render_method = "DITHERED"
    return g.m

def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    return o

def empty(name, parent=None): return link(bpy.data.objects.new(name, None), parent)

def capsule(name, L, R, mat, segs=64, bump=.035, seed=0):
    """Que theo trục x."""
    half = L / 2 - R; prof = []
    for i in range(17):
        a = math.pi / 2 * (1 - i / 16); prof.append((-half - R * math.sin(a), R * math.cos(a)))
    prof += [(-half + 2 * half * i / 40, R) for i in range(1, 40)]
    for i in range(17):
        a = math.pi / 2 * i / 16; prof.append((half + R * math.sin(a), R * math.cos(a)))
    verts, faces, keep = [], [], []
    for i, (x, r) in enumerate(prof):
        for k in range(segs):
            a = k / segs * 2 * math.pi; y, z = math.cos(a), math.sin(a)
            m = 1 + bump * noise.noise(Vector((x * 2.2 + seed, y * 2.2, z * 2.2)))
            verts.append((x * m, r * y * m, r * z * m))
    for i in range(len(prof) - 1):
        for k in range(segs):
            q = (i * segs + k, (i + 1) * segs + k, (i + 1) * segs + (k + 1) % segs, i * segs + (k + 1) % segs)
            faces.append(q)
    return geo.mesh_from(name, verts, faces, mat)

def shell(name, kind, a0=.22, a1=.95):
    c = KIND[kind]
    return common.jelly(name, c[0], c[1], c[2], a0, a1, .16)

class Cell:
    def __init__(self, name, kind, L=2.6, R=.55, seed=1, a0=.30):
        rng = random.Random(seed); c = KIND[kind]; self.kind, self.L, self.R = kind, L, R
        self.root = empty(name); self.parts = []
        self.skin = shell(name + "s", kind, a0); self.mats_e = []
        def add(o): o.parent = self.root; self.parts.append(o); return o
        def em(nm, col, k):
            m = emit(nm, col, k); self.mats_e.append((m, k)); return m
        add(capsule(name + "sh", L, R, self.skin, seed=seed))
        dna = em(name + "dna", c[3], .95)
        for j in range(2):                                                # cuộn DNA rối
            ph = [rng.uniform(0, 6.28) for _ in range(3)]; pts = []
            for i in range(401):
                t = i / 400 * 2 * math.pi
                x = math.sin(2 * t + ph[0]) * (L / 2 - R) * (.75 - .2 * j) + .07 * math.cos(31 * t)
                y = math.sin(7 * t + ph[1]) * R * .34 + .06 * math.sin(29 * t)
                z = math.sin(9 * t + ph[2]) * R * .34 + .06 * math.cos(23 * t)
                pts.append((x, y, z))
            o = common.curve(name + f"d{j}", len(pts), .016 if j == 0 else .011, dna); common.set_curve(o, pts); add(o)
        beads = [common.ico(name + f"b{i}", 2, 1.0, em(name + f"bm{i}", col, k))
                 for i, (col, k) in enumerate(((c[2], .9), (c[4], 1.0), ("ffffff", .7)))]
        n = 0
        while n < 110:                                                    # ribosome và hạt
            x, y, z = rng.uniform(-L / 2, L / 2), rng.uniform(-R, R), rng.uniform(-R, R)
            dx = max(0, abs(x) - (L / 2 - R))
            if math.sqrt(dx * dx + y * y + z * z) > R * .84: continue
            r = rng.uniform(.018, .045); add(common.inst(name + f"i{n}", rng.choices(beads, (5, 4, 1))[0], (x, y, z), r)); n += 1
        stud = common.ico(name + "stud", 1, 1.0, em(name + "studm", c[2], .75))
        for i in range(90):                                               # u nhỏ trên vỏ cho thấy khối
            x = rng.uniform(-L / 2 + .05, L / 2 - .05); a = rng.uniform(0, 6.28)
            dx = max(0, abs(x) - (L / 2 - R)); r = math.sqrt(max(0, R * R - dx * dx))
            add(common.inst(name + f"u{i}", stud, (x, r * math.cos(a) * 1.02, r * math.sin(a) * 1.02), rng.uniform(.008, .019)))

    def place(self, loc, tilt=0.0, yaw=0.0, roll=0.0, scale=1.0):
        """tilt: độ, dương = đầu phải ngóc lên (quanh trục y)."""
        self.root.location = loc; self.root.scale = (scale,) * 3
        self.root.rotation_euler = (math.radians(roll), math.radians(-tilt), math.radians(yaw))

    def glow(self, k, alpha=1.0, shell_k=None):
        knob(self.skin, "gain", k if shell_k is None else shell_k); knob(self.skin, "alpha", alpha)
        for m, base in self.mats_e: knob(m, "gain", base * k); knob(m, "alpha", min(1.0, alpha * 1.3))

    def hide(self, h):
        for o in self.parts: o.hide_render = h

class Needle:
    """Trục +x: đế ở gốc, bao xoắn dài 'sheath', kim thẳng; ext 0 = nén, 1 = đã bắn."""
    def __init__(self, name, color="ff9a20", thick=1.0, coat="ffb030"):
        self.root = empty(name); self.thick = thick
        self.sheath_m = emit(name + "sm", "3ad8c8", .85, .7); self.tube_m = emit(name + "tm", "d4ecff", 1.1, .9)
        self.coat_m = emit(name + "cm", coat, 1.35, .35); self.base_m = emit(name + "bm", "8ae8d8", .8)
        def add(o): o.parent = self.root; return o
        self.strands = [add(common.curve(name + f"s{i}", 281, .027 * thick, self.sheath_m)) for i in range(2)]
        self.rings = []
        for i in range(12):
            o = common.curve(name + f"g{i}", 49, .008 * thick, self.base_m); self.rings.append(add(o))
        self.tube = add(self._cyl(name + "t", .045 * thick, .045 * thick, self.tube_m))
        self.coat = add(self._cyl(name + "c", .075 * thick, .046 * thick, self.coat_m))
        self.tip = add(self._cyl(name + "p", .072 * thick, .002, self.coat_m))
        self.plate = add(self._cyl(name + "q", .24 * thick, .20 * thick, self.base_m))

    def _cyl(self, name, r0, r1, mat):
        v, f, n = [], [], 24
        for x, r in ((0.0, r0), (1.0, r1)):
            v += [(x, r * math.cos(k / n * 6.2832), r * math.sin(k / n * 6.2832)) for k in range(n)]
        f = [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
        o = geo.mesh_from(name, v, f, mat)
        for p in o.data.polygons: p.use_smooth = len(p.vertices) == 4
        return o

    def set(self, base, direction, length=1.2, ext=0.0, reach=1.0, build=1.0, spin=0.0, show=True, gain=1.0):
        d = Vector(direction).normalized()
        self.root.location = base; self.root.rotation_mode = "QUATERNION"
        self.root.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(d)
        sl = length * (1 - .48 * ext); rs = .15 * self.thick * (1 + .35 * ext)
        for i, o in enumerate(self.strands):
            turns = 5.0
            pts = [(sl * k / 280 * build, rs * math.cos(turns * 6.2832 * k / 280 * build + i * math.pi + spin),
                    rs * math.sin(turns * 6.2832 * k / 280 * build + i * math.pi + spin)) for k in range(281)]
            common.set_curve(o, pts)
        for i, o in enumerate(self.rings):
            u = (i + .5) / 12
            common.set_curve(o, [(sl * u, rs * .72 * math.cos(k / 48 * 6.2832), rs * .72 * math.sin(k / 48 * 6.2832))
                                 for k in range(49)])
            o.hide_render = not show or u > build
        tip_x = length + .10 + ext * reach; tail = ext * reach * .55 + .02
        tail = min(tail, tip_x - .3); L = max(.01, (tip_x - tail) * build)
        self.tube.location = (tail, 0, 0); self.tube.scale = (L, 1, 1)
        coat = min(.55, L * .5)
        self.coat.location = (tail + L - coat, 0, 0); self.coat.scale = (coat, 1, 1)
        self.tip.location = (tail + L, 0, 0); self.tip.scale = (.24 * self.thick, 1, 1)
        self.plate.location = (-.07, 0, 0); self.plate.scale = (.07, 1, 1)
        for o in self.strands + [self.tube, self.coat, self.tip, self.plate]: o.hide_render = not show
        for m, k in ((self.sheath_m, .85), (self.tube_m, 1.1), (self.coat_m, 1.35), (self.base_m, .8)): knob(m, "gain", k * gain)
        return Vector(base) + d * (tail + L + .2 * self.thick)

class Motes:
    """Đám hạt phát sáng dùng chung lưới; mỗi khung đặt lại vị trí và cỡ."""
    def __init__(self, name, color, n, seed=3, strength=1.2):
        self.m = emit(name + "m", color, strength); me = common.ico(name, 2, 1.0, self.m)
        rng = random.Random(seed)
        self.o = [common.inst(f"{name}{i}", me) for i in range(n)]
        self.r = [(Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized(), rng.random(), rng.random())
                  for _ in range(n)]

    def set(self, fn):
        """fn(i, hướng, a, b) -> (vị trí, bán kính) hoặc None để ẩn."""
        for i, (o, r) in enumerate(zip(self.o, self.r)):
            res = fn(i, *r)
            o.hide_render = res is None
            if res: o.location = res[0]; o.scale = (res[1],) * 3

def ring(name, color, rad=.012, strength=1.0):
    m = emit(name + "m", color, strength)
    return common.curve(name, 65, rad, m), m

def set_ring(o, center, u, v, r):
    pts = [Vector(center) + Vector(u) * (r * math.cos(k / 64 * 6.2832)) + Vector(v) * (r * math.sin(k / 64 * 6.2832)) for k in range(65)]
    common.set_curve(o, pts)
