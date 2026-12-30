"""Cảnh mặt da nhìn ngoài: tấm da thủy tinh có nốt phồng, lỗ chân lông, hai ngón tay, hạt trồi ra / đi xuống."""
import paths, bpy, math, random
from mathutils import Vector, noise
import geo, mats, common, shaders, shape, finger
from mats import knob
from shape import ss

def axis(lo, hi, fine=.045, grow=1.07, core=1.7):
    """Lưới dày quanh gốc, thưa dần ra xa."""
    pos, x, d = [0.0], 0.0, fine
    while x < hi:
        if x > core: d *= grow
        x += d; pos.append(x)
    neg, x, d = [], 0.0, fine
    while x > lo:
        if x < -core: d *= grow
        x -= d; neg.append(x)
    return neg[::-1] + pos

class Sheet:
    """Mặt da: 'patch' (giữa, trong được) + phần ngoài đục. half = chỉ nửa sau (cảnh bổ)."""
    def __init__(self, tag, ox=0.0, half=False, hole=0.0, extent=(-9, 9, -8, 16)):
        self.ox, self.half, self.hole = ox, half, hole
        xs, ys = axis(extent[0], extent[1]), axis(0.0 if half else extent[2], extent[3])
        if half: ys = [y for y in ys if y >= 0]
        self.inner = shaders.skin(tag + "in", True); self.outer = shaders.skin(tag + "out", False)
        self.parts = []; R = 1.6
        for name, mat, keep in (("in", self.inner, lambda r: r < R), ("out", self.outer, lambda r: r >= R)):
            verts, index, faces = [], {}, []
            def v(i, j):
                if (i, j) not in index: index[(i, j)] = len(verts); verts.append((xs[i], ys[j]))
                return index[(i, j)]
            for j in range(len(ys) - 1):
                for i in range(len(xs) - 1):
                    r = math.hypot((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)
                    if r >= hole and keep(r): faces.append((v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)))
            me = bpy.data.meshes.new(tag + name); me.from_pydata([(x, y, 0) for x, y in verts], [], faces)
            for p in me.polygons: p.use_smooth = True
            me.attributes.new("u", "FLOAT", "POINT"); me.attributes.new("v", "FLOAT", "POINT"); me.materials.append(mat)
            o = bpy.data.objects.new(tag + name, me); bpy.context.scene.collection.objects.link(o); o.location.x = ox
            rel = [.035 * noise.noise(Vector((x * 1.7, y * 1.7, .3))) + .012 * noise.noise(Vector((x * 5, y * 5, 2.0)))
                   + .12 * noise.noise(Vector((x * .35, y * .35, 7.0))) * ss((math.hypot(x, y) - 1.5) / 2) for x, y in verts]
            pits = [self.pits(x, y) for x, y in verts]
            self.parts.append((o, verts, rel, pits))
        self.state = None

    def pits(self, x, y):
        """Các lỗ chân lông nhỏ rải quanh."""
        d = 0.0
        for px, py in ((-2.3, 1.4), (2.0, 2.6), (1.7, -1.9), (-1.6, -2.4), (.4, 4.2), (-3.5, 3.9), (3.8, .3), (-3.2, -.6)):
            d = max(d, math.exp(-((x - px) ** 2 + (y - py) ** 2) / .012))
        return d

    def set(self, bump, sq, red, xray=0.0, gain=1.0):
        for m in (self.inner, self.outer): knob(m, "red", red); knob(m, "gain", gain); knob(m, "vig", 0.0 if self.ox else 1.0)
        knob(self.inner, "xray", xray)
        key = (round(bump, 4), round(sq, 4))
        if key == self.state: return
        self.state = key
        for o, verts, rel, pits in self.parts:
            co, u, v = [], [], []
            for (x, y), h, p in zip(verts, rel, pits):
                r = math.hypot(x, y)
                pore = math.exp(-(r / .17) ** 2) if not self.hole else 0.0
                lip = math.exp(-((r - .27) / .09) ** 2)
                z = h + shape.lift(x, y, bump, sq) - pore * (.10 + .5 * bump) - p * .09 + lip * .035 * min(1.0, bump * 3)
                # hai đầu ngón ấn lõm da
                z -= .12 * sq * math.exp(-(((abs(x) - .72) / .26) ** 2 + (y / .5) ** 2))
                co += [shape.pinch(x, y, sq), y, z]
                d = shape.dome(math.hypot(x * (1 + .35 * sq), y)) * min(1.0, bump / .4)
                u.append(d); v.append(min(1.0, max(pore * 1.1, p * .8)))
            o.data.vertices.foreach_set("co", co)
            o.data.attributes["u"].data.foreach_set("value", u)
            o.data.attributes["v"].data.foreach_set("value", v)
            o.data.update()

