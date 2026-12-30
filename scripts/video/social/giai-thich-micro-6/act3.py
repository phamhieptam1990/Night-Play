"""Cảnh 7-9: con tím bị đâm, bắn trả ba lần, kim dừng trước con cùng màu."""
import paths, bpy, math
from mathutils import Vector
import timeline as tl
from cells import Cell, Needle, Motes, ring, set_ring, shell, capsule, emit, link
from act1 import Stage
from timeline import C, ss, ramp
from mats import knob

class Stab(Stage):
    name = "stab"
    def build(self):
        self.p = Cell("sP", "purple", 2.7, .68, 41, a0=.30); self.a = Cell("sA", "orange", 2.2, .55, 42, a0=.40)
        self.n = Needle("sN", thick=1.35); self.back = Needle("sB", "ff90f0", 1.0, "ff70e0")

    def set(self, s):
        t = s["t"]; arrive = ramp(t, tl.ST["stab"], C[17] - .2); fire = ramp(t, tl.STAB, tl.STAB + .12)
        hit = math.exp(-(t - tl.STAB - .1) * 3) if t > tl.STAB + .1 else 0
        ac = Vector((.92, 0, 1.78)) + Vector((.3, 0, .6)) * (1 - arrive)
        self.a.place(ac, -24); self.a.glow(1.0)
        pc = Vector((-.05 - .07 * hit, 0, -.40 - .09 * hit))
        self.p.place(pc, 14 - 5 * hit, roll=18 * ramp(t, C[18] - 1.0, C[18])); self.p.glow(1.0 + .45 * hit)
        d = Vector((-.43, 0, -.90))
        self.n.set(ac, d, .85, fire, 1.05, spin=3 * fire)
        build = ramp(t, C[17] + .45, C[18] - .25)                  # dựng kim trả đũa rồi xoay về phía kẻ đâm
        turn = ramp(t, C[17] + .8, C[18])
        aim = Vector((-.95, 0, -.3)).lerp(Vector((.52, 0, .85)), turn).normalized()
        self.back.set(pc - aim * .5 + Vector((0, -.2, 0)), aim, 1.0, 0, .5, build, spin=6 * turn, show=build > .02)

class Counter(Stage):
    name = "counter"
    def build(self):
        self.p = Cell("cP", "purple", 2.0, .62, 51, a0=.30)
        self.o = [Cell(f"cO{i}", "orange", 1.7, .46, 52 + i, a0=.40) for i in range(3)]
        self.n = [Needle(f"cN{i}", "ff90f0", .9, "ff70e0") for i in range(3)]
        self.rings = [ring(f"cR{i}", "e8a0ff", .014, 1.2)[0] for i in range(3)]
        self.bits = Motes("cB", "9a70d8", 70, 8, .5)

    def set(self, s):
        t = s["t"]; self.p.place((0, 0, 0), 0, yaw=20 + 6 * math.sin(t * 1.4))
        kick = 0
        for i, (q, at) in enumerate(zip(tl.COUNTER, tl.SHOTS_BACK)):
            fire = ramp(t, at, at + .13); hit = math.exp(-(t - at - .12) * 3) if t > at + .12 else 0
            d = Vector((q[0], q[1], 0)); u = d.normalized(); kick = max(kick, hit)
            c = self.o[i]; c.place(d + u * (.16 * hit), 0, yaw=math.degrees(math.atan2(u.y, u.x)) + 90 + 9 * hit)
            c.glow(1.0 + .5 * hit - .25 * ramp(t, at + .3, at + 1.2))
            self.n[i].set(u * .1, u, .45, fire, d.length - .65, spin=3 * fire)
            r = t - at - .12; o = self.rings[i]
            o.hide_render = not (0 < r < .5)
            if 0 < r < .5: set_ring(o, d * .72, (1, 0, 0), (0, 1, 0), .1 + 1.3 * r)
        self.p.glow(1.0 + .35 * kick)
        self.bits.set(lambda i, v, a, b: (Vector((v.x * 3.4, v.y * 4.2, -1.6 - 1.2 * a)), .012 + .03 * b))

class Family(Stage):
    name = "family"
    def build(self):
        self.a = Cell("mA", "orange", 2.2, .55, 61, a0=.32); self.b = Cell("mB", "orange", 2.3, .60, 61, a0=.32)
        self.n = Needle("mN", thick=1.3)

    def set(self, s):
        t = s["t"]
        near = ramp(t, tl.ST["family"], tl.ST["family"] + .55); poke = ramp(t, tl.NICK, tl.NICK + .14)
        self.a.place((-.62, .1, -.62), -45); self.a.glow(.55 + .3 * ramp(t, C[20], C[20] + .5))
        self.b.place((.68, .1, .72), -45)
        self.b.glow(.45 + .55 * ramp(t, C[20] - .1, C[20] + .55) + .2 * ramp(t, C[21], C[21] + .4))
        self.n.set((-.58, -.05, -.58), (1, 0, 1), .65, .53 * near + .44 * poke, 1.0, spin=2 * near)
