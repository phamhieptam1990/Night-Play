"""Cảnh bạch cầu đã tắt sáng: một hạt trắng hoá ra là bạch cầu, lùi máy thấy rất nhiều; phía sau là vách mô mờ."""
import paths, bpy, math, random
from mathutils import Vector
import common, shaders, contents
from mats import knob
from shape import ss
from timeline import CELLS

class Field:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        rng = random.Random(33)
        # bạch cầu chính
        self.skin = common.jelly("hs", "6a94cc", "b8dcfa", "ffffff", .16, .9, .14)
        self.nuc = common.lit("hn", "24287c", "5c66c8", "b8ccf8", "ffffff", 1.0, .55)
        self.hero, self.lobes = contents.neutrophil("hero", .36, self.skin, self.nuc, rng)
        self.hero.location = (CELLS, 0, 0)
        self.shell_mat = common.jelly("grain", "706e62", "b4ae94", "e6e2d2", .8, 1.0, .35)
        self.shell = common.inst("grain", common.ico("grain", 4, .41, self.shell_mat, .05, 2.4), (CELLS, 0, 0))
        # nhiều bạch cầu khác đã tắt
        self.dskin = common.jelly("ds", "3a4474", "7884ac", "c8cce0", .2, .82, .18)
        self.dnuc = common.lit("dn", "1c2044", "3c4470", "7c84ac", "a8b0cc", 1.0, .45)
        cream = common.lit("pusf", "6a6248", "c0b894", "eee8d0", "ffffff", 1.0, .5)
        oil = common.jelly("oilf", "5a3404", "a06c10", "e0b860", .4, .85, .1)
        rod = common.lit("bactf", "0a3c20", "208848", "80d080", "c0f0c0", .75, .5)
        self.others = []; taken = [(Vector((0, 0, 0)), .5)]
        tries = 0
        while len(self.others) < 46 and tries < 4000:
            tries += 1
            p = Vector((rng.uniform(-1.9, 1.9), rng.uniform(-.7, 2.1), rng.uniform(-2.9, 2.6))); r = rng.uniform(.22, .34)
            if any((p - q).length < r + rq for q, rq in taken) or (p.y < .1 and math.hypot(p.x, p.z) < 1.0): continue
            taken.append((p, r))
            root, lobes = contents.neutrophil(f"dead{len(self.others)}", r, self.dskin, self.dnuc, rng)
            self.others.append((root, p, rng.uniform(0, 6.3)))
        self.bits = []
        meshes = [common.ico("fp", 2, .045, cream), common.ico("fo", 3, .09, oil)]
        bar = common.ico("fr", 3, .036, rod)
        for v in bar.vertices: v.co.z += .08 if v.co.z > 0 else -.08
        for i in range(110):
            p = Vector((rng.uniform(-1.8, 1.8), rng.uniform(-.5, 2.2), rng.uniform(-2.8, 2.6)))
            if p.length < .65: continue
            me = bar if i % 7 == 0 else meshes[1 if i % 9 == 0 else 0]
            o = common.inst(f"bit{i}", me); o.rotation_euler = (rng.uniform(-1.4, 1.4), rng.uniform(-1.4, 1.4), 0)
            self.bits.append((o, p, rng.uniform(0, 6.3)))
        # vách mô cong phía sau (lòng nang), không để nền hở
        from pore import blob
        wall = shaders.cell("fwall", "101c4c", "243a78", "5c84cc", .55)
        meshes = [blob(f"fw{k}", rng.uniform(.28, .36), .16, rng.uniform(.19, .25), wall, 2.6) for k in range(5)]
        z, row = -4.2, 0
        while z < 4.2:
            a = -1.45 + (row % 2) * .09
            while a < 1.45:
                o = common.inst(f"fwc{row}_{int(a * 100)}", meshes[rng.randrange(5)])
                o.location = (CELLS + 3.1 * math.sin(a), -.4 + 3.0 * math.cos(a) + rng.uniform(-.12, .12), z + rng.uniform(-.06, .06))
                o.rotation_euler = (0, rng.uniform(-.25, .25), -a)
                o.color = (.0, rng.uniform(.75, 1.05), .9, 1)
                a += .19
            z += .37; row += 1
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t, on, life = s["t"], s["skin_on"], s["life"]
        drift = Vector((.05 * math.sin(t * .9), 0, .035 * math.sin(t * 1.3)))
        self.hero.location = Vector((CELLS, 0, 0)) + drift; self.shell.location = self.hero.location
        self.shell.hide_render = on > .99
        knob(self.shell_mat, "alpha", 1 - on); knob(self.shell_mat, "gain", 1.0)
        self.shell.scale = (.75 + .31 * on,) * 3; self.shell.rotation_euler = (0, t * .25, t * .15)
        knob(self.skin, "gain", .42 + .62 * life); knob(self.nuc, "gain", .45 + .65 * life)
        self.hero.scale = ((1 - .06 * (1 - life)) * (.75 + .25 * on),) * 3
        for root, p, ph in self.others:
            root.location = Vector((CELLS, 0, 0)) + p + Vector((.05 * math.sin(t * .8 + ph), 0, .06 * math.sin(t * .7 + ph * 2)))
            root.rotation_euler = (0, .15 * math.sin(t * .5 + ph), 0)
        for o, p, ph in self.bits:
            o.location = Vector((CELLS, 0, 0)) + p + Vector((.04 * math.sin(t + ph), 0, .07 * math.sin(t * .8 + ph)))
