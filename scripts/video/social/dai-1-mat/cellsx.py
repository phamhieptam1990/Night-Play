"""Hố trung tâm, lớp nón ba loại, mao mạch: tế bào đầu tròn, thân thon mềm, kính có chiều sâu."""
import paths, bpy, math, random
from mathutils import Vector, Quaternion, noise
import geo, mats, bl

def profile(fat=1.0):
    """Thân bầu mềm thon dần lên đoạn ngoài, đỉnh là nửa cầu."""
    body = [(.02, 0), (.30, .04), (.37, .20), (.385, .45), (.35, .70), (.285, .95), (.245, 1.15), (.232, 1.30)]
    dome = [(.232 * math.cos(a), 1.30 + .232 * math.sin(a)) for a in [math.radians(x) for x in (15, 32, 49, 66, 80, 90)]]
    return [(max(.003, r * fat), z) for r, z in body + dome]

def cone_mesh(name, mat, fat=1.0, seg=20): return bl.lathe(name, profile(fat), mat, seg)

class Cell:
    """Một loại tế bào: lõi đục mềm + nhân sáng bên trong lớp kính viền sáng."""
    def __init__(self, name, dark, mid, light, rim, glow=1.0, fat=1.0):
        self.core = bl.lit(name + "c", dark, mid, light, rim, glow * .92, .55)
        self.shell = mats.glass(name + "s", rim, power=2.0, k=.55 * glow, fill=.004, spec=.22 * glow)
        self.meshes = [cone_mesh(name + "a", self.core, fat * .86), cone_mesh(name + "b", self.shell, fat * 1.04)]
        self.glow = glow

    def place(self, loc, s, rot=None):
        for me in self.meshes: bl.inst("cell", me, loc, s, rot)

    def set(self, k):
        mats.knob(self.core, "gain", self.glow * .92 * k); mats.knob(self.shell, "gain", k * k)

def up(n): return Vector((0, 0, 1)).rotation_difference(n)

def pit_z(r): return -1.05 * math.exp(-(r / 1.25) ** 2) + .02 * r

def floor(color, fn, r, gain=1.0):
    """Nền dưới gốc tế bào để kẽ không thành khe đen."""
    n = 90; verts, faces = [], []
    for i in range(n + 1):
        for j in range(n + 1):
            x, y = -r + 2 * r * i / n, -r + 2 * r * j / n
            verts.append((x, y, fn(math.hypot(x, y)) - .02))
    for i in range(n):
        for j in range(n):
            a = i * (n + 1) + j
            faces.append((a, a + n + 1, a + n + 2, a + 1))
    geo.mesh_from("floor", verts, faces, bl.lit("floorm", color, color, color, color, gain, 0))

def fovea_field():
    """Lõm hố trung tâm: giữa nón mảnh, dày đặc và sáng; xa ra to, mờ, xen que mảnh."""
    rr = random.Random(5)
    tiers = [Cell("f0", "8a4610", "e8a850", "ffeec0", "ffdfa0", 1.0), Cell("f1", "3c1e46", "a85c8c", "f0bcb4", "eaa8b8", .82),
             Cell("f2", "141c48", "34589a", "86b4ec", "6aa4ec", .72), Cell("f3", "0c1434", "22386a", "5a86bc", "4a80c0", .62)]
    rod = Cell("rod", "0c163a", "223e74", "6298d0", "4a90d0", .60, .62)
    pts, r = [(0.0, 0.0, 0.0)], .075
    while r < 9.0:
        step = .075 + .030 * min(r, 6.0)
        n = int(2 * math.pi * r / step); off = rr.random() * 6.28
        j = .02 if .4 < r < 1.15 else .14                 # quanh mép vùng vàng xếp đúng vòng cho tròn đều
        pts += [(r * math.cos(off + i / n * 6.2832) + rr.uniform(-j, j) * step,
                 r * math.sin(off + i / n * 6.2832) + rr.uniform(-j, j) * step, r) for i in range(n)]
        r += step * .86
    for x, y, ring in pts:
        d = math.hypot(x, y); k = 0 if ring < .75 else 1 if d < 1.7 else 2 if d < 3.6 else 3
        z = pit_z(d); e = .02; slope = (pit_z(d + e) - z) / e
        n = Vector((-slope * (x / d if d else 0), -slope * (y / d if d else 0), 1.4)).normalized()
        s = (.075 + .030 * min(d, 6.0)) * 1.50
        c = tiers[k]; h = rr.uniform(.90, 1.14) if not .4 < ring < 1.15 else 1.02
        h *= 1.05 - .20 * min(1, d / 5)
        if d > 2.6 and rr.random() < min(.55, (d - 2.6) * .14): c = rod; h *= 1.2
        c.place((x, y, z - .15 * s), (s, s, s * h), up(n))
    floor("161c4a", pit_z, 9.5)

