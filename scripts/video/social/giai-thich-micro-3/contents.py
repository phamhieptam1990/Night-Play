"""Thứ nằm trong nang: sợi lông, giọt dầu, vảy da chết, vi khuẩn hình que, bạch cầu, hạt mủ."""
import paths, bpy, math, random
from mathutils import Vector
import common, shaders, shape
from mats import knob
from shape import ss, gauss
from timeline import PORE

def neutrophil(tag, r, skin_mat, nuc_mat, rng):
    """Bạch cầu: khối tròn sần nhẹ, nhân nhiều thuỳ chụm lại (không đầu-đuôi)."""
    root = common.inst(tag, common.ico(tag, 4, r, skin_mat, .075, 2.3))
    lobe = common.ico(tag + "l", 3, r * .33, nuc_mat, .08, 1.4)
    a0 = rng.uniform(0, 6.3); lobes = []
    for k, (ang, d, s) in enumerate(((0, .34, 1.0), (2.2, .32, .9), (4.2, .30, .96), (1.1, .12, .7))):
        o = common.inst(f"{tag}n{k}", lobe, (math.cos(a0 + ang) * d * r, -.05 * r, math.sin(a0 + ang) * d * r), s)
        o.parent = root; lobes.append(o)
    return root, lobes

class Contents:
    def __init__(self):
        rng = random.Random(21)
        hair = common.lit("hair", "2a2458", "6a68b0", "c8c8ff", "e8f0ff", 1.0, .7)
        self.hair = common.curve("hair", 40, .034, hair)
        # giọt dầu
        self.oil_mat = common.jelly("oil", "8a4a04", "e89c14", "ffdc78", .55, .97, .1)
        ball = common.ico("oil", 3, 1.0, self.oil_mat, .06, 1.2)
        self.oil = []
        for i in range(31):
            z = -.22 - 1.45 * (i / 30) + rng.uniform(-.08, .08); w = shape.radius(z)
            r = rng.uniform(.10, .165) * (1.15 if -1.5 < z < -.7 else .85)
            a = rng.uniform(0, 6.283); q = max(0.0, w - r * .9) * math.sqrt(rng.random())
            p = Vector((math.cos(a) * q, math.sin(a) * q * .75, z))
            self.oil.append((common.inst(f"oil{i}", ball, scale=r), p, r, rng.uniform(0, 6.3)))
        # vảy da chết
        self.flake_mat = common.jelly("flake", "8088b8", "d8d8f4", "ffffff", .55, .95, .1)
        self.flakes = []
        for i in range(11):
            from pore import blob
            me = blob(f"flk{i}", rng.uniform(.09, .14), rng.uniform(.07, .10), .016, self.flake_mat, 3.0, 3)
            z = -.18 - .9 * (i / 10) + rng.uniform(-.06, .06); w = shape.radius(z) * .72
            p = Vector((rng.uniform(-w, w), rng.uniform(-w, w * .3) * .8, z))
            o = common.inst(f"flake{i}", me); rot = [rng.uniform(-.9, .9), rng.uniform(-.7, .7), rng.uniform(-1.5, 1.5)]
            self.flakes.append((o, p, rot, rng.uniform(0, 6.3)))
        # vi khuẩn: que ngắn bo hai đầu
        self.bact_mat = common.lit("bact", "0c5a28", "34d060", "c8ff9a", "eaffd0", 1.0, .65)
        rod = self.rod(.048, .10)
        self.bact = []
        for i in range(31):
            z = -1.05 - 1.0 * rng.random() ** .8; w = max(0.0, shape.radius(z) - .09)
            a = rng.uniform(0, 6.283); q = w * math.sqrt(rng.random())
            p = Vector((math.cos(a) * q, math.sin(a) * q * .7 - .12, z))
            o = common.inst(f"bac{i}", rod)
            self.bact.append((o, p, [rng.uniform(-1.4, 1.4), rng.uniform(-1.4, 1.4), rng.uniform(0, 3.1)], rng.uniform(0, 6.3), i))
        # bạch cầu
        self.wbc_skin = common.jelly("wbcs", "5a86c8", "a8d4f8", "ffffff", .24, .9, .14)
        self.wbc_nuc = common.lit("wbcn", "2a2a90", "6a70e0", "c0d8ff", "ffffff", 1.0, .6)
        self.wbc = []
        ends = ((-.86, -.12, -1.05), (.88, -.10, -1.30), (-.80, -.14, -1.80), (.74, -.16, -1.95), (-.30, -.24, -2.02),
                (.40, -.36, -.98), (-.42, -.34, -1.45))
        for i, e in enumerate(ends):
            root, lobes = neutrophil(f"wbc{i}", rng.uniform(.145, .17), self.wbc_skin, self.wbc_nuc, rng)
            side = 1 if e[0] > 0 else -1
            start = Vector((side * rng.uniform(1.6, 2.1), -.15, e[2] + rng.uniform(-.9, .5)))
            self.wbc.append((root, lobes, start, Vector(e), i / len(ends), rng.uniform(0, 6.3)))
        # hạt mủ li ti
        cream = common.lit("pus", "8a7a50", "e8dcae", "fffbe8", "ffffff", 1.0, .5)
        grain = common.ico("pus", 2, 1.0, cream); self.pus_mat = cream
        self.pus = []
        for i in range(36):
            z = -.45 - 1.6 * rng.random(); w = max(0.0, shape.radius(z) - .06)
            a = rng.uniform(0, 6.283); q = w * math.sqrt(rng.random())
            p = Vector((math.cos(a) * q, math.sin(a) * q * .7 - .15, z))
            self.pus.append((common.inst(f"pus{i}", grain), p, rng.uniform(.028, .05), rng.random(), rng.uniform(0, 6.3)))

    def rod(self, r, half):
        import bmesh
        me = common.ico("rod", 3, r, self.bact_mat)
        for v in me.vertices:
            v.co.z += half if v.co.z > 0 else -half
        return me

    def move(self, p, s, ph):
        """Vị trí một hạt khi bị ép: phía trên trồi ra miệng, phía dưới lún sâu theo đáy."""
        sq, deep, go = s["sq_in"], s["deep"], s["go_out"]
        x, y, z = shape.warp(p.x, p.y, p.z, sq, deep)
        up = ss((p.z + .95) / .35)
        if up > 0:
            lead = ss(go * 1.5 - .5 * ss((-p.z - .2) / .7))
            z += up * lead * (.55 + .55 * ss((p.z + .9) / .7))
            out = ss((z + .1) / .4)
            x = x * (1 - .55 * up * sq * (1 - out)) + (1 if math.sin(ph * 3) > 0 else -1) * out * lead * (.05 + .22 * abs(math.sin(ph * 5)))
            z = min(z, .62 + .3 * math.sin(ph * 7))
        else:
            x += .08 * deep * math.sin(ph * 2)
            z -= .20 * deep * ss((-p.z - 1.0) / .8) * (.5 + .5 * math.sin(ph * 5))
        if z > -.5: z += shape.lift(x, y, s["pore_bump"], sq) * ss((z + .5) / .4) * .5
        return Vector((PORE + x, y, z))

    def set(self, s):
        t = s["t"]; dim = 1 - .45 * s["calm"]
        pts = []
        for i in range(40):
            u = i / 39; z = -2.12 + 3.2 * u
            x, y = .10 - .14 * math.sin(u * 2.6) + .28 * ss((u - .66) / .34), .12
            x, y, z2 = shape.warp(x, y, z, s["sq_in"] * (1 - ss((z - .1) / .4)), s["deep"])
            pts.append((PORE + x, y, z2))
        common.set_curve(self.hair, pts, [1.25 - .95 * ss((i / 39 - .35) / .65) for i in range(40)])
        knob(self.oil_mat, "gain", dim * (.40 + .68 * s["oil_hot"]))
        for o, p, r, ph in self.oil:
            o.location = self.move(p, s, ph) + Vector((0, 0, .012 * math.sin(t * 2 + ph)))
            o.scale = (r, r, r * (1 + .08 * math.sin(t * 1.7 + ph)))
        knob(self.flake_mat, "gain", dim * (.35 + .7 * max(s["flake_hot"] * (1 - s["sq_in"]), s["pus_hot"] * s["sq_in"])))
        for o, p, rot, ph in self.flakes:
            q = p.copy()
            # một số vảy ở giữa bị đẩy xuống đáy cùng vi khuẩn
            if math.sin(ph * 7) > .3 and p.z < -.6: q.z -= .7 * s["deep"]
            o.location = self.move(q, s, ph) + Vector((0, -.06, .015 * math.sin(t * 1.6 + ph)))
            o.rotation_euler = (rot[0] + .1 * math.sin(t + ph), rot[1], rot[2])
        knob(self.bact_mat, "gain", dim * (.22 + .82 * s["bact"]))
        for o, p, rot, ph, i in self.bact:
            grow = 1.0 if i < 9 else ss(s["mult"] * 1.6 - .6 * (i - 9) / 22)
            o.hide_render = grow < .02
            o.location = self.move(p, s, ph) + Vector((.018 * math.sin(t * 3 + ph), 0, .018 * math.cos(t * 2.6 + ph)))
            o.scale = (grow,) * 3
            o.rotation_euler = (rot[0], rot[1] + .2 * math.sin(t * 1.4 + ph), rot[2])
        knob(self.wbc_skin, "gain", dim * (.35 + .75 * s["wbc"])); knob(self.wbc_nuc, "gain", dim * (.35 + .65 * s["wbc"]))
        for root, lobes, start, end, delay, ph in self.wbc:
            u = ss((s["come"] - delay * .55) / .45)
            hidden = s["come"] - delay * .55 <= 0
            for o in [root] + lobes: o.hide_render = hidden
            p = start.lerp(end, u)
            p.z += .22 * math.sin(u * 9 + ph) * (1 - u); p.x += .08 * math.sin(u * 13 + ph) * (1 - u)
            x, y, z = shape.warp(p.x, p.y, p.z, s["sq_in"] * .7, s["deep"] * .8)
            root.location = (PORE + x, y - .12, z + .02 * math.sin(t * 2.2 + ph))
            stretch = .28 * math.sin(u * 16 + ph) * (1 - u)          # lách qua mô: co giãn
            root.scale = (1 + stretch, 1, 1 - stretch * .8)
        knob(self.pus_mat, "gain", dim * (.45 + .6 * s["pus_hot"]))
        for o, p, r, order, ph in self.pus:
            k = ss((t - s_start(order)) / .4)
            o.hide_render = k < .02
            o.location = self.move(p, s, ph); o.scale = (r * k,) * 3

def s_start(order):
    from timeline import C
    return C[11] + .2 + order * 2.0
