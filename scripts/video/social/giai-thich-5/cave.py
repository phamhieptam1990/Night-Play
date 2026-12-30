"""Trong lòng dạ dày (tâm x=20): vòm gờ mềm chạy vào sâu, hồ axit nhìn chếch, miếng thức ăn, enzyme, chuỗi đạm."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, noise
import mats, geo, common, shaders
from mats import knob
from timeline import CAVE, CUTS, FOOD_AT

RX, RZ = .80, 1.28

def grid(name, nx, ny, mat, flip=False):
    faces = []
    for j in range(ny - 1):
        for i in range(nx - 1):
            q = (j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i)
            faces.append(q[::-1] if flip else q)
    o = geo.mesh_from(name, [(0, 0, 0)] * (nx * ny), faces, mat)
    o.data.attributes.new("u", "FLOAT", "POINT")
    o.data.attributes.new("c", "FLOAT", "POINT")
    return o

def put(o, co, u):
    o.data.vertices.foreach_set("co", co); o.data.attributes["u"].data.foreach_set("value", u); o.data.update()

def caustic(x, y, t):
    """Vệt sáng mảnh uốn lượn trên mặt chất lỏng."""
    n = noise.noise(Vector((x * 2.6 + .12 * t, y * 4.2 - .2 * t, t * .16)))
    return max(0.0, 1 - abs(n) * 11) ** 2

def vault(mat):
    """Một lưới liền: ống bầu dục dọc trục Y, gờ tròn mềm chạy vào sâu, đáy vòm khép kín."""
    nt, ny = 420, 150
    o = grid("vault", nt, ny, mat, flip=True)
    co, u = [], []
    for j in range(ny):
        y = -2.4 + 5.9 * (j / (ny - 1))
        close = 1.0 if y < 2.0 else max(0.0, 1 - ((y - 2.0) / 1.5) ** 2) ** .5
        for i in range(nt):
            a = i / (nt - 1) * 6.2832
            w = .50 * math.sin(y * 1.7 + a * 3) + .18 * math.sin(y * 3.3 - a * 5) + .25 * noise.noise(Vector((a * 2, y, 3)))
            c = .5 + .5 * math.cos(11 * a + w)
            ridge = max(0.0, c) ** 1.35
            fat = .25 + .06 * math.sin(a * 4 + 1) + .05 * noise.noise(Vector((a * 3, y * 1.6, 7)))
            r = (1.08 - fat * math.sin(ridge * math.pi / 2)) * close
            co += [CAVE + RX * r * math.sin(a), y, RZ * r * math.cos(a)]
            u.append(ridge)
    put(o, co, u)
    for p in o.data.polygons: p.use_smooth = True
    return o

def cube_mesh(size, bev, mat):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=size)
    bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bev, segments=6, profile=.5, affect="EDGES")
    me = bpy.data.meshes.new("cube"); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

class Cave:
    def __init__(self):
        before = set(bpy.data.objects); rng = random.Random(5)
        self.flesh = shaders.flesh("flesh"); vault(self.flesh)
        self.pool_m = shaders.liquid("pool", .92, (.7, 3.3), "5a2c14"); self.nx, self.ny = 150, 190
        self.pool = grid("pool", self.nx, self.ny, self.pool_m)
        self.pool.location = (CAVE, -.6, -.6)
        food = common.jelly("cfood", "a86c14", "dca040", "fff0c0", a0=.82, a1=1.0, grain=0)
        self.food_m = food
        self.food = common.inst("cfood", cube_mesh(.34, .07, food))
        self.food_h = mats.glow("cfoodh", "ffb028", .2, soft=2.6)
        self.halo = geo.sphere("cfoodhalo", (0, 0, 0), .27, self.food_h)
        off = common.jelly("enz_off", "222c48", "4c5a7c", "a8bcdc", a0=.86, a1=1.0)
        self.enz = []
        for k in range(3):
            on = common.jelly(f"enz_on{k}", "145848", "5cc490", "e8fff0", a0=.90, a1=1.0)
            a = common.inst(f"enzA{k}", common.ico(f"ea{k}", 4, .105, off, .20, 2.2))
            b = common.inst(f"enzB{k}", common.ico(f"eb{k}", 4, .105, on, .20, 2.2))
            m = mats.glow(f"eg{k}", "70e0a8", 0.0, soft=2.8)
            self.enz.append((a, b, geo.sphere(f"enzH{k}", (0, 0, 0), .17, m), m))
        bead = common.lit("bead", "3c2450", "a46c9c", "e8c0e0", "fff0ff", 1.0)
        self.bead_m = bead
        me = common.ico("bead", 3, .047, bead)
        self.beads = [common.inst(f"bead{i}", me) for i in range(16)]
        stick = common.lit("stick", "2c1a40", "80507c", "c898c0", "e8d0ff", 1.0, .5)
        self.stick_m = stick
        self.links = [common.curve(f"link{i}", 2, .022, stick) for i in range(15)]
        self.spark_m = [mats.glow(f"spark{k}", "fffbd0", 0.0, soft=1.4) for k in range(3)]
        self.sparks = [geo.sphere(f"spk{k}", (0, 0, 0), .10, m) for k, m in enumerate(self.spark_m)]
        bub = mats.glass("bubble", "fff0c0", power=2.4, k=.85, fill=.02, spec=.7, rim2="ffd880")
        bme = common.ico("bub", 3, 1.0, bub)
        self.bubbles = [(common.inst(f"bub{i}", bme), rng.uniform(-.7, .7), rng.uniform(-.7, 1.1), rng.random(),
                         rng.uniform(.014, .038)) for i in range(9)]
        self.objects = [o for o in bpy.data.objects if o not in before]

    def wave(self, x, y, t):
        r = math.hypot(x - FOOD_AT[0], y - FOOD_AT[1])
        return (.009 * math.sin(x * 5.5 + y * 2.2 + t * 2.2) + .007 * math.sin(y * 6.1 - x * 2.5 - t * 2.4)
                + .014 * math.sin(r * 26 - t * 5) * math.exp(-r * 2.8))

    def set(self, s):
        t, lv, nx, ny = s["t"], s["level"], self.nx, self.ny
        co, u, glint = [], [], []
        ox, oy, oz = self.pool.location
        for j in range(ny):
            y = -2.2 + 5.68 * j / (ny - 1)
            half = 1.3 * RX * max(.1, 1 - (lv / RZ) ** 2) ** .5
            if y > 2.0: half *= max(0, 1 - ((y - 2.0) / 1.5) ** 2) ** .5
            for i in range(nx):
                x = -half + 2 * half * i / (nx - 1)
                z = lv + self.wave(x, y, t)
                co += [CAVE + x - ox, y - oy, z - oz]
                u.append(min(1, max(0, .5 + 22 * self.wave(x, y, t))))
                glint.append(caustic(x, y, t))
        put(self.pool, co, u)
        self.pool.data.attributes["c"].data.foreach_set("value", glint)
        f = s["focus"]                      # mỗi lúc chỉ một thứ sáng: thức ăn, axit, enzyme, chuỗi đạm
        knob(self.pool_m, "gain", .92 + .3 * f["acid"]); knob(self.flesh, "warm", .08 + .2 * f["acid"])
        knob(self.food_m, "gain", .62 + .45 * f["food"]); self.food_h.node_tree.nodes["gain"].outputs[0].default_value = .02 + .2 * f["food"]
        knob(self.bead_m, "gain", .55 + .60 * f["chain"]); knob(self.stick_m, "gain", .55 + .5 * f["chain"])
        fx, fy = FOOD_AT
        self.food.location = (CAVE + fx, fy, lv + .035 + .014 * math.sin(t * 2.3))
        self.food.rotation_euler = (.20 + .04 * math.sin(t * 1.7), -.22, .65 + t * .05)
        self.halo.location = self.food.location
        for k, (a, b, h, m) in enumerate(self.enz):
            (x0, y0, z0), (x1, y1, z1) = s["enz_home"][k], CUTS[k]
            n = s["near"]; bob = .016 * math.sin(t * 2.4 + k * 1.9)
            p = (CAVE + x0 + (x1 - x0) * n, y0 + (y1 - .13 - y0) * n, lv + z0 + (z1 - .09 - lv - z0) * n + bob)
            e = s["enz"][k]
            for o in (a, b, h): o.location = p
            a.hide_render = e > .5; b.hide_render = e <= .5
            a.rotation_euler = b.rotation_euler = (.4 * k, t * .6 + k, k)
            pop = 1 + .22 * math.sin(min(1, e) * math.pi)
            b.scale = (pop,) * 3; h.hide_render = e < .02; knob(m, "gain", .10 * e * (1 - .6 * f["chain"]))
        pts = s["chain"]
        for i, (x, y, z) in enumerate(pts):
            k = s["grow"][i]
            self.beads[i].location = (CAVE + x, y, z); self.beads[i].scale = (k,) * 3; self.beads[i].hide_render = k < .05
        for i, l in enumerate(self.links):
            broken = (i % 4 == 3 and s["cut"][min(2, i // 4)] > .05) or s["grow"][i + 1] < .5
            l.hide_render = broken
            common.set_curve(l, [(CAVE + p[0], p[1], p[2]) for p in pts[i:i + 2]])
        for k in range(3):
            c = s["cut"][k]; f = math.sin(math.pi * min(1, c * 1.6))
            x, y, z = CUTS[k]
            self.sparks[k].hide_render = f < .03; self.sparks[k].location = (CAVE + x, y - .06, z)
            knob(self.spark_m[k], "gain", 1.6 * f); self.sparks[k].scale = (.5 + c,) * 3
        for o, x, y, ph, r in self.bubbles:
            p = (t * .42 + ph) % 1.0
            o.location = (CAVE + x, y, lv + self.wave(x, y, t) + .005 + p * .03)
            k = r * min(1, p * 5, (1 - p) * 4); o.scale = (k, k, k * .8)
