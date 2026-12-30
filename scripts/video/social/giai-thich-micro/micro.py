"""Cảnh vùng da siêu nhỏ: đất, lông, chùm vi khuẩn, mầm bệnh, giọt mồ hôi, làn hơi."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, matsm, land, bugs, fx
from mats import knob

def settle(x, y, r, lift=.55):
    """Chỗ đặt chùm: đủ cao để không lún vào gò bên cạnh."""
    zs = [land.height(x + dx, y + dy) for dx in (-r * 2, 0, r * 2) for dy in (-r * 2, 0, r * 2)]
    return (x, y, land.height(x, y) * .5 + max(zs) * .5 + r * lift)

def fold(x, y, reach=2.2):
    """Điểm trong nếp gấp gần (x, y)."""
    pts = [(x + i * .3, y + j * .3) for i in range(-int(reach / .3), int(reach / .3)) for j in range(-int(reach / .3), int(reach / .3))]
    return max(pts, key=lambda p: land.groove_at(*p) - .06 * math.hypot(p[0] - x, p[1] - y))

class Micro:
    def __init__(self):
        land.surface(); land.hairs(); self.speck_mats = land.specks()
        green = bugs.Kit("ban"); hero = bugs.Kit("ban", "h")
        self.hero_mats = (hero.mem, hero.core)
        # chùm trong các nếp gấp
        for i, (x, y, n) in enumerate(((-4.6, 3.0, 14), (-1.0, 6.2, 9), (2.2, 1.2, 8), (-6.5, -3.0, 11), (8.5, 2.0, 10),
                                       (-9.0, 8.0, 12), (1.0, 13.5, 13), (11.0, 11.0, 10), (-3.0, 16.0, 9), (9.0, -6.0, 8),
                                       (-12.5, -6.0, 9), (4.5, 19.0, 10), (-6.0, 11.5, 7), (13.0, 5.0, 8))):
            px, py = fold(x, y); r = .34 + .08 * (i % 3) / 2
            bugs.cluster(green, f"cl{i}", settle(px, py, r, .3), n, r, 100 + i, flat=.45)
        # chùm chính (đánh nhau với mầm bệnh)
        self.hc = Vector(settle(-1.5, -1.0, .55, .9))
        self.hero_root, _ = bugs.cluster(hero, "hero", self.hc, 17, .52, 7, flat=.55)
        self.div = bugs.Dividing(hero, None, self.hc + Vector((.7, -2.2, .1)), .5, random.Random(2), axis=(1, -.2, .15))
        # trong lỗ chân lông
        px, py, pr, depth = land.PORES[0]; r = random.Random(12)
        for i, (ang, z) in enumerate(((1.2, -1.2), (1.9, -2.6), (.5, -3.0), (2.5, -1.6), (1.5, -4.2), (.2, -1.8))):
            q = pr * min(1.0, (-math.log(max(.02, 1 + (z - .5) / depth))) ** .25) * .82
            bugs.cluster(green, f"in{i}", (px + math.cos(ang) * q, py + math.sin(ang) * q, z), r.randint(4, 7), .23, 300 + i)
        rimm = mats.glow("porerim", "5a35d0", .28, soft=1.2)
        pts = []
        for k in range(61):
            a = k / 60 * 6.2832; x, y = px + math.cos(a) * pr * 1.12, py + math.sin(a) * pr * 1.12
            pts.append((x, y, land.height(x, y) + .05))
        geo.tube("porerim", pts, .14, rimm, segs=8, n=180)
        # mầm bệnh
        germ = bugs.Kit("benh"); self.germ_mats = (germ.mem, germ.core, germ.halo)
        self.germs = []
        for i, (dx, dy, dz, n) in enumerate(((3.5, -.6, .1, 8), (4.9, 1.8, .2, 6), (4.6, -2.6, .15, 5))):
            root, cells = bugs.cluster(germ, f"germ{i}", self.hc + Vector((dx, dy, dz)), n, .48, 50 + i, flat=.5)
            self.germs.append((root, Vector(root.location), cells, [Vector(c.location) for c in cells]))
        # nhóm ăn mồ hôi (dưới giọt)
        sweat = bugs.Kit("mohoi"); self.sweat_mats = (sweat.mem, sweat.core, sweat.halo)
        self.sc = Vector(settle(3.5, 3.0, .4, 1.2))
        _, self.tets = bugs.tetrads(sweat, "sw", self.sc, 9, .35, 21, 2.4)
        bugs.tetrads(sweat, "sw2", settle(9.6, 8.2, .3, .8), 4, .28, 22, 1.2)
        self.waves = fx.Waves(self.hc + Vector((0, 0, .3)))
        self.wisp1 = fx.Wisp("w1", [(-13, 3, 7), (-6, 0, 9.5), (-1, 3, 8), (3.5, 0, 10), (8, 3, 8.5), (14, 1, 11)], 1.05, 4)
        s = self.sc
        self.wisp2 = fx.Wisp("w2", [tuple(s + Vector(v)) for v in ((0, 0, .3), (-.9, -.5, 1.9), (.5, .2, 3.6), (-1.1, -.3, 5.6),
                                    (.2, -.2, 8.0), (-.8, 0, 11.0))], .62, 9)
        self.drop = fx.Drop("sweat", 2.55)
        food = mats.glow("food", "ffe9a0", 1.25); r = random.Random(40); self.food = []
        for i in range(90):
            o = geo.sphere(f"food{i}", (0, 0, 0), r.uniform(.04, .075), food, 2)
            a = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * r.uniform(.2, .9)
            self.food.append((o, a, i % len(self.tets), r.random()))
        cam = bpy.data.cameras.new("cam"); cam.lens = 40; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam
        cam.shift_y = -(0.5 - .38)

    def apply(self, s):
        t = s["t"]; pos, tar = Vector(s["pos"]), Vector(s["target"])
        self.cam.location = pos; self.cam.rotation_euler = (tar - pos).to_track_quat("-Z", "Y").to_euler()
        for m, base in zip(self.speck_mats, (1.5, 1.0, .9)): knob(m, "gain", base * s["specks"])
        self.wisp1.set(t, *s["wisp1"])
        # chùm chính
        for m, base in zip(self.hero_mats, (1.0, 1.05)): knob(m, "gain", base * s["hero"])
        k = 1 + .025 * math.sin(t * 3.1); self.hero_root.scale = (k, k, k)
        self.div.set(s["divide"])
        # mầm bệnh
        die = s["germ_die"]
        for m, base in zip(self.germ_mats, (1.0, 1.05, .10)): knob(m, "gain", base * (1 - die) ** 1.2)
        for i, (root, home, cells, locs) in enumerate(self.germs):
            off = (1 - s["germ_in"]) * (7.5 + i)
            root.location = home + Vector((off, 0, 0)) + Vector((math.sin(t * 7 + i), math.cos(t * 8 + i), 0)) * .05
            root.hide_render = not s["germ_vis"] or die > .98
            for j, (c, p) in enumerate(zip(cells, locs)):
                c.location = p * (1 + 1.1 * die) + Vector((math.sin(j * 7), math.cos(j * 5), .6 + .4 * math.sin(j * 3))) * die * 1.2
                base = c.get("s0") or c.scale[0]; c["s0"] = base
                size = base * max(.02, 1 - .8 * die)
                c.scale = (size, size, size)
                for part in c.children: part.hide_render = root.hide_render
        self.waves.set(*s["wave"])
        # mồ hôi
        loc, scale, squash = s["drop"]
        self.drop.set(t, loc, scale * s["drop_on"], squash)
        eat = s["eat"]
        for m, base in zip(self.sweat_mats, (.95, 1.0, .08)): knob(m, "gain", base * s["sweat_dim"] * (1 + .3 * eat))
        for i, g in enumerate(self.tets):
            k = 1 + .09 * eat * math.sin(t * 6 + i * 1.7); g.scale = (k, k, k)
        phase, amp = s["feed"]
        dl = Vector(loc)
        for o, a, ti, ph in self.food:
            o.hide_render = not s["drop_on"] or (amp < .02 and t < 20)
            inside = dl + a * self.drop.r * scale * .9
            u = (phase * .75 - ph * .8)
            if amp > .02 and u > 0:
                u %= 1.0; end = self.sc + Vector(self.tets[ti].location)
                p = inside.lerp(end, u * u * (3 - 2 * u)) + Vector((math.sin(ph * 9 + u * 6) * .25, 0, 0)) * math.sin(3.14 * u)
                o.scale = (amp * (1.4 - u * .7),) * 3
            else:
                p = inside + Vector((math.sin(t + ph * 9), math.cos(t * 1.3 + ph * 7), math.sin(t * .8 + ph * 5))) * .12
                o.scale = (.8,) * 3
            o.location = p
        self.wisp2.set(t, *s["wisp2"])
