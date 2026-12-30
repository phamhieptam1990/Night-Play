"""Tế bào trụ mềm (đỉnh vồng, so le, to nhỏ khác nhau), vòng sáng trong rãnh, thay lớp mặt, hõm loét."""
import paths, bpy, math, random
from mathutils import Vector
import mats, geo, common, shaders
from mats import knob
from timeline import WALL, WAVE_AT

CW, RS, CH = .235, .215, .56      # cách cột, cách hàng, chiều cao tế bào
COLS, ROWS = 11, 8
FLOOR, TOP = 0.0, .36             # mặt tế bào, mặt lớp nhầy
ULCER = (0.0, .46)                # tâm hõm loét
UR, UD = .40, .34                 # bán kính, độ sâu hõm
DOME = .055

def soft(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def bowl(x, y, cr):
    """Mặt hõm loét tròn: z bề mặt tại (x, y)."""
    r = math.hypot(x - ULCER[0], y - ULCER[1]) / UR
    if r >= 1 or cr <= 0: return 9.0
    return FLOOR + .03 - UD * cr * (1 - r * r) ** .7 * (1 + .05 * math.sin(x * 37) * math.sin(y * 41))

def pool(cr):
    """Mực và bán kính vũng axit trong hõm."""
    level = bowl(ULCER[0], ULCER[1], cr) + UD * cr * .34
    frac = max(0.0, 1 - (FLOOR + .03 - level) / (UD * cr))
    return level, UR * max(0.0, 1 - frac ** (1 / .7)) ** .5

def profile(r, top):
    """Đường sinh (bán kính, z so với đáy) từ tâm đáy qua thân tới đỉnh vồng."""
    pts = [(0, 0), (r * .7, .004), (r * .92, .03)]
    pts += [(r * (.93 + .07 * math.sin(k / 9 * 2.6)), .03 + (top - DOME - .03) * k / 9) for k in range(1, 10)]
    for k in range(1, 13):
        a = k / 12 * math.pi / 2
        pts.append((r * math.cos(a) ** .55, top - DOME + DOME * math.sin(a) ** .8))
    return pts

def body(name, r, top, mat, seg=30):
    pr = profile(r, top); verts, faces = [], []
    for rad, z in pr:
        for s in range(seg):
            a = s / seg * 6.2832; c, sn = math.cos(a), math.sin(a)
            k = (abs(c) ** 2.7 + abs(sn) ** 2.7) ** (-1 / 2.7)      # tiết diện vuông bo mềm
            verts.append((c * k * rad, sn * k * rad * .93, z))
    for i in range(len(pr) - 1):
        for s in range(seg):
            a, b = i * seg + s, i * seg + (s + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    for f in me.polygons: f.use_smooth = True
    me.attributes.new("u", "FLOAT", "POINT")
    me.attributes.new("r", "FLOAT", "POINT")
    me.materials.append(mat)
    return me

class Cell:
    def __init__(self, tag, x, y, r, top, mat, nuc):
        self.x, self.y, self.r, self.top = x, y, r, top
        me = body(tag, r, top, mat)
        self.o = common.inst(tag, me); self.n = common.inst(tag + "n", nuc)
        self.mat = mat; self.base = [v.co.copy() for v in me.vertices]; self.cut = 0.0

    def carve(self, cr):
        if abs(cr - self.cut) < 1e-4: return
        self.cut = cr; co, u, rim = [], [], []
        z0 = FLOOR - CH
        for p in self.base:
            z = z0 + p.z; lim = bowl(self.x + p.x, self.y + p.y, cr)
            d = min(1.0, math.hypot(p.x, p.y) / self.r)
            if lim < 8: lim = bowl(self.x + p.x * .45, self.y + p.y * .45, cr) - .030 + .055 * (1 - d ** 2.4) ** .5
            nz = min(z, lim)
            if cr > .35:                                   # không để đầu tế bào nhô lên giữa vũng axit
                level, rad = pool(cr)
                if nz < level + .05 and math.hypot(self.x + p.x - ULCER[0], self.y + p.y - ULCER[1]) < rad * 1.02: nz = min(nz, level - .014)
            co += [p.x, p.y, nz - z0]
            u.append(min(1.0, (z - nz) / .09))
            far = math.hypot(self.x + p.x - ULCER[0], self.y + p.y - ULCER[1]) / UR
            rim.append(cr * math.exp(-((far - 1.03) / .085) ** 2) * soft((p.z - self.top + .09) / .06))
        self.o.data.vertices.foreach_set("co", co)
        self.o.data.attributes["u"].data.foreach_set("value", u)
        self.o.data.attributes["r"].data.foreach_set("value", rim)
        self.o.data.update()

class Cells:
    def __init__(self):
        rng = random.Random(8)
        nuc_o = common.lit("nuc", "101440", "34407c", "6e7cb8", "a8b8e8", 1.0, .5)
        nuc_n = common.lit("nucn", "0c3c50", "2c7c90", "80d0d8", "d0ffff", 1.0, .5)
        nme = common.ico("nuc", 3, .052, nuc_o); nme2 = common.ico("nuc2", 3, .052, nuc_n)
        self.old, self.new = [], []
        for j in range(ROWS):
            for i in range(COLS):
                x = (i - COLS // 2) * CW + (j % 2) * CW * .5 + rng.uniform(-.008, .008)
                y = j * RS + (rng.uniform(-.008, .008) if j else 0)
                if (i, j) == (5, 0): x = 0.0
                r = CW * .5 * rng.uniform(.94, 1.04)
                top = CH + rng.uniform(-.038, .030)
                nz = rng.uniform(.30, .46)
                mo = shaders.glassy(f"co{i}_{j}", "0c1a40", "24467c", "84c8f4")
                mn = shaders.glassy(f"cn{i}_{j}", "16708c", "58dce4", "e8ffff")
                old = Cell(f"old{i}_{j}", x, y, r, top, mo, nme); new = Cell(f"new{i}_{j}", x, y, r, top, mn, nme2)
                for c in (old, new): c.ij = (i, j); c.nz = nz
                self.old.append(old); self.new.append(new)
        self.rings = []
        for k, c in enumerate(self.old):
            i, j = c.ij
            if j > 4 or not 1 <= i <= 9: continue
            m = mats.glow(f"ringm{k}", "ffd890", 0.0, soft=1.0)
            o = common.curve(f"ring{k}", 41, .0065, m)
            o.location = (WALL + c.x, c.y - .9, .5)          # gốc gần máy để vẽ sau tế bào
            z = FLOOR - CH + c.top - DOME - .004
            pts = []
            for s in range(41):
                a = s / 40 * 6.2832; cs, sn = math.cos(a), math.sin(a)
                q = (abs(cs) ** 2.7 + abs(sn) ** 2.7) ** (-1 / 2.7) * c.r * 1.015
                pts.append((cs * q, sn * q * .93 + .9, z - .5))
            common.set_curve(o, pts)
            self.rings.append((o, m, math.hypot(c.x, c.y - .2)))

    def set(self, s):
        t, cr = s["t"], s["crater"]
        for old, new in zip(self.old, self.new):
            i, j = old.ij; x, y = old.x, old.y
            a = WAVE_AT(i, j)
            out = soft((t - a) / .55)
            grow = soft((t - a - .04) / .50)
            z0 = FLOOR - CH
            old.o.location = (WALL + x, y, z0 + .34 * out); old.n.location = (WALL + x, y, z0 + old.nz + .34 * out)
            old.n.scale = new.n.scale = (1, 1, 1.35)
            knob(old.mat, "dim", .55 * soft((t - a + .35) / .4)); knob(old.mat, "alpha", 1 - out); knob(old.mat, "gain", 1 - .28 * s["renew"])
            old.o.hide_render = out > .9; old.n.hide_render = out > .45
            sz = max(.02, grow)
            new.o.location = (WALL + x, y, z0); new.o.scale = (1, 1, sz); new.o.hide_render = grow <= .01
            fresh = 1 - soft((t - a - 1.1) / 1.1)
            knob(new.mat, "gain", (1.15 + .9 * fresh) * (1 - .3 * s["crater"]))
            new.n.location = (WALL + x, y, z0 + new.nz * sz); new.n.hide_render = grow < .5
            for c, n in ((old, old.n), (new, new.n)):
                if c.o.hide_render: continue
                c.carve(cr)
                if bowl(x, y, cr) < z0 + c.nz + .07: n.hide_render = True
                if cr > .25 and math.hypot(x - ULCER[0], y - ULCER[1]) < UR * 1.45: n.hide_render = True
        seal = s["seal"]; reach = s["reach"]
        for o, m, d in self.rings:
            lit = soft((reach - d) / .18)
            flash = math.exp(-((reach - d - .16) / .11) ** 2)
            g = seal * lit * (1 + 1.6 * flash)
            o.hide_render = g < .03; knob(m, "gain", g)
