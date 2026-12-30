"""Tấm da thủy tinh (chép từ Micro 3, thêm vị trí lỗ chân lông tuỳ cảnh)."""
import paths, bpy, math
from mathutils import noise, Vector
import shaders, shape
from mats import knob
from shape import ss

HOLES = ((-2.3, 1.4), (2.0, 2.6), (1.7, -1.9), (-1.6, -2.4), (.4, 4.2), (-3.5, 3.9), (3.8, .3), (-3.2, -.6))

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
    def __init__(self, tag, ox=0.0, half=False, hole=0.0, extent=(-9, 9, -8, 16),
                 holes=HOLES, width=.012):
        self.holes, self.width = holes, width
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
        for px, py in self.holes:
            d = max(d, math.exp(-((x - px) ** 2 + (y - py) ** 2) / self.width))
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
                pore = 0.0
                lip = 0.0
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

