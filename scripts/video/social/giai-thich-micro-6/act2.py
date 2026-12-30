"""Cảnh 4-6: chạm rồi bắn, quay chậm qua hai lớp màng, độc tràn vào và con xanh tan."""
import paths, bpy, math
from mathutils import Vector
import common, timeline as tl
from cells import Cell, Needle, Motes, ring, set_ring, shell, capsule, KIND
from act1 import Stage
from timeline import C, ss, ramp
from mats import knob

class Touch(Stage):
    name = "touch"
    def build(self):
        self.a = Cell("tA", "orange", 2.5, .56, 12); self.b = Cell("tB", "blue", 2.7, .56, 13)
        self.n = Needle("tN", thick=1.35)
        self.ring, _ = ring("tR", "ffd090", .018, 1.3)
        vil = shell("tv", "purple", .10, .55); me = capsule("tvil", 1.9, .34, vil, seed=2)
        me.hide_render = True; self.floor = []
        for i in range(-4, 5):
            for j in range(-3, 8):
                o = common.inst(f"tv{i}{j}", me.data, (i * .82 + .4 * (j % 2), j * .8, -3.2 + .25 * math.sin(i * 2 + j)))
                o.rotation_euler = (0, -math.pi / 2, 0); self.floor.append(o)
        self.proto = me
        knob(vil, "gain", .55)

    def set(self, s):
        t = s["t"]; go = ramp(t, tl.ST["touch"], C[7] + .95); fire = ramp(t, tl.FIRE, tl.FIRE + .14)
        hit = math.exp(-max(0, t - tl.FIRE - .1) * 4) if t > tl.FIRE else 0
        self.proto.hide_render = True
        self.a.place((-1.38, 0, 0), 0, roll=10 * go); self.a.glow(1.0)
        bx = .43 + .95 * (1 - go) + .12 * fire
        self.b.place((bx, .0, 0), 0, yaw=90 - 12 * (1 - go)); self.b.glow(1.0 + .5 * hit)
        self.n.set((-1.45, -.05, .05), (1, 0, 0), 1.05, fire, 1.0, spin=3 * fire)
        r = (t - tl.FIRE - .08)
        self.ring.hide_render = not (0 < r < .6)
        if 0 < r < .6: set_ring(self.ring, (-.1, 0, .05), (0, 1, 0), (0, 0, 1), .15 + 1.6 * r)

class Fire(Stage):
    name = "fire"
    def build(self):
        self.a = Cell("fA", "orange", 8.0, 1.35, 21, a0=.24); self.b = Cell("fB", "blue", 8.0, 1.35, 22, a0=.24)
        self.ia = shell("fi1", "orange", .05, .75); capsule("fiA", 7.6, 1.18, self.ia)
        self.ib = shell("fi2", "blue", .05, .75); capsule("fiB", 7.6, 1.18, self.ib)
        o = bpy.data.objects
        self.inner = (o["fiA"], o["fiB"])
        self.n = Needle("fN", thick=1.25)
        self.rings = [ring(f"fR{i}", c, .010, 1.2)[0] for i, c in enumerate(("bfe8ff",) * 3 + ("ffc070",) * 3)]
        self.deb = Motes("fD", "ffd9a0", 60, 9, 1.2)

    def set(self, s):
        t = s["t"]
        ext = .06 * ramp(t, C[8], C[9]) + .94 * ramp(t, C[9] - .05, C[11] + .25)      # quay chậm
        for c, x, ob, m in ((self.a, -1.80, self.inner[0], self.ia), (self.b, 1.80, self.inner[1], self.ib)):
            c.place((x, .25, 0), 90); c.glow(.75); ob.location = (x, .25, 0); ob.rotation_euler = (0, -math.pi / 2, 0); knob(m, "gain", .8)
        self.n.set((-1.38, -.05, .05), (1, 0, 0), 1.0, ext, 1.25, spin=5 * ext)
        for i, o in enumerate(self.rings):
            start = (C[9] + .12 if i < 3 else C[10] + .5) + .22 * (i % 3); r = t - start
            o.hide_render = not (0 < r < .9)
            if 0 < r < .9:
                set_ring(o, (-.45 if i < 3 else .45, 0, .05), (0, 1, 0), (0, 0, 1), .10 + .75 * r)
                o.data.bevel_depth = .016 * (1 - r / .9) + .002
        def deb(i, v, a, b):
            r = t - (C[10] + .55)
            if r < 0: return None
            return Vector((.50, 0, .05)) + Vector((abs(v.x) * .9, v.y * .6, v.z)) * (.1 + .55 * a) * min(1.4, r * 1.1), .022 * b
        self.deb.set(deb)

class Die(Stage):
    name = "die"
    def build(self):
        self.a = Cell("dA", "orange", 2.3, .60, 31, a0=.40); self.b = Cell("dB", "blue", 2.9, .70, 32, a0=.30)
        self.n = Needle("dN", thick=1.3)
        self.cloud = common.jelly("dc", "ff6a00", "ff8a10", "ffc050", .42, .85, 0); capsule("dcl", 2.55, .56, self.cloud, bump=.14, seed=5)
        self.co = bpy.data.objects["dcl"]
        self.tox = Motes("dT", "ff8a08", 190, 6, 1.45)
        self.ash = Motes("dH", "7ab8ff", 420, 7, 1.0)

    def set(self, s):
        t = s["t"]; flood = ramp(t, C[12], C[13] + .1); dim = ramp(t, C[13] + .2, C[14] + .7)
        gone = ramp(t, C[14] + .15, tl.END["die"] + .1)
        tilt = -30; ax = Vector((math.cos(math.radians(tilt)), 0, math.sin(math.radians(tilt))))
        ctr = Vector((.25, 0, -.05))
        self.a.place((-2.05, .1, .75), 62); self.a.glow(.95)
        self.b.place(ctr, tilt); self.b.glow(1.0 - .72 * dim, 1.0 - .82 * gone, 1.05 - .5 * dim)
        entry = Vector((-.34, 0, .25)); base = Vector((-1.85, -.05, .66))
        tip = self.n.set(base, entry - Vector((-1.85, 0, .66)), .8, .95, .75, gain=1 - .45 * dim)
        self.co.location = tip.lerp(ctr, flood); self.co.rotation_euler = (0, math.radians(-tilt), 0)
        k = .15 + .85 * flood; self.co.scale = (k, k, k); self.co.hide_render = flood <= 0
        knob(self.cloud, "alpha", (1 - .9 * gone) * min(1, flood * 3)); knob(self.cloud, "gain", 1.15 - .55 * dim)
        def tox(i, v, a, b):
            end = ctr + ax * ((a - .5) * 2.0) + Vector((v.x * .2, v.y * .45, v.z * .45))
            p = tip.lerp(end, min(1.0, flood * (.8 + .9 * b)))
            r = .052 * (.35 + b) * (1 - dim * .65) * (1 - gone)
            return (p, r) if flood > .02 and r > .008 else None
        self.tox.set(tox)
        def ash(i, v, a, b):
            start = a * .65
            if gone <= start: return None
            f = (gone - start) / (1 - start)
            p = ctr + ax * ((b - .5) * 2.6) + Vector((v.x * .45, v.y * .55, v.z * .65)) + Vector((v.x * .9, v.y * .4, v.z * .5 + .8)) * f * .9
            return p, .030 * (1 - .75 * f) * (.4 + ((i * 7) % 10) / 10)
        self.ash.set(ash)
