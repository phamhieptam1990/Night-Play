"""Cảnh 1-3: cú đâm mở đầu, mũi kim tẩm độc, cây kim nằm chờ trong tế bào."""
import paths, bpy, math
from mathutils import Vector
import timeline as tl
from cells import Cell, Needle, Motes, empty
from timeline import C, ss, ramp

class Stage:
    """Cảnh: mọi vật treo vào một gốc đặt theo timeline.OFF."""
    name = ""
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        self.build()
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]
        root = empty(self.name + "-root"); root.location = (tl.OFF[self.name], 0, 0)
        for o in self.objects:
            if o.parent is None: o.parent = root
        self.objects.append(root)

def wave(t, k, ph=0.0): return math.sin(t / tl.DUR * 2 * math.pi * k + ph) - math.sin(ph)

class Hook(Stage):
    name = "hook"
    def build(self):
        self.a = Cell("hA", "orange", 2.55, .56, 3, a0=.38); self.b = Cell("hB", "blue", 2.55, .56, 8, a0=.38)
        self.n = Needle("hN", thick=1.55)
        self.tox = Motes("hT", "ffb030", 70, 11, 1.25)
        self.bits = Motes("hP", "8ab8e8", 90, 5, .5)

    def set(self, s):
        t = s["t"]; ext = tl.jabs(t); k = tl.jab_flash(t)
        n = Vector(tl.NORM); d = Vector((.03 * wave(t, 7), 0, .035 * wave(t, 9)))
        push = n * (.07 * k)
        self.a.place(Vector(tl.HOOK_A) + d, 25 + 1.5 * wave(t, 5), roll=8 * wave(t, 3))
        self.b.place(Vector(tl.HOOK_B) - d + push, 25 - 2 * wave(t, 6), roll=-8 * wave(t, 4))
        self.a.glow(1.0); self.b.glow(1.0 + .25 * k)
        self.n.set(Vector(tl.HOOK_BASE) + d, n, .9, ext, 1.3, spin=4 * ext)
        hit = Vector(tl.HOOK_HIT)
        def tox(i, v, a, b):
            u = (a + t * (.35 + .25 * b)) % 1.0 if t < tl.DUR - .5 else a
            p = hit + n * (.15 + u * .75) + Vector((v.x, v.y * .6, v.z)) * (.08 + .42 * u)
            return p, .045 * (1 - u * .7) * (.4 + b)
        self.tox.set(tox)
        self.bits.set(lambda i, v, a, b: (Vector((v.x * 2.4, 1.2 + 2.6 * a, v.z * 3.2 + .08 * wave(t, 8, a * 6))), .008 + .022 * b))

class Poison(Stage):
    name = "poison"
    def build(self):
        self.a = Cell("pA", "orange", 2.6, .75, 4, a0=.40); self.b = Cell("pB", "blue", 2.9, .78, 9, a0=.34)
        self.n = Needle("pN", thick=1.35)
        self.tox = Motes("pT", "ffb030", 80, 2, 1.3)

    def set(self, s):
        t = s["t"]; u = ramp(t, tl.ST["poison"], tl.END["poison"])
        self.a.place((-1.36, .1, -1.36), -45); self.b.place((.80, .1, .80), -45, roll=10 * u)
        self.a.glow(.9); self.b.glow(1.0)
        d = Vector((1, 0, 1)).normalized()
        self.n.set((-1.15, 0, -1.15), d, .8, .72 + .28 * ss(u * 1.6), 1.45, spin=3 * u)
        def tox(i, v, a, b):
            x = (a + t * (.3 + .2 * b)) % 1.0
            if x > .15 + u: return None
            p = Vector((.55, -.05, .55)) + d * (x * .95) + Vector((v.x, v.y * .5, -v.x if i % 2 else v.z)) * (.03 + .60 * x)
            return p, .030 * (1 - .6 * x) * (.3 + b)
        self.tox.set(tox)

class Waits(Stage):
    name = "waits"
    AXIS = Vector((math.cos(math.radians(78)), 0, math.sin(math.radians(78))))
    def build(self):
        self.a = Cell("wA", "orange", 2.9, .80, 6, a0=.22)
        self.n = Needle("wN", thick=1.6)
        self.sp = Motes("wS", "8affe8", 40, 4, 1.1)

    def set(self, s):
        t = s["t"]; a = self.AXIS
        self.a.place((0, 0, 0), 78); self.a.glow(.82)
        build = .12 + .88 * ramp(t, tl.ST["waits"] + .1, C[6] - .1)
        load = ramp(t, C[6] - .05, C[6] + .75)                   # nén lại như lò xo
        ln = 1.65 - .30 * load + .035 * math.sin((t - C[6]) * 18) * load * (1 - ramp(t, C[6] + .9, C[6] + 1.5))
        base = a * -.90 + Vector((0, -.22, 0))
        self.n.set(base, a, ln, .0, 1.0, build, spin=-1.5 * load, gain=1.0 + .15 * load)
        def sp(i, v, x, y):
            if x > build: return None
            p = base + a * (ln * x) + Vector((v.x, v.y, v.z)) * (.30 + .12 * y)
            return p, .014 * (.5 + y) * (.6 + .4 * math.sin(t * 5 + i))
        self.sp.set(sp)
