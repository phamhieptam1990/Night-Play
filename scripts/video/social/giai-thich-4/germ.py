"""Vi khuẩn hình que đỏ cam: thân uốn theo đường vừa chạy, roi quẫy, tan thành hạt khi bị nuốt."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, motion as mo
from mats import knob
from motion import ss, ramp
from common import V, Arc, ico, inst, lit, curve, set_curve

NR, NS = 26, 28

class Germ:
    def __init__(self):
        self.arc = Arc(mo.germ)
        self.mat = lit("germ", "8a1400", "ff4a14", "ffc466", "ffd9a8", 1.08, .7)
        faces = []
        for i in range(NR - 1):
            for k in range(NS):
                a, b = i * NS + k, i * NS + (k + 1) % NS
                faces.append((a, b, b + NS, a + NS))
        faces.append(tuple(range(NS))[::-1]); faces.append(tuple((NR - 1) * NS + k for k in range(NS)))
        self.body = geo.mesh_from("germ", [(0, 0, 0)] * (NR * NS), faces, self.mat)
        self.fmat = mats.glow("flag", "ff7a30", 1.35)
        self.flag = [curve(f"flag{i}", 48, r, self.fmat) for i, r in enumerate((.085, .045))]
        self.core = mats.glow("gcore", "ffe0a0", .9); me = ico("gdot", 2, .11, self.core)
        r = random.Random(4); self.dots = [(inst(f"gd{i}", me), r.random(), r.uniform(-.5, .5), r.uniform(.5, 1.3)) for i in range(9)]
        self.hmat = mats.glow("ghalo", "ff5a1c", .10, soft=2.6)
        self.halo = inst("ghalo", ico("ghalo", 3, 1.0, self.hmat))
        sm = mats.glow("shard", "ffa25a", 1.5); me = ico("shard", 2, 1.0, sm)
        self.shards = [(inst(f"sh{i}", me), r.random() * 6.283, r.uniform(.25, 1.0), r.uniform(.05, .12), r.random()) for i in range(70)]

    def spine(self, t, L):
        """NR điểm từ mũi tới đuôi (x,z). Đứng gần yên thì duỗi thẳng theo hướng mũi."""
        c = mo.germ(t); h = mo.heading(mo.germ, t)
        w = ss((mo.speed(mo.germ, t) - .5) / 2.5) * .5 * (1 - ramp(t, 10.45, 10.6))   # bật đi, dội vách: thân cứng, không gập
        out = []
        for i in range(NR):
            d = i / (NR - 1) * L - L / 2          # <0 phía mũi
            straight = (c[0] - h[0] * d, c[1] - h[1] * d)
            if d <= 0: out.append(straight); continue
            p = self.arc.behind(t, d)
            out.append((straight[0] + (p[0] - straight[0]) * w, straight[1] + (p[1] - straight[1]) * w))
        return out, h

    def shape(self, t):
        """(điểm thân mũi->đuôi, hướng, chiều dài, bán kính, độ còn lại)."""
        fade = 1 - ramp(t, mo.CLOSE + .65, mo.CLOSE + 1.75)
        sp = mo.speed(mo.germ, t)
        stretch = 1 + .22 * ss((sp - 3) / 5) - .14 * (1 - ss(sp / 1.6))
        stretch *= 1 - .34 * math.exp(-((t - mo.HIT - .02) / .07) ** 2)
        L, R = mo.GL * stretch * (.55 + .45 * fade), mo.GR / math.sqrt(stretch) * (.4 + .6 * fade)
        pts, h = self.spine(t, L)
        cornered = ramp(t, 11.45, 11.7) * (1 - ramp(t, mo.CLOSE + .2, mo.CLOSE + .7))
        jit = (math.sin(t * 43) * .09 * cornered, math.cos(t * 37) * .07 * cornered)
        return [(x + jit[0], z + jit[1]) for x, z in pts], h, L, R, fade, jit

    def apply(self, t, solid):
        sp = mo.speed(mo.germ, t)
        pts, h, L, R, fade, jit = self.shape(t)
        vis = fade > .02
        for o in [self.body, self.halo] + self.flag + [d[0] for d in self.dots]: o.hide_render = not vis
        co = []
        for i, (x, z) in enumerate(pts):
            a, b = pts[max(0, i - 1)], pts[min(NR - 1, i + 1)]
            tx, tz = a[0] - b[0], a[1] - b[1]; d = math.hypot(tx, tz) or 1; nx, nz = -tz / d, tx / d
            s = i / (NR - 1) * L; e = min(s, L - s)     # đầu tròn kiểu viên thuốc
            w = R * math.sqrt(max(.02, 1 - (max(0, R - e) / R) ** 2))
            for k in range(NS):
                an = k / NS * 6.2832
                co += [x + nx * math.cos(an) * w, math.sin(an) * w, z + nz * math.cos(an) * w]
        if vis:
            self.body.data.vertices.foreach_set("co", co); self.body.data.update()
            tail = pts[-1]; a = pts[-4]
            tx, tz = tail[0] - a[0], tail[1] - a[1]; d = math.hypot(tx, tz) or 1; tx, tz = tx / d, tz / d
            phase = t * (13 + 2.0 * min(sp, 7))
            for j, (o, amp) in enumerate(zip(self.flag, (.34, .26))):
                line, hit = [], 48
                for i in range(48):
                    u = i / 47; ln = u * (2.3 - .5 * j) * fade * (1 - ramp(t, mo.CLOSE - .25, mo.CLOSE + .05))
                    p = self.arc.behind(t, L / 2 + ln)
                    straight = (tail[0] + tx * ln, tail[1] + tz * ln)
                    w = ss((sp - .5) / 2.5) * u * (1 - ramp(t, 10.4, 10.6) * (1 - ramp(t, 12.0, 12.2)))
                    x, z = straight[0] + (p[0] + jit[0] - straight[0]) * w, straight[1] + (p[1] + jit[1] - straight[1]) * w
                    off = math.sin(u * 9.5 - phase + j * 2.1) * amp * min(1, u * 3) + (j * .28 - .1 * j) * u
                    x, z = x - tz * off, z + tx * off
                    if hit == 48 and i > 3 and any((x - a) ** 2 + (z - b) ** 2 < (w_ + .08) ** 2 for a, b, w_ in solid): hit = i
                    line.append((x, -.05 + .2 * j, z))
                set_curve(o, line, [(1 - .75 * i / 47) * ss((hit - i) / 8) for i in range(48)])
                o.hide_render = fade < .02 or t > mo.CLOSE - .2
            for o, u, side, size in self.dots:
                i = int(1 + u * (NR - 3)); x, z = pts[i]
                o.location = (x + side * R * .9 * -h[1], -R * .93, z + side * R * .9 * h[0]); o.scale = (size * fade * .8,) * 3
            c = pts[NR // 2]; self.halo.location = (c[0], .3, c[1]); self.halo.scale = (L * .82, .7, L * .82)
            knob(self.hmat, "gain", .10 * fade * (1 - .5 * ramp(t, mo.CLOSE, mo.CLOSE + .5)))
        # hạt tan trong bụng thợ săn
        u = ramp(t, mo.CLOSE + .55, mo.CLOSE + 2.3); c = mo.germ(t); hc = mo.hunt(t)
        for o, ang, rad, size, ph in self.shards:
            k = ramp(t, mo.CLOSE + .55 + ph * .7, mo.CLOSE + .95 + ph * .7) * (1 - ramp(t, mo.CLOSE + 1.6 + ph * .8, mo.CLOSE + 2.5 + ph * .8))
            o.hide_render = k <= .03
            if o.hide_render: continue
            a = ang + t * 1.2
            x = c[0] + (hc[0] - c[0]) * u + math.cos(a) * rad * (.35 + 1.0 * u)
            z = c[1] + (hc[1] - c[1]) * u + math.sin(a) * rad * (.35 + 1.0 * u)
            o.location = (x, -.55, z); o.scale = (size * k,) * 3