class ConeRows:
    """Lớp nón ba màu; set(fatigue) cho lục và lam mỏi dần, đỏ tươi lên."""
    def __init__(self):
        rr = random.Random(21)
        self.c = {"r": Cell("cr", "7a0c1c", "e8384a", "ffc8bc", "ff8c80", 1.0),
                  "g": Cell("cg", "052414", "1f7a4c", "74d8a4", "50c890", .90),
                  "b": Cell("cb", "081244", "2448a8", "74a0f0", "5a8cf0", .90)}
        self.halo_m = mats.glow("rhalo", "ff3040", .05, soft=2.2)
        halo = bl.mesh("halo", 3, 1.0, self.halo_m)
        for j in range(-9, 20):
            for i in range(-16, 17):
                x = (i + .5 * (j % 2)) * .76 + rr.uniform(-.06, .06); y = j * .66 + rr.uniform(-.06, .06)
                u = rr.random(); k = "r" if u < .56 else "g" if u < .90 else "b"
                z = .12 * noise.noise(Vector((x * .35, y * .35, 0))) + rr.uniform(-.14, .14)
                s = rr.uniform(.96, 1.08)
                rot = up(Vector((rr.uniform(-.07, .07), rr.uniform(-.07, .07), 1)).normalized())
                self.c[k].place((x, y, z), (s, s, s), rot)
                if k == "r": bl.inst("h", halo, (x, y, z + .9 * s), (.52, .52, .95))
        floor("241c46", lambda r: -.05, 16)

    def set(self, f):
        self.c["r"].set(.92 + .18 * f); self.c["g"].set(1.0 - .76 * f); self.c["b"].set(1.0 - .72 * f)
        mats.knob(self.halo_m, "gain", .02 + .055 * f)

def vx(x): return .55 * math.sin(x * .42 + .5) - .07 * x          # tâm mạch theo x (cao độ z)

