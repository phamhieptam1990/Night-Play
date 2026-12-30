"""Cảnh kết: thành ruột thủy tinh với hàng nghìn chớp sáng nhỏ như phố đêm."""
import paths, bpy, bmesh, math, random
from mathutils import Vector
import common, timeline as tl
from cells import Cell, Motes, emit, shell, capsule
from act1 import Stage
from mats import knob

def ground(x, y): return -1.1 + .35 * math.sin(x * .55 + y * .23) + .28 * math.cos(y * .42 - x * .2)

class City(Stage):
    name = "city"
    def build(self):
        rng = random.Random(9)
        mats_v = [shell(f"cv{i}", k, .10, .72) for i, k in enumerate(("blue", "purple"))]
        protos = [capsule(f"cvp{i}", 2.0, .36, m, seed=i) for i, m in enumerate(mats_v)]
        for p in protos: p.hide_render = True
        self.protos = protos
        for m in mats_v: knob(m, "gain", .55)
        self.spots = []; y = -5.0; row = 0
        while y < 30:
            x = -9 + .45 * (row % 2)
            while x < 9:
                px, py = x + rng.uniform(-.18, .18), y + rng.uniform(-.2, .2)
                z = ground(px, py) + rng.uniform(-.35, .25)
                o = common.inst(f"vl{row}_{len(self.spots)}", protos[0 if rng.random() < .7 else 1].data, (px, py, z - .5),
                                (rng.uniform(.75, 1.1),) * 3)
                o.rotation_euler = (rng.uniform(-.16, .16), -math.pi / 2 + rng.uniform(-.16, .16), 0)
                self.spots.append((px, py, z))
                x += .92
            y += .88; row += 1
        cols = ("ffb040", "5ad8ff", "e890ff", "ffffff")
        dots = [common.ico(f"cd{i}", 1, 1.0, emit(f"cdm{i}", c, 1.5)) for i, c in enumerate(cols)]
        self.fl = []
        for i in range(2600):
            y = rng.uniform(-4, 14) if i < 1100 else rng.uniform(10, 48)
            x = rng.uniform(-9, 9) * (1 if y < 14 else 2)
            o = common.inst(f"fk{i}", rng.choices(dots, (5, 5, 3, 1))[0], (x, y, ground(x, y) + rng.uniform(.5, 1.05)))
            self.fl.append((o, rng.uniform(.035, .085), rng.uniform(0, 6.28), rng.uniform(3, 8)))
        self.rods = []
        for i in range(9):
            c = Cell(f"cr{i}", ("orange", "blue", "purple")[i % 3], .9, .2, 80 + i)
            p = (rng.uniform(-2.2, 2.2), -1.5 + i * .95, rng.uniform(.1, .7))
            self.rods.append((c, p, rng.uniform(-35, 35), rng.uniform(0, 180)))

    def set(self, s):
        t = s["t"]
        for p in self.protos: p.hide_render = True
        for o, r, ph, sp in self.fl:
            k = max(0.0, math.sin(t * sp + ph)) ** 4
            o.scale = (r * (.35 + 1.5 * k),) * 3
        for c, p, tilt, yaw in self.rods:
            c.place(p, tilt, yaw=yaw + 12 * math.sin(t + p[0])); c.glow(.95)
