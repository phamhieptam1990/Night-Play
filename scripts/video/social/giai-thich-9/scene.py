"""Cảnh Video 9: dựng cả năm bộ cảnh một lần, mỗi khung bật đúng bộ, đặt máy và chuyển động theo state."""
import paths, bpy, math, random
from mathutils import Vector, Quaternion, Matrix
import kit, mats, mouth, head, cutset, sets, germs, inside, portal, timeline as tl
from mats import knob

class Mouth:
    def __init__(self, col):
        parts = mouth.build(col); self.m = parts["mats"]
        self.h = head.Head(col)
        self.tons = {-1: parts["tonsil-1"], 1: parts["tonsil1"]}
        for side, o in self.tons.items():
            o.data.transform(Matrix.Identity(4))
        self.home = {s: o.location.copy() for s, o in self.tons.items()}
        self.col_objs = {o.name: o for o in col.objects}
        sm = mouth.stone_mat("stoneA")
        self.a = kit.inst("stoneA", mouth.stone_mesh("sa", sm, seed=2), col, tl.STONE_A, .6)
        self.c = kit.inst("stoneC", mouth.stone_mesh("scc", sm, seed=7), col, tl.STONE_C, .4)
        dm = kit.tissue("wet", "203866", "6aa0d8", "d8f4ff", "ffffff", rimk=.9, spec=1.0, alpha=True)
        me = kit.blob_mesh("dropw", 1.0, dm, sub=3); rr = random.Random(31)
        self.drops = [(kit.inst("wd", me, col, tl.STONE_C, .1),
                       Vector((rr.uniform(-7, 3.5), rr.uniform(-20, -8), rr.uniform(-5, 6))), rr.uniform(.07, .24), rr.random() * .12)
                      for _ in range(46)]
        self.tongue = bpy.data.objects["tongue"]
        self.portal = portal.wrap({m for o in col.objects if o is not self.h.o for m in o.data.materials})

    def apply(self, s):
        t, name, C = s["t"], s["name"], tl.C
        wide = name in ("breath", "fly")
        self.h.mat.node_tree.nodes["gain"].outputs[0].default_value = 1.0 if wide else .9
        br = s["breath"]
        for m in self.portal: knob(m, "clip", 1.0 if name == "breath" else 0.0)
        # sỏi ở hốc trái: phập phồng (ẩn ở cảnh "trông đặc")
        self.a.hide_render = name in ("solid", "ready", "fly")
        amp = .13 if name in ("breathe", "hook", "still") else .06
        k = .72 * (1 + amp * br)
        self.a.scale = (k * (1 - .03 * br), k * (1 + .02 * br), k * (1 + .04 * br))
        self.a.location = Vector(tl.STONE_A) + Vector((.04 * br, -.11 * br, .03 * br))
        # hốc phải: viên sỏi bị ho ra
        cough = 0.0
        if name == "ready": cough = math.exp(-((t - tl.COUGH - .10) / .16) ** 2) + math.exp(-((t - tl.POP) / .12) ** 2)
        swell = tl.ramp(t, C[32], tl.POP) if name in ("ready", "fly") else 0.0
        flying = t >= tl.POP and name in ("ready", "fly")
        self.c.hide_render = name not in ("ready", "fly")
        if flying:
            self.c.location = tl.fly_pos(t); e = t - tl.POP
            self.c.rotation_euler = (e * 9, e * 6, e * 4)
            g = .72 + .68 * tl.ramp(e, .05, .45)
            self.c.scale = (g * (1 + .35 * math.exp(-e * 9)), g, g * (1 - .2 * math.exp(-e * 9)))
        else:
            wob = math.sin(t * 38) * .06 * swell
            self.c.location = Vector(tl.STONE_C) + Vector((wob, -.45 * swell, wob))
            self.c.rotation_euler = (0, wob * 3, 0); self.c.scale = (.40 + .30 * swell,) * 3
        for o, v, size, lag in self.drops:
            e = t - tl.POP - lag
            o.hide_render = not (flying and 0 < e < .85)
            if o.hide_render: continue
            o.location = Vector(tl.STONE_C) + v * e + Vector((0, 0, -9 * e * e))
            o.scale = (size * (1 - tl.ramp(e, .5, .85)),) * 3
        for side, o in self.tons.items():
            sq = cough * .9 + (.1 * swell if side > 0 else 0)
            o.scale = (1 + .14 * sq, 1, 1 - .08 * sq)
            breathe = .014 * br if (side < 0 and name in ("hook", "breathe", "still")) else 0
            o.scale = (o.scale.x + breathe, 1 + breathe, o.scale.z + breathe)
        self.tongue.location = (0, 0, -.55 * min(1, cough) + .05 * br)

class Scene:
    def __init__(self):
        self.cols = {k: kit.group(k) for k in "ABCDE"}
        self.a = Mouth(self.cols["A"])
        self.b = cutset.Cut(self.cols["B"])
        self.cc = sets.People(self.cols["C"])
        bac = germs.meshes()
        self.d = sets.Stone(self.cols["D"], bac); self.e = inside.Inside(self.cols["E"], bac)
        cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .2; cam.clip_end = 900
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def apply(self, s):
        for k, col in self.cols.items(): col.hide_render = k != s["set"]
        c = s["cam"]; f, r, u = tl.basis(c)
        rot = Matrix(((r[0], u[0], -f[0]), (r[1], u[1], -f[1]), (r[2], u[2], -f[2])))
        self.cam.location = c["pos"]; self.cam.rotation_quaternion = rot.to_quaternion(); self.cam.data.lens = c["lens"]
        {"A": self.a, "B": self.b, "C": self.cc, "D": self.d, "E": self.e}[s["set"]].apply(s)