def revolve(name, mat, grow=1.0, n=40, m=40):
    """Ống nang lông mờ dưới da."""
    verts, faces = [], []
    for i in range(m + 1):
        r, z = shape.at(i / m)
        for k in range(n):
            a = k / n * 6.2832; verts.append((math.cos(a) * r * grow, math.sin(a) * r * grow, z))
    for i in range(m):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n; faces.append((a, a + n, b + n, b))
    return geo.mesh_from(name, verts, faces, mat)

class Skin:
    def __init__(self):
        self.sheet = Sheet("skin")
        self.fingers = finger.pair("skinF")
        hm = common.jelly("skinhm", "3a4a9a", "8a9ae0", "e0e8ff", .4, .92, 0)
        rh = random.Random(17)
        for i, (hx, hy) in enumerate(((-1.5, -1.6), (-.55, -2.7), (.9, -2.1), (1.65, -3.3), (-1.9, -3.9), (.2, -4.2), (1.9, -.9),
                                      (-2.1, .2), (2.3, 1.4), (-1.3, 2.3), (.9, 2.9), (-.9, -1.15), (1.2, -1.25))):
            h = rh.uniform(.55, .95); lean = rh.uniform(-.45, .45)
            o = common.curve(f"skinhair{i}", 12, .020, hm)
            common.set_curve(o, [(hx + lean * (k / 11) ** 2, hy + .25 * (k / 11) ** 2, -.03 + h * (k / 11) * (1 - .3 * k / 11))
                                 for k in range(12)], [1.0 - .85 * k / 11 for k in range(12)])
        self.bulb = revolve("bulb", mats.glass("bulbm", "7ad8ff", power=2.0, k=.45, fill=.012))
        oil = common.jelly("oilS", "9a5a08", "f0a81c", "ffe490", .5, .96, 0)
        self.bead = common.jelly("beadS", "c8a860", "fff0c0", "ffffff", .75, 1.0, 0)
        yel = common.jelly("yelS", "b07808", "ffcc3c", "fff4c0", .75, 1.0, 0)
        r = random.Random(5); ball = common.ico("oilS", 3, 1.0, oil)
        self.oil = []
        for i in range(16):
            z = r.uniform(-1.75, -.45); w = shape.radius(z) * .55
            o = common.inst(f"oilS{i}", ball, (r.uniform(-w, w), r.uniform(-w, w), z), r.uniform(.12, .22)); self.oil.append(o)
        a, b = common.ico("g1", 3, 1.0, self.bead), common.ico("g2", 3, 1.0, yel)
        self.out = [(common.inst(f"out{i}", a if i % 3 else b), r.uniform(0, 6.283), r.uniform(.35, 1.0), r.uniform(0, .45),
                     r.uniform(.045, .085)) for i in range(11)]
        self.down = [(common.inst(f"dn{i}", a if i % 2 else b), r.uniform(0, 6.283), r.uniform(.1, .7), i / 16,
                      r.uniform(.05, .085)) for i in range(16)]
        self.objects = [o for o in bpy.context.scene.collection.objects if o.name.startswith(
            ("skin", "bulb", "oilS", "out", "dn"))]

    def set(self, s):
        t = s["t"]; bump, sq = s["bump"], s["sq"]
        self.sheet.set(bump, sq, s["red"], s["xray"])
        finger.press(self.fingers, 0.0, sq, s["away"], z=.12 + .35 * bump)
        x = s["xray"]
        self.bulb.hide_render = x < .02; knob(self.bulb.data.materials[0], "gain", x)
        for o in self.oil: o.hide_render = x < .1
        top = shape.lift(0, 0, bump, sq) - .5 * bump - .05
        for o, ang, far, delay, size in self.out:
            u = (s["out"] - delay) / .75
            o.hide_render = u <= 0
            if u <= 0: continue
            u = min(1.0, u)
            x_ = math.cos(ang) * far * .50 * u; y = -abs(math.sin(ang)) * far * .95 * u
            floor = shape.lift(x_, y, bump, sq) + .06
            z = max(floor, top * (1 - u * u) + floor * u * u + .75 * far * math.sin(u * 3.1416))
            o.location = (x_, y, z); o.scale = (size * min(1.0, u * 4),) * 3
        for o, ang, wide, delay, size in self.down:
            u = (s["down"] - delay * .8) / .8
            o.hide_render = u <= 0 or x < .05
            if u <= 0: continue
            u = min(1.0, u); z = .15 - 1.95 * u * u * (3 - 2 * u) - .1 * wide
            w = shape.radius(z) * wide * .7
            o.location = (math.cos(ang + u) * w, math.sin(ang + u) * w, z); o.scale = (size,) * 3
