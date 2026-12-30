"""Mặt cắt thành dạ dày nhìn chếch (tâm x=40): tế bào, lớp gel trong, axit hổ phách, mô nền, hõm loét."""
import paths, bpy, math, random
from mathutils import Vector, noise
import mats, geo, common, shaders
from mats import knob
from timeline import WALL
from cave import caustic
from cells import Cells, ROWS, RS, TOP, FLOOR, CH, DOME, ULCER, UR, UD, bowl, soft, pool

XL, XR, YB = -1.4, 1.4, ROWS * RS

def sheet(name, nx, ny, mat, attrs=("u",)):
    faces = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i)
             for j in range(ny - 1) for i in range(nx - 1)]
    o = geo.mesh_from(name, [(0, 0, 0)] * (nx * ny), faces, mat)
    for a in attrs: o.data.attributes.new(a, "FLOAT", "POINT")
    return o

def put(o, co, **attrs):
    o.data.vertices.foreach_set("co", co)
    for k, v in attrs.items(): o.data.attributes[k].data.foreach_set("value", v)
    o.data.update()

def disc(name, mat, nr=14, na=60):
    faces = [(j * na + i, (j + 1) * na + i, (j + 1) * na + (i + 1) % na, j * na + (i + 1) % na)
             for j in range(nr - 1) for i in range(na)]
    o = geo.mesh_from(name, [(0, 0, 0)] * (nr * na), faces, mat)
    o.data.attributes.new("u", "FLOAT", "POINT")
    o.data.attributes.new("c", "FLOAT", "POINT")
    o["n"] = (nr, na)
    return o

def shape_disc(o, center, rx, ry, z, edge, ripple, t):
    """Vệt lỏng dẹt: mép không đều, giữa hơi dày, gợn nhẹ."""
    nr, na = o["n"]; co, u, c = [], [], []
    ox, oy, oz = o.location
    for j in range(nr):
        f = j / (nr - 1)
        for i in range(na):
            a = i / na * 6.2832
            k = 1 + edge * (math.sin(3 * a + t * 1.3) * .6 + math.sin(5 * a - t * 1.9) * .4)
            x, y = center[0] + rx * f * k * math.cos(a), center[1] + ry * f * k * math.sin(a)
            h = z + .016 * (1 - f ** 4) + ripple * math.sin(x * 23 + t * 3) * math.sin(y * 19 - t * 2)
            co += [WALL + x - ox, y - oy, h - oz]; u.append(min(1, max(0, .7 - .15 * f + 26 * (h - z - .012))))
            c.append(caustic(x * 2.6, y * 2.6, t))
    put(o, co, u=u, c=c)

def seep_depth(x, t, amount):
    lobe = sum(a * math.exp(-((x - c - .03 * math.sin(t * 1.3 + c * 9)) / w) ** 2)
               for c, w, a in ((-.50, .16, .15), (-.14, .12, .11), (.18, .18, .17), (.54, .13, .12)))
    return amount * max(0.0, min(.25, .03 + lobe))

