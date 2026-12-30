"""Làn hơi TÍM (một kiểu duy nhất cho mọi lần xuất hiện), giọt mồ hôi, sóng kháng sinh, hạt bay."""
import paths, bpy, bmesh, math, random
from mathutils import Vector
import geo, mats, matsm
from mats import knob

class Wisp:
    """Làn hơi: các dải xoắn mềm + cụm khói tròn + bụi sáng trôi theo một đường cong."""
    def __init__(self, name, points, width, seed, strands=7, puffs=56):
        self.path = geo.Path(points); self.w = width; r = random.Random(seed)
        self.mat = mats.flow(f"wf-{name}", "7322ff", .85, soft=1.5, freq=13)
        self.puff = mats.glow(f"wp-{name}", "6a1ee8", .11, soft=2.6)
        self.dot = mats.glow(f"wd-{name}", "c9a0ff", 1.2)
        self.objs = []
        for i in range(strands):
            ph, turns, rr = r.random() * 6.28, r.uniform(1.6, 3.2), r.uniform(.35, 1.0)
            pts = []
            for k in range(15):
                u = k / 14; p, _, a, b = self.path.at(u)
                ang = ph + u * turns * 6.28; rad = width * rr * (.25 + 1.0 * u)
                pts.append(tuple(p + a * math.cos(ang) * rad + b * math.sin(ang) * rad))
            self.objs.append(geo.tube(f"{name}-s{i}", pts, width * r.uniform(.10, .24), self.mat,
                                      taper=lambda u: .35 + 1.2 * math.sin(3.14 * u) ** 2, segs=10, n=90))
        self.p = []
        ball = self.ball(f"{name}-pm", 1.0, 3, self.puff); grain = self.ball(f"{name}-dm", 1.0, 1, self.dot)
        for i in range(puffs * 2):
            small = i >= puffs
            o = bpy.data.objects.new(f"{name}-p{i}", grain if small else ball)
            bpy.context.scene.collection.objects.link(o); self.objs.append(o)
            self.p.append((o, i % puffs / puffs, r.random() * 6.28, r.uniform(.3, 1.0), small))
        self.set(0, 0, 0)

    def ball(self, name, rad, sub, mat):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=rad)
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        for f in me.polygons: f.use_smooth = True
        me.materials.append(mat); return me

    def set(self, t, amp, head, size=1.0):
        """amp 0..1 độ đậm; head: đầu làn hơi đã đi tới đâu (0..1.15)."""
        on = amp > .01
        for o in self.objs: o.hide_render = not on
        if not on: return
        knob(self.mat, "amp", amp); knob(self.mat, "head", head); knob(self.mat, "phase", t * 7)
        knob(self.puff, "gain", .11 * amp); knob(self.dot, "gain", 1.2 * amp)
        for o, u0, ph, rr, small in self.p:
            u = (u0 + t * .11) % 1.0
            vis = u < head
            o.hide_render = not vis
            if not vis: continue
            p, _, a, b = self.path.at(u)
            ang = ph + t * 1.3 + u * 9; rad = self.w * rr * (.4 + 1.7 * u) * size
            o.location = p + a * math.cos(ang) * rad + b * math.sin(ang) * rad
            env = math.sin(3.14159 * min(.98, max(.02, u))) ** .6
            s = self.w * (.07 if small else .55 + 1.0 * u) * env * size
            o.scale = (s, s, s)

class Drop:
    """Giọt mồ hôi trong veo: vỏ mép sáng + đốm phản chiếu, rung nhẹ."""
    def __init__(self, name, r):
        self.mat = matsm.shell(f"drop-{name}", "c4f2ff", power=2.6, k=.85, fill=.018, dense=.90, spec=1.5)
        self.inner = matsm.shell(f"drop2-{name}", "7fd8ff", power=6.0, k=.35, fill=0.0, dense=1.0)
        self.o = geo.sphere(name, (0, 0, 0), r, self.mat, 5)
        self.i = geo.sphere(name + "-i", (0, 0, 0), r * .84, self.inner, 4); self.i.parent = self.o
        self.base = [v.co.copy() for v in self.o.data.vertices]; self.r = r

    def set(self, t, loc, scale, squash=1.0, gain=1.0):
        on = scale > .01 and gain > .01
        self.o.hide_render = self.i.hide_render = not on
        if not on: return
        self.o.location = loc; self.o.scale = (scale, scale, scale * squash)
        for v, b in zip(self.o.data.vertices, self.base):
            n = b / self.r
            v.co = b * (1 + .028 * math.sin(n.x * 3.1 + t * 3.0) * math.sin(n.z * 2.7 - t * 2.2) + .016 * math.sin(n.y * 5 + t * 4))
        self.o.data.update()
        knob(self.mat, "gain", gain); knob(self.inner, "gain", gain)

class Waves:
    """Sóng kháng sinh: vỏ cầu xanh lá nở ra từ chùm, kèm hạt nhỏ bay theo."""
    def __init__(self, center):
        self.c = Vector(center); self.shells = []
        for i in range(3):
            m = matsm.shell(f"wave{i}", "8dff7a", power=3.6, k=1.1)
            self.shells.append((geo.sphere(f"wave{i}", center, 1.0, m, 5), m))
        r = random.Random(31); self.dot = mats.glow("abx", "d4ff9a", 1.6); self.dots = []
        for i in range(150):
            d = Vector((r.gauss(.55, .8), r.gauss(0, .8), abs(r.gauss(0, .5)))).normalized()
            o = geo.sphere(f"abx{i}", center, r.uniform(.05, .11), self.dot, 1)
            self.dots.append((o, d, r.random()))

    def set(self, p, amp):
        """p: tiến trình liên tục (mỗi 1.0 = một đợt); amp độ mạnh."""
        on = amp > .01
        for i, (o, m) in enumerate(self.shells):
            u = (p - i / 3) % 1.0 if p > i / 3 else 0.0
            o.hide_render = not on or u <= 0
            s = 1.6 + u * 7.0; o.scale = (s, s, s * .62)
            knob(m, "gain", amp * (1 - u) ** 1.3)
        for o, d, ph in self.dots:
            u = (p * 1.1 + ph) % 1.0
            o.hide_render = not on or p < ph * .8
            o.location = self.c + d * (1.4 + u * 7.0)
            s = amp * math.sin(3.14 * u); o.scale = (s, s, s)
