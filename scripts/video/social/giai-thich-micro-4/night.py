"""Cảnh mặt da ban đêm: tấm da thủy tinh có lỗ chân lông, lông tơ, ba con ve chui ra bò từ lỗ này sang lỗ khác,
hạt melatonin lam toả từ da vào ve."""
import paths, bpy, math, random
from mathutils import Vector, Matrix
import common, mats, sheet_skin, mite, geo
from mats import knob
from shape import ss
from timeline import NIGHT, PORES, night_mite, mel_hero

class Night:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        rng = random.Random(17)
        self.sheet = sheet_skin.Sheet("night", NIGHT, holes=PORES, width=.030)
        rim = mats.glow("porerim", "a8d0ff", .55, soft=1.0)
        dim = mats.glow("porerim2", "3a60c0", .14, soft=1.0)
        hole = common.lit("hole", "000208", "02051a", "060c2c", "101e48", 1.0, .2)
        for i, (x, y) in enumerate(PORES):
            ring = lambda a0, a1, n: [(NIGHT + x + .21 * math.cos(a0 + (a1 - a0) * k / n), y + .21 * math.sin(a0 + (a1 - a0) * k / n), .005)
                                      for k in range(n + 1)]
            geo.tube(f"prim{i}", ring(0, 6.6, 22), .010, dim, segs=8, n=60)
            geo.tube(f"parc{i}", ring(1.5, 3.9, 12), .019, rim, lambda u: .15 + .85 * math.sin(math.pi * u), segs=8, n=40)
            geo.sphere(f"phole{i}", (NIGHT + x, y, -.035), .19, hole, 3, (1, 1, .22))
        self.hairm = common.jelly("vellus", "0e1640", "243478", "7890d0", .28, .75, 0)
        hairs = [(x + .26, y + .10) for x, y in PORES if x > .9 or y > 1.6 or x < -1.5] + [(rng.uniform(-3.5, 3.5), rng.uniform(1.2, 5.5)) for _ in range(16)]
        for i, (x, y) in enumerate(hairs):
            h = rng.uniform(.8, 1.5); lx, ly = rng.uniform(-.5, .5), rng.uniform(.1, .6)
            o = common.curve(f"vh{i}", 14, .024, self.hairm)
            common.set_curve(o, [(NIGHT + x + lx * u * u, y + ly * u * u, h * u * (1 - .25 * u)) for u in (k / 13 for k in range(14))],
                             [1.1 - 1.0 * k / 13 for k in range(14)])
        self.mites = [mite.Mite(f"nm{i}", (.80, .74, 1.14, .82)[i]) for i in range(4)]
        for m in self.mites: m.root.rotation_mode = "QUATERNION"
        self.melm = mats.glow("mel", "40d8ff", 1.5); self.melh = mats.glow("melh", "2090ff", .35, soft=2.0)
        a, b = common.ico("mel", 2, 1.0, self.melm), common.ico("melh", 2, 1.0, self.melh)
        self.mel = []
        i = 0
        while len(self.mel) < 46:
            i = len(self.mel)
            x, y = rng.uniform(-1.3, 1.5), rng.uniform(-1.3, 2.0)
            if abs(y + .15) < .32 and abs(x) < .8: continue          # chừa thân con chính
            src = Vector((NIGHT + x, y, .02))
            self.mel.append((common.inst(f"mel{i}", a), common.inst(f"melh{i}", b), src, i % 3, rng.random(),
                             rng.uniform(.010, .018), rng.uniform(0, 6.3), rng.uniform(.10, .42)))
        self.hero = [common.inst("melbig", a), common.inst("melbigh", b)]
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t = s["t"]
        pos, k = mel_hero(t)
        for o, r in zip(self.hero, (.050, .12)):
            o.location = pos; o.scale = (r * k,) * 3; o.hide_render = k < .02
        self.sheet.set(0.0, 0.0, 0.0, 0.0, .085 + .02 * s["mel"])
        heads = []
        for i, m in enumerate(self.mites):
            base, head, out, dist = night_mite(i, t)
            sc = m.root.scale[0]
            rise = 1 - out                                           # còn trong lỗ: chúc đầu lên, chìm xuống
            look = s["look"] if i == 2 else 0.0
            p = Vector(base) + Vector((0, 0, .15 * sc - .55 * rise * sc + .17 * look))
            q = Matrix.Rotation(head, 3, "Z") @ Matrix.Rotation(-1.05 * rise - .42 * look, 3, "Y")
            m.root.location = p; m.root.rotation_quaternion = q.to_quaternion()
            m.root.hide_render = False
            blue = s["absorb"]
            m.set(dist * 7.0, .12 * math.sin(dist * 3 + i) * (1 - look), .55 * look, .15 + .85 * blue, .75 + .2 * blue)
            for o in m.objects[1:]: o.hide_render = out < .02
            heads.append(p + q @ Vector((.05 * sc, 0, .05)))
        for o, h, src, to, order, r, ph, high in self.mel:
            born = ss((s["mel"] * 1.5 - order) / .4)
            u = ss((s["absorb"] * 1.8 - order) / .7)
            up = src + Vector((.06 * math.sin(t * 1.3 + ph), .06 * math.cos(t + ph), high * born))
            near = (heads[to] - up).length < 1.5
            pos = up.lerp(heads[to], u) if near else up + Vector((0, 0, .5 * u))
            o.location = h.location = pos
            k = r * born * (1 - ss((u - .45) / .25))
            o.scale = (k,) * 3; h.scale = (k * 2.6,) * 3
            o.hide_render = h.hide_render = k < .002
