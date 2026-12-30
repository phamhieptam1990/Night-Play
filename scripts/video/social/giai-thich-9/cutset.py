"""Cảnh B: amidan cắt mở (mặt cắt nhìn về -Y) với các đường hầm lõm thật, vụn thức ăn, tế bào chết, vi khuẩn, viên sỏi lớn dần."""
import paths, bpy, math, random
from mathutils import Vector, noise
import kit, mats, mouth, timeline as tl
from cuttonsil import MAIN, POCKET, dome_y, build as build_tonsil, materials
from mats import knob

X0 = tl.XB

def backwall(col, mat):
    """Thành họng sần phía sau, phủ kín khung."""
    nx, nz = 90, 130; verts = []
    for j in range(nz + 1):
        for i in range(nx + 1):
            x = -20 + 40 * i / nx; z = -26 + 52 * j / nz
            y = 6.5 + 1.8 * noise.noise(Vector((x * .23, z * .23, 0))) + .5 * noise.noise(Vector((x * .8, z * .8, 4))) - .012 * x * x
            verts.append((X0 + x, y, z))
    faces = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i)
             for j in range(nz) for i in range(nx)]
    kit.mesh("back", verts, faces, mat, col)

class Cut:
    def __init__(self, col):
        build_tonsil(col, *materials())
        backwall(col, kit.tissue("backw", "0a0820", "241440", "46245a", "34589a", rimk=.3, spec=.1, mottle=.5))
        self.path = kit.smooth_path([(X0 + a, 0, b) for a, b in MAIN], 20)
        for p in self.path: p.y = dome_y(p.x - X0, p.z)
        self.parts = []; self.make_parts(col)
        self.stone_m = mouth.stone_mat("stoneB")
        self.stone = kit.inst("stoneB", mouth.stone_mesh("sb", self.stone_m, seed=2), col, (X0 + POCKET[0], .15, POCKET[1]), .1)

    def make_parts(self, col):
        rr = random.Random(11)
        food = kit.tissue("food", "6a3810", "d8903c", "ffd484", "fff0c8", rimk=.6, mottle=6.0)
        food2 = kit.tissue("food2", "3c5418", "94b445", "dcf08c", "f4ffd0", rimk=.6, mottle=6.0)
        cell = kit.tissue("cell", "4c4480", "a8a0e0", "e4e0ff", "ffffff", rimk=.8)
        nuc = kit.tissue("nuc", "241458", "4c38a0", "8c74e0", "c0b0ff")
        rod = kit.tissue("rod", "08485a", "1cb4b0", "84fadc", "d8fff4", rimk=.8)
        cocc = kit.tissue("cocc", "186030", "58c858", "c0ff9c", "eaffd8", rimk=.8)
        fm = [kit.blob_mesh(f"crumb{i}", 1.0, food if i % 3 else food2, sub=3, bump=.55, freq=1.7, seed=i) for i in range(6)]
        cm = kit.blob_mesh("dead", 1.0, cell, sub=4, bump=.22, freq=1.5, scale=(1.0, .34, .82))
        nm = kit.blob_mesh("nucm", 1.0, nuc, sub=3, bump=.12, scale=(.36, .2, .32))
        co = kit.blob_mesh("coc", 1.0, cocc, sub=3)
        rmesh = kit.capsule("rodm", .40, 1.0, rod)

        def add(kind, i, born, speed):
            root = kit.put(bpy.data.objects.new(f"p{kind}{i}", None), col); objs = []
            def child(me, loc=(0, 0, 0), s=1.0):
                o = kit.inst(f"c{kind}{i}", me, col, loc, s); o.parent = root; objs.append(o)
            if kind == "food": child(fm[i % 6]); size = rr.uniform(.24, .40)
            elif kind == "cell": child(cm); child(nm, (.1, -.3, 0)); size = rr.uniform(.36, .50)
            elif kind == "rod":
                child(rmesh); size = rr.uniform(.20, .27)
            else:
                for k in range(rr.choice((2, 3, 4))): child(co, (k * 1.55 - 2.0, 0, .45 * math.sin(k * 2.1)), .9)
                size = rr.uniform(.11, .15)
            # chỗ nằm cuối trong túi
            a = rr.random() * 6.283; k = math.sqrt(rr.random())
            rest = Vector((X0 + POCKET[0] + .75 * k * math.cos(a), rr.uniform(-.15, .2),
                           POCKET[1] + .68 * k * math.sin(a) - .1))
            rest.y += dome_y(rest.x - X0, rest.z)
            thick = size * dict(food=1.15, cell=.45, rod=.42, coc=.9)[kind]        # bề dày phía trước-sau
            self.parts.append(dict(thick=thick, root=root, objs=objs, size=size, born=born, speed=speed, rest=rest, phase=rr.random() * 6,
                                   off=Vector((rr.uniform(-.28, .28), rr.uniform(-.35, .2), rr.uniform(-.28, .28))),
                                   spin=Vector((rr.uniform(-2, 2), rr.uniform(-1, 1), rr.uniform(-2.5, 2.5)))))
        C = tl.C
        plan = (("food", 16, C[7] - .45), ("cell", 11, C[8] - .2), ("rod", 16, C[9] - .25), ("coc", 16, C[9] - .1))
        for kind, n, t0 in plan:
            for i in range(n): add(kind, i, t0 + i * (.085 if i < 9 else .16), rr.uniform(.55, .80))
        for kind, n in (("rod", 8), ("coc", 8), ("food", 4), ("cell", 3)):      # có sẵn lác đác trong hầm
            for i in range(n): add(kind, 100 + i, -rr.uniform(0, 1.6) + C[5], rr.uniform(.10, .18))

    def along(self, u):
        x = max(0.0, min(.9999, u)) * (len(self.path) - 1); i = int(x)
        return self.path[i].lerp(self.path[i + 1], x - i)

    def apply(self, s):
        t = s["t"]; C = tl.C
        press = tl.ramp(t, C[12] - .1, C[15])                 # cứng dần: vụn dồn lại rồi nhập vào sỏi
        for p in self.parts:
            d = (t - p["born"]) * p["speed"]
            show = d > 0 and press < .999
            for o in p["objs"]: o.hide_render = not show
            if not show: continue
            u = d / 1.15; q = tl.ss((u - .72) / .28)
            off = p["off"] * .45
            pos = self.along(min(u, 1.0)) + off
            pos.y -= off.y + .08 + p["thick"]        # nổi trước mặt cắt, không cắm vào vách
            pos = pos.lerp(p["rest"], q)
            pos += Vector((math.sin(t * 2.3 + p["phase"]), 0, math.cos(t * 1.9 + p["phase"]))) * .05
            c = Vector((X0 + POCKET[0], .2, POCKET[1])); pos = pos.lerp(c, press * .7)
            p["root"].location = pos; k = (1 - q * .9) * min(1, d * 1.4) + press * .3
            p["root"].rotation_euler = p["spin"] * min(d, 1.3) + Vector((0, 0, .1 * math.sin(t + p["phase"])))
            p["root"].scale = (p["size"] * (1 - .75 * tl.ramp(press, .35, 1.0)),) * 3
        g = tl.track(t, [(C[10] + .2, .0), (C[12], .38), (C[13] + .2, .62), (C[14] + .3, .88), (C[15], 1.0)])
        self.stone.hide_render = g <= .02
        self.stone.scale = (1.42 * g * (1 + .02 * s["breath"]),) * 3
        self.stone.rotation_euler = (0, .25 * press, .5 * press)