def rbc(mat):
    """Đĩa lõm hai mặt (Evans-Fung), trục đĩa = X (chiều chảy), hơi ép thành hình dù."""
    n, seg = 16, 40; verts, faces = [], []
    half = lambda r: .5 * math.sqrt(max(0, 1 - r * r)) * (.23 + 2.0 * r * r - 1.12 * r ** 4)
    prof = [(math.sin(i / n * 1.5708), 1) for i in range(n + 1)] + [(math.sin(i / n * 1.5708), -1) for i in range(n - 1, -1, -1)]
    for r, s in prof:
        for k in range(seg):
            a = k / seg * 6.2832
            verts.append((s * half(r) + .38 * r * r, r * math.cos(a), r * math.sin(a)))
    for i in range(len(prof) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new("rbc"); me.from_pydata(verts, [], faces)
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

def tilt(x): return Quaternion((0, 1, 0), -math.atan((vx(x + .1) - vx(x - .1)) / .2))

def tube_x(name, rad, mat):
    xs = [-11 + 22 * i / 260 for i in range(261)]                  # ống dựng tay: khung pháp không lật
    verts = [(x, math.cos(k / 56 * 6.2832) * rad, vx(x) + math.sin(k / 56 * 6.2832) * rad) for x in xs for k in range(56)]
    faces = [(i * 56 + k, i * 56 + (k + 1) % 56, (i + 1) * 56 + (k + 1) % 56, (i + 1) * 56 + k)
             for i in range(260) for k in range(56)]
    geo.mesh_from(name, verts, faces, mat)

class Capillary:
    """Hồng cầu xếp hàng đi một chiều, bạch cầu (không đuôi) lấp kín lòng mạch, trước nó là khoảng trống."""
    XS = (-18.2, -17.1, -16.0, -14.9, -13.7, -12.5, -11.3, -10.1, -8.6, -7.5, -6.35, -5.3, -4.35, -3.5, -2.72, -2.02,
          3.55, 5.0, 6.1, 7.5, 8.8)
    def __init__(self):
        tube_x("cap", 1.02, mats.glass("wall", "ff9a8c", power=2.3, k=.42, fill=.016, rim2="c878e8", spec=.12))
        tube_x("plasma", .97, mats.glass("plasma", "ffd8b8", power=1.2, k=.05, fill=.030, rim2="e8b8e0"))
        for s in (1, -1):
            bl.curve([(x / 5, 0, vx(x / 5) + s * 1.02) for x in range(-55, 56)], .012, mats.glow(f"lip{s}", "ffb0a0", .55))
        me = rbc(bl.lit("rbcm", "3a0a20", "c22c44", "ffa090", "ff8a80", .95)); rr = random.Random(11)
        self.rb = []
        for x in self.XS:
            k = rr.uniform(.80, .88)
            q = Quaternion((1, 0, 0), rr.uniform(0, 6.28)) @ Quaternion((0, 0, 1), rr.uniform(-.28, .28))
            self.rb.append((bl.inst("rb", me, (0, 0, 0), (k, k, k)), x, rr.uniform(-.06, .06), rr.uniform(-.07, .07), q))
        self.wbc = bpy.data.objects.new("wbcroot", None); bpy.context.scene.collection.objects.link(self.wbc)
        body = mats.glass("wbc", "eaffff", power=1.45, k=.60, fill=.055, rim2="a8e0ff", spec=.5)
        o = bl.shell("wbc", body, 1.0, lambda p: True, scale=(1.42, .97, .97), sub=6)
        for v in o.data.vertices: v.co *= 1 + .045 * noise.noise(v.co * 3.1)
        parts = [o]
        nm = bl.lit("nuc", "2a3a90", "7a8ae0", "e0e8ff", "c0d0ff", .9, .55)
        lobes = [(-.52, .22, .40), (-.05, -.18, .36), (.45, .20, .33)]
        for dx, dz, r in lobes:
            parts.append(bl.inst("lb", bl.mesh("lobe", 4, 1.0, nm, .14, 1.8), (dx, 0, dz), r))
        parts.append(bl.curve([(dx, 0, dz) for dx, dz, _ in lobes], .07, nm))
        gm = bl.mesh("gr", 1, 1.0, mats.glow("gran", "dff6ff", .42))
        for _ in range(150):
            p = Vector((rr.gauss(0, .5), rr.gauss(0, .38), rr.gauss(0, .38)))
            if (p.x / 1.3) ** 2 + (p.y / .85) ** 2 + (p.z / .85) ** 2 < 1:
                parts.append(bl.inst("g", gm, p, rr.uniform(.014, .032)))
        for x in parts: x.parent = self.wbc
        haze = mats.glow("gap", "a8ecff", .11, soft=2.0)           # khoảng trống sáng chạy theo bạch cầu
        self.gap = geo.sphere("gapg", (0, 0, 0), .75, haze, scale=(1.2, .9, .9))
        back = Cell("bg", "0a1438", "24509a", "7ab0e8", "5a98e0", .40)
        for j in range(5):
            for i in range(-24, 25):
                x = (i + .5 * (j % 2)) * .62 + rr.uniform(-.04, .04)
                back.place((x, 3.6 + j * .75, -4.3 + j * .55 + rr.uniform(-.1, .1)), (1.0, 1.0, 1.25))

    def set(self, t, x0=-1.6, speed=.62):
        """Bạch cầu ở x0 lúc t=0; cả dòng đi cùng chiều, hơi theo nhịp tim. -> điểm nhãn."""
        d = speed * (t + .10 * math.sin(t * 2 * math.pi * 1.15)) + x0 - .35
        for o, x, y, z, q in self.rb:
            p = x + d
            o.location = (p, y, vx(p) + z); o.rotation_mode = "QUATERNION"
            o.rotation_quaternion = Quaternion((0, 0, 1), -.55) @ tilt(p) @ q
        X = .35 + d
        self.wbc.location = (X, 0, vx(X)); self.wbc.rotation_mode = "QUATERNION"; self.wbc.rotation_quaternion = tilt(X)
        self.gap.location = (X + 2.1, 0, vx(X + 2.1))
        rx = min((x + d for _, x, *_ in self.rb), key=lambda p: abs(p + 3.0))
        return {"white": (X - .1, -.9, vx(X) + .55), "red": (rx, -.6, vx(rx) + .6), "cones": (3.0, 3.6, -2.4)}