class Wall:
    def __init__(self):
        before = set(bpy.data.objects); rng = random.Random(11)
        self.cells = Cells()
        self.front_cells = [c for c in self.cells.old if c.ij[1] == 0]
        self.top_m = shaders.gel("gel_top"); self.front_m = shaders.gel("gel_front", True)
        self.nx, self.ny, self.nz = 190, 70, 34
        self.top = sheet("gel_top", self.nx, self.ny, self.top_m, ("u", "v"))
        self.front = sheet("gel_front", self.nx, self.nz, self.front_m, ("u", "v"))
        self.film_m = shaders.liquid("film", .72, (1.3, 4.0), "8a4c00", "e09a18"); self.film = sheet("film", self.nx, self.ny, self.film_m)
        self.top.location = (WALL, -.4, TOP); self.front.location = (WALL, -.55, TOP / 2)
        self.film.location = (WALL, -.5, TOP + .2)
        self.lip_m = mats.glow("lip", "88c8d0", .35, soft=1.4); self.lip = common.curve("lip", self.nx, .005, self.lip_m)
        self.tissue()
        dot = common.lit("bic", "1c5868", "5cb0c0", "c8f4f8", "e8ffff", 1.0, .5)
        me = common.ico("bic", 2, 1.0, dot)
        self.bic = [(common.inst(f"bic{i}", me), rng.uniform(-.85, .85), rng.uniform(.0, 1.1), rng.uniform(.07, TOP - .05),
                     rng.uniform(.006, .011), rng.uniform(0, 6)) for i in range(60)]
        self.bic.append((common.inst("bic_hero", me), .26, -.06, .20, .022, 0.0))
        self.hollow = disc("hollow", shaders.crater("hollow"), 26, 90); self.hollow.location = (WALL, 0, 0)
        for p in self.hollow.data.polygons: p.use_smooth = True
        self.pud_m = shaders.liquid("pud", .82, (.9, 3.0))
        self.pud = disc("pud", self.pud_m); self.pud.location = (WALL, -.7, .5); knob(self.pud_m, "gain", 1.12)
        self.pool_m = shaders.liquid("sore_pool", .86, (.9, 3.0))
        self.pool = disc("sore_pool", self.pool_m); self.pool.location = (WALL, -.6, .4); knob(self.pool_m, "gain", 1.15)
        self.men = common.curve("pool_edge", 61, .0045, mats.glow("pool_edge", "ffd070", .55, soft=1.2))
        self.men.location = (WALL, -.75, .45)
        self.objects = [o for o in bpy.data.objects if o not in before]

    def tissue(self):
        """Mô nền kéo xuống hết khung: mặt mờ và vài mạch thủy tinh mảnh."""
        m = shaders.tissue("tissue"); z1 = FLOOR - CH + .012
        verts = [(WALL + x, -.135, z) for z in (z1 - 2.4, z1) for x in (-2.4, 2.4)]
        verts += [(WALL + x, 2.4, z1) for x in (-2.4, 2.4)]
        geo.mesh_from("tissue", verts, [(0, 1, 3, 2), (2, 3, 5, 4)], m)
        rng = random.Random(4)
        vm = mats.glass("vessel", "6c88c8", power=1.4, k=.30, fill=.020)
        vr = mats.glass("vessel_r", "a46890", power=1.4, k=.30, fill=.020)
        for n, (z, r, mat) in enumerate(((-.72, .026, vr), (-.86, .016, vm), (-1.06, .034, vm), (-1.30, .020, vr))):
            pts = [(WALL - 1.3 + k * .26, -.20, z + rng.uniform(-.06, .06)) for k in range(11)]
            geo.tube(f"ves{n}", pts, r, mat, segs=12, n=90)
            for k in (2, 5, 8):
                p = Vector(pts[k]); d = rng.choice((-1, 1))
                geo.tube(f"br{n}_{k}", [p, p + Vector((.10, 0, .07 * d)), p + Vector((.19, 0, .16 * d))], r * .45, mat,
                         segs=8, n=20, taper=lambda u: 1 - .7 * u)

    def under(self, x):
        """Mép dưới lớp gel ôm theo đỉnh vồng của hàng tế bào trước, lún xuống ở rãnh."""
        best = FLOOR - .10
        for c in self.front_cells:
            d = abs(x - c.x) / c.r
            if d >= 1: continue
            top = FLOOR - CH + c.top
            z = top - DOME + DOME * max(0.0, 1 - d ** 3.6) ** .5
            if d > .9: z -= (d - .9) * .35
            best = max(best, z)
        return best + .006

    def set(self, s):
        t, hole, cr = s["t"], s["hole"], s["crater"]
        nx, ny, nz = self.nx, self.ny, self.nz
        xs = [XL + (XR - XL) * i / (nx - 1) for i in range(nx)]
        ys = [-.125 + (YB + .1) * (j / (ny - 1)) for j in range(ny)]
        wave = lambda x, y: (TOP + .010 * math.sin(x * 5 + y * 3 + t * 1.4) + .006 * math.sin(y * 8 - x * 4 - t * 1.8))
        co, fco, zero, fu, wu = [], [], [], [], []
        o = self.top.location; fo = self.film.location
        for y in ys:
            for x in xs:
                z = wave(x, y)
                r = math.hypot(x - ULCER[0], y - ULCER[1])
                w = hole * soft((.60 - r) / .24)
                zz = z + (min(bowl(x, y, cr), FLOOR + .02) - .10 - z) * w      # thủng: tụt khỏi tầm nhìn
                co += [WALL + x - o.x, y - o.y, zz - o.z]; zero.append(0.0)
                fco += [WALL + x - fo.x, y - fo.y, zz + .012 - fo.z]
                fu.append(.5 + .25 * math.sin(x * 7 - t * 1.5 + y * 4) * math.sin(y * 6 + t))
        put(self.top, co, u=zero, v=zero); put(self.film, fco, u=fu)
        o = self.front.location
        co, u, v = [], [], []
        edge = [(x, wave(x, ys[0]), self.under(x)) for x in xs]
        amount = s["seep"]
        for k in range(nz):
            f = k / (nz - 1)
            for x, hi, lo in edge:
                z = lo + (max(hi, lo) - lo) * f
                co += [WALL + x - o.x, -.127 - o.y, z - o.z]
                d = hi - z; dep = seep_depth(x, t, amount)
                a = soft((dep - d + .03) / .14) * (1 - min(1, d / .27)) ** 1.1 * soft(.45 + d / .09) if amount > 0 else 0.0
                u.append(a * min(1, amount * 1.4))
                spark = max(0, noise.noise(Vector((x * 15, t * 3.0, z * 15)))) * 1.3
                v.append(amount * math.exp(-((d - dep - .02) / .03) ** 2) * spark)
        put(self.front, co, u=u, v=v)
        common.set_curve(self.lip, [(WALL + x, -.13, hi) for x, hi, lo in edge])
        ga = s["gel_a"]
        for o_, m, a_ in ((self.top, self.top_m, ga), (self.front, self.front_m, ga * max(0, 1 - 1.3 * cr))):
            knob(m, "alpha", a_); o_.hide_render = a_ < .02
        self.film.hide_render = s["film"] < .02; knob(self.film_m, "alpha", s["film"])
        knob(self.film_m, "gain", .86)
        self.lip.hide_render = ga < .3 or hole > .02; knob(self.lip_m, "gain", .35 * ga)
        for o_, x, y, z, r, ph in self.bic:
            gone = hole * soft((.66 - math.hypot(x - ULCER[0], y - ULCER[1])) / .2)
            o_.location = (WALL + x + .012 * math.sin(t * 1.3 + ph), y, z + .016 * math.sin(t * 1.9 + ph))
            k = r * (.7 + .6 * s["bic"]) * (1 - gone) * min(1, ga * 1.6)
            o_.scale = (k, k, k); o_.hide_render = k < .002
        self.cells.set(s)
        d = s["drop"]; on = 0 < d < 1
        self.pud.hide_render = not on
        if on:        # vệt axit lỏng trượt trên mặt: chạm rãnh thì bè ra rồi trôi tiếp, không lọt xuống
            fade = soft(min(d, 1 - d) * 6)
            q = 1 + .14 * math.sin(d * 28)
            shape_disc(self.pud, (-.55 + 1.05 * d, .20 - .08 * d), .25 * q * fade, .12 / q * fade, FLOOR + .016,
                       .14, .004, t)
        self.hollow.hide_render = cr < .25
        if cr >= .25:
            nr, na = self.hollow["n"]; co = []
            for j in range(nr):
                f = .995 * j / (nr - 1)
                for i in range(na):
                    a = i / na * 6.2832
                    x, y = ULCER[0] + UR * f * math.cos(a), ULCER[1] + UR * f * math.sin(a)
                    co += [x, y, bowl(x, y, cr) - .048]
            put(self.hollow, co, u=[0.0] * (nr * na))
        show = cr > .35
        self.pool.hide_render = not show
        if show:
            level, rad = pool(cr)
            shape_disc(self.pool, ULCER, rad * .98, rad * .95, level, .03, .008, t)
        self.men.hide_render = not show
        if show:
            o = self.men.location
            common.set_curve(self.men, [(WALL + ULCER[0] + rad * .97 * math.cos(a) - o.x, ULCER[1] + rad * .94 * math.sin(a) - o.y,
                                         level + .012 - o.z) for a in (k / 60 * 6.2832 for k in range(61))])
