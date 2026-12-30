"""Bối cảnh tối và mờ hơn hai vai: tế bào thủy tinh, thành mạch có lỗ, vệt hoá chất, đàn bạch cầu lúc cuối."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, motion as mo
from mats import knob
from motion import ss, ramp
from common import V, ico, inst, lit, jelly, curve, set_curve

def keep_out():
    pts = []
    for i in range(0, 135):
        t = i * .1; pts += [(mo.germ(t), 1.25), (mo.hunt(t), 2.0)]
    return pts

class Tissue:
    def __init__(self):
        r = random.Random(8); ways = keep_out()
        near = mats.glass("tcell", "4f8fd8", power=2.0, k=.42, fill=.045, dense=.9, rim2="8a6ae0", spec=.05)
        far = mats.glass("tcellfar", "3a5cb0", power=1.6, k=.17, fill=.030, dense=.96, rim2="6a48b0")
        nuc = mats.glow("tnuc", "5a58c0", .13, soft=1.4)
        meshes = [ico(f"tc{i}", 5, 1.0, near, .09, 1.5) for i in range(5)]
        fmesh = [ico(f"tf{i}", 3, 1.0, far, .2, 1.7) for i in range(4)]
        nm = ico("tn", 3, 1.0, nuc, .15)

        def cell(x, z, rad, k, me=None, y=0.0):
            o = inst("c", me or meshes[k % 5], (x, y, z), (rad, rad * .7, rad))
            o.rotation_euler = (0, r.random() * 6, 0)
            if y < 3: inst("cn", nm, (x + r.uniform(-.2, .2) * rad, y + .2, z + r.uniform(-.2, .2) * rad), rad * .34)

        solid = self.gmat = mats.glass("tgate", "7fe0e8", power=2.4, k=.95, fill=.13, dense=.62, rim2="b79cff", spec=.25)
        gm = [ico(f"tg{i}", 5, 1.0, solid, .035, 1.3) for i in range(3)]
        for i, (x, z, rad) in enumerate(mo.GATE_CELLS): cell(x, z, rad / 1.01, i, gm[i % 3])
        self.wmat = mats.glass("twall", "7fe0e8", power=2.2, k=1.0, fill=.16, dense=.55, rim2="b79cff", spec=.25)
        wm = ico("tw", 5, 1.0, self.wmat, .04, 1.3)
        self.walls = [(inst("w", wm, (x, 0, z), (rad, rad * .7, rad)), rad) for x, z, rad in mo.POCKET]
        placed = list(mo.GATE_CELLS + mo.POCKET)
        for _ in range(5000):
            x, z, rad = r.uniform(-9.5, 9.5), r.uniform(-14, 72), r.uniform(.9, 2.0)
            if len(placed) > 108: break
            if x < mo.WALL_X + rad + .3 and z < 19: continue
            if x > 2.4 - rad and z > 34 + mo.B: continue                  # chừa chỗ cho mạch lúc cuối
            if any(math.dist((x, z), p) < rad + m + .35 for p, m in ways): continue
            if any(math.dist((x, z), (a, b)) < rad + q + .3 for a, b, q in placed): continue
            placed.append((x, z, rad)); cell(x, z, rad, len(placed))
        for i in range(210):
            x, z = r.uniform(-17, 17), r.uniform(-20, 82)
            cell(x, z, r.uniform(1.0, 2.6), 0, fmesh[i % 4], r.uniform(5, 16))
        dm = mats.glow("mote", "8ab8ff", .5); me = ico("mote", 1, 1.0, dm)
        for i in range(720):
            inst("m", me, (r.uniform(-9, 9), r.uniform(-2.5, 4), r.uniform(-14, 72)), r.uniform(.012, .04))
        # vài tế bào sát máy, vụt qua hai mép lúc rượt
        self.flash = [inst("fc", meshes[i % 5], ((-1) ** i * r.uniform(3.7, 4.6), -r.uniform(7.5, 9.5), 17 + i * 2.9),
                           r.uniform(.8, 1.25)) for i in range(11)]
        self.static = placed
        self.hitmat = mats.glow("hit", "ffd8b0", 0.0)
        self.hit = [curve(f"hit{i}", 40, .045 - .015 * i, self.hitmat) for i in range(2)]
        self.wall(r); self.trail(r); self.herd(r)

    def wall(self, r):
        """Mạch máu bên trái, thành là dãy tế bào lót; một kẽ hở để bạch cầu chui ra."""
        pink = mats.glass("endo", "ff8f98", power=1.7, k=.42, fill=.07, dense=.92, rim2="c884e8")
        me = ico("endo", 4, 1.0, pink, .06)
        lo, hi = mo.PORE_Z - mo.PORE_H, mo.PORE_Z + mo.PORE_H
        for x in (mo.WALL_X, mo.WALL_X - 5.2):
            spans = []
            z = lo
            while z > -12: spans.append((z - 2.3, z)); z -= 2.3
            z = hi if x == mo.WALL_X else lo
            while z < 18: spans.append((z, z + 2.3)); z += 2.3
            for a, b in spans:
                inst("e", me, (x, 0, (a + b) / 2), (.2, .9, (b - a) / 2 - .02))
        edge = mats.glow("endoedge", "ff9aa0", .7)
        for x in (mo.WALL_X, mo.WALL_X - 5.2):
            for a, b in ((-12, lo), (hi if x == mo.WALL_X else lo, 18.4)):
                o = curve("el", 2, .045, edge); set_curve(o, [(x, -.9, a), (x, -.9, b)])
        self.rim = mats.glow("pore", "ffb0a0", .0)
        o = curve("pore", 40, .06, self.rim)
        set_curve(o, [(mo.WALL_X + .3 * math.cos(k / 39 * 6.2832), -.7, mo.PORE_Z + (mo.PORE_H + .12) * math.sin(k / 39 * 6.2832)) for k in range(40)])
        red = lit("rbc4", "3d1238", "9c3858", "ff9a92", "ffa0a0", .8); me = ico("rbc4", 3, 1.0, red)
        self.rbc = []
        for i in range(16):
            o = inst("rbc", me, (0, 0, 0), (.62, .3, .5)); self.rbc.append((o, mo.WALL_X - r.uniform(1.0, 4.2), r.uniform(0, 30), r.random() * 6))

    def trail(self, r):
        mats_ = [mats.glow(f"trail{i}", c, s) for i, (c, s) in enumerate((("ff8a2a", 1.5), ("ffc24a", 1.1), ("ff5a20", .9)))]
        me = [ico(f"tp{i}", 1, 1.0, m) for i, m in enumerate(mats_)]
        self.dots = []
        for i in range(950):
            t0 = -2.0 + i * (13.7 / 950)
            p = mo.germ(t0 - .14); spread = (r.gauss(0, .2), r.gauss(0, .2))
            o = inst("tr", me[i % 3])
            self.dots.append((o, t0, p, spread, r.uniform(-.4, .5), r.uniform(.035, .10), r.random() * 6))

    def herd(self, r):
        """Mạch phía sau bên phải đầy bạch cầu, hiện khi máy lùi."""
        self.hw = mats.glow("hwall", "ff8f98", 0.0); self.hf = mats.glow("hfill", "7a3a70", 0.0, soft=.6)
        for x in (2.9, 9.0):
            o = curve("hw", 150, .12, self.hw)
            set_curve(o, [(x + .5 * math.sin(k * .21), 1.6, mo.B - 20 + k * .85) for k in range(150)])
        o = curve("hfill", 150, 3.0, self.hf)
        set_curve(o, [(5.95 + .5 * math.sin(k * .21), 4.4, mo.B - 20 + k * .85) for k in range(150)])
        self.herd_list = []
        spots = []
        while len(spots) < 52:
            if len(spots) < 32: x, z = r.uniform(3.6, 8.4), r.uniform(17, 52) + mo.B
            else: x, z = r.uniform(-8.8, 2.4), r.choice((r.uniform(16, 33), r.uniform(45, 53))) + mo.B
            rad = r.uniform(.34, 1.15)
            if any(math.dist((x, z), (a, b)) < rad * .8 + q for a, b, q in self.static): continue
            if all(math.dist((x, z), (a, b)) > (rad + q) * .95 for a, b, q in spots): spots.append((x, z, rad))
        for i, (x, z, rad) in enumerate(spots):
            body = jelly(f"h{i}", "3f86e0", "8fd4ff", "f0fdff", .30, .95, 0)
            core = mats.glow(f"hn{i}", "ffc830", 0.0)
            y = r.uniform(-.5, 7.0)
            o = inst("hd", ico(f"hdm{i}", 4, 1.0, body, r.uniform(.12, .3), 1.4), (x, y, z), rad)
            o.scale = (rad * r.uniform(.85, 1.25), rad * .8, rad * r.uniform(.8, 1.15))
            me = ico(f"hdn{i}", 2, 1.0, core); turn = r.random() * 6
            lob = [inst("hl", me, (x, y - .2, z), rad * r.uniform(.19, .25)) for k in range(r.choice((3, 3, 4)))]
            a, v = r.gauss(1.57, 1.3), r.uniform(.15, 1.3)
            self.herd_list.append((o, lob, body, core, (x, y, z), r.random(), (math.cos(a) * v, math.sin(a) * v), rad, turn))

        # bốn con sát máy: đặt theo vị trí muốn thấy trên khung lúc 17 s
        cx, cz, ch, _ = mo.camera(17.0); d = ch * 70 / 36; y = -.5 * d; k = (d + y) / d
        self.near = []
        for i, (sx, sy, rad) in enumerate(((150, 960, 1.05), (905, 1100, 1.2), (870, 560, .85), (350, 1215, .7))):
            x = cx + (sx - 540) / 1920 * ch * k; z = cz + (768 - sy) / 1920 * ch * k
            body = jelly(f"n{i}", "3f86e0", "8fd4ff", "f0fdff", .34, .96, .12)
            core = lit(f"nn{i}", "806000", "e6c800", "fff200", "fff000", 0.0, .35)
            o = inst("nh", ico(f"nm{i}", 5, 1.0, body, .16, 1.5), (x, y, z), rad)
            me = ico(f"nc{i}", 3, 1.0, core, .1)
            lob = [inst("nl", me, (x, y - rad, z), rad * .23) for _ in range(3)]
            self.near.append((o, lob, body, core, (x, y, z), rad, i * 1.7))

    def apply(self, t):
        for o, t0, p, sp, y, size, ph in self.dots:
            age = t - t0
            gone = ramp(t, mo.CLOSE, mo.CLOSE + 1.2)
            o.hide_render = age < 0 or age > 4.6 or gone >= 1
            if o.hide_render: continue
            grow = min(1, age * 5) * (1 - ss((age - 2.2) / 2.4)) * (1 - gone)
            drift = 1 + age * 1.3
            o.location = (p[0] + sp[0] * drift + math.sin(t * 2.4 + ph) * .06, y, p[1] + sp[1] * drift + math.cos(t * 2.1 + ph) * .06)
            o.scale = (size * grow,) * 3
        knob(self.rim, "gain", 1.4 * ramp(t, 1.7, 2.3) * (1 - ramp(t, 3.6, 4.6)))
        for o, x, z, ph in self.rbc:
            o.location = (x, .1, -8 + (z + t * 2.6) % 28); o.rotation_euler = (0, ph + t * .7, 0)
        for o in self.flash: o.hide_render = not 3.7 < t < 8.2
        d = t - mo.HIT
        bump = math.exp(-d * 7) if d >= 0 else 0.0
        calm = 1 - .6 * ramp(t, 13.8, 15.0)      # lúc đàn hiện thì vách tối đi, khỏi tranh sáng
        knob(self.wmat, "gain", (.68 + 1.6 * bump) * calm); knob(self.gmat, "gain", .68 * calm)
        for i, o in enumerate(self.hit):
            u = (d - i * .07) / .45
            o.hide_render = not 0 < u < 1
            if o.hide_render: continue
            rr = .25 + 1.5 * u ** .6
            set_curve(o, [(-2.75 + rr * math.cos(k / 39 * 6.2832), -.8, 41.05 + mo.B + rr * math.sin(k / 39 * 6.2832)) for k in range(40)])
            knob(self.hitmat, "gain", 1.1 * (1 - u))
        for (o, rad) in self.walls:
            k = 1 - .11 * bump * math.cos(d * 34)
            o.scale = (rad * k, rad * .7, rad / k)
        show = ramp(t, 13.8, 14.6)
        knob(self.hw, "gain", .55 * show); knob(self.hf, "gain", .16 * show)
        for o, lob, body, core, home, ph, vel, rad, turn in self.herd_list:
            x, y, z = home
            start = 14.2 + (z - mo.B - 17) * .05 + ph * .9
            k = ramp(t, start, start + .6)
            a = show * (.2 + .8 * k)
            o.hide_render = a <= .01
            knob(body, "alpha", a); knob(body, "gain", .55 + .5 * k); knob(core, "gain", show * (.2 + 1.0 * k))
            dt = max(0, t - 13.8)
            x += vel[0] * dt * .6 + math.sin(t * 2.2 + ph * 9) * .12; z += vel[1] * dt
            o.location = (x, y, z); o.rotation_euler = (0, turn + t * (ph - .5) * 1.4, 0)
            for n, l in enumerate(lob):
                ang = n * 1.5 + turn + t * (ph - .5)
                l.hide_render = o.hide_render
                l.location = (x + rad * .32 * math.cos(ang), y - rad * .9, z + rad * .32 * math.sin(ang))
        k = ramp(t, 15.7, 16.6)
        for o, lob, body, core, (x, y, z), rad, ph in self.near:
            o.hide_render = k <= .01
            knob(body, "alpha", k); knob(core, "gain", k * .95)
            dx = math.sin(t * 1.3 + ph) * .18; dz = (t - 17.0) * .25
            o.location = (x + dx, y, z + dz); o.rotation_euler = (0, t * .25 + ph, 0)
            for n, l in enumerate(lob):
                a = n * 1.8 + ph + t * .3
                l.hide_render = o.hide_render
                l.location = (x + dx + rad * .23 * math.cos(a), y - rad * .95, z + dz + rad * .23 * math.sin(a))
