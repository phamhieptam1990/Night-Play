"""Bạch cầu trung tính: một khối thạch dựng lại từng khung (đốt theo đường chạy + chân giả, hợp bằng voxel remesh).
Ép vào khe thì thót lại và dài ra; mọi đỉnh bị đẩy ra khỏi tế bào, thành mạch và con mồi (không xuyên)."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, motion as mo
from mats import knob
from motion import ss, ramp, track
from common import V, Arc, ico, inst, lit, jelly, curve, set_curve

NR, NS = 34, 36
CELLS = mo.GATE_CELLS + mo.POCKET

def tube_data(pts, radii, depth, ns, base):
    """Ống kín theo các điểm (x,z): trả (đỉnh, mặt)."""
    verts, faces, n = [], [], len(pts)
    for i, (x, z) in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(n - 1, i + 1)]
        tx, tz = b[0] - a[0], b[1] - a[1]; d = math.hypot(tx, tz) or 1; nx, nz = -tz / d, tx / d
        for k in range(ns):
            an = k / ns * 6.2832; w = radii[i]
            verts.append([x + nx * math.cos(an) * w, math.sin(an) * depth[i], z + nz * math.cos(an) * w])
    for i in range(n - 1):
        for k in range(ns):
            a, b = base + i * ns + k, base + i * ns + (k + 1) % ns
            faces.append((a, b, b + ns, a + ns))
    faces.append(tuple(base + k for k in range(ns))[::-1]); faces.append(tuple(base + (n - 1) * ns + k for k in range(ns)))
    return verts, faces

class Hunter:
    def __init__(self):
        self.arc = Arc(mo.hunt)
        self.mat = jelly("wbc", "3f86e0", "8fd4ff", "f0fdff", .17, .97, .12)
        self.me = bpy.data.meshes.new("wbc"); self.me.from_pydata([(0, 0, 0)], [], [])
        self.o = bpy.data.objects.new("wbc", self.me); bpy.context.scene.collection.objects.link(self.o)
        rm = self.o.modifiers.new("remesh", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = .11; rm.use_smooth_shade = True
        sm = self.o.modifiers.new("smooth", "SMOOTH"); sm.factor = .6; sm.iterations = 6
        self.nmat = lit("nucleus", "806000", "e6c800", "fff200", "fff000", 1.1, .35)
        me = ico("lobe", 4, 1.0, self.nmat, .09, 2.2)
        self.lobes = [inst(f"lobe{i}", me) for i in range(4)]
        self.links = curve("nlink", 4 * 8, .2, self.nmat)
        r = random.Random(12); gm = mats.glow("gran", "dff6ff", .75); me = ico("gran", 1, 1.0, gm)
        self.gran = [(inst(f"gr{i}", me), r.random(), r.uniform(-.82, .82), r.uniform(-.7, .7), r.uniform(.035, .075)) for i in range(55)]
        self.hmat = mats.glow("whalo", "7ac8ff", .04, soft=2.4)
        self.halo = inst("whalo", ico("whalo", 3, 1.0, self.hmat))
        self.gm = gm

    def body_spine(self, t):
        """NR điểm từ đầu tới đuôi + bề rộng, bề dày."""
        c = mo.hunt(t); h = mo.heading(mo.hunt, t); sp = mo.speed(mo.hunt, t)
        k = track(t, mo.STRETCH)
        full = ramp(t, mo.CLOSE - .1, mo.CLOSE + .8)       # no mồi: tròn và to hơn
        R = mo.R * (1 + .12 * full)
        Lf = R * min(1.22, .72 + .28 * k)
        Lr = R * max(.72, 2 * k - min(1.22, .72 + .28 * k))
        W = R * max(.7, min(1.25, k ** -.5))
        bend = ss((sp - .5) / 2.5)

        def spine(Lr_):
            pts = []
            for i in range(NR):
                u = math.cos(i / (NR - 1) * math.pi)      # 1 đầu .. -1 đuôi
                s = u * (Lf if u >= 0 else Lr_)
                straight = (c[0] + h[0] * s, c[1] + h[1] * s)
                if s < 0:
                    p = self.arc.behind(t, -s)
                    straight = (straight[0] + (p[0] - straight[0]) * bend, straight[1] + (p[1] - straight[1]) * bend)
                w = W * max(0.0, 1 - abs(u) ** 2.2) ** .5 * (1 - .22 * max(0, -u) * min(1, max(0, k - 1)))
                w *= 1 + .72 * max(0, u) * (1 - u) * min(1, max(0, t - 3.5))
                w *= 1 + .07 * math.sin(i * .62 + t * 5.3) * math.sin(i * .27 - t * 3.1)
                pts.append((straight, w))
            return pts

        def limit(p, w):
            x, z = p
            gx, gz, gh = mo.GATE
            if abs(x - gx) < 2.5: w = min(w, gh + max(0, abs(z - gz) - .55) * .85)
            if abs(z - mo.PORE_Z) < 4: w = min(w, mo.PORE_H + max(0, abs(x - mo.WALL_X) - .35) * .8)
            return w

        prey = []
        if t < mo.CLOSE - .35: prey = self.prey
        def clear(p): return min((math.dist(p, q) for q in prey), default=99) - self.prey_r - .2

        # đầu không lấn quá con mồi: rút ngắn tới chỗ sắp chạm, không để bóp thành que mảnh
        def axis(q): return clear((c[0] + h[0] * q, c[1] + h[1] * q)) if prey else 99
        q, last = 0.0, axis(0.0)
        while q < Lf:
            now = axis(q + .08)
            if now < .55:
                q += .08 * max(0.0, min(1.0, (last - .55) / ((last - now) or 1))); break
            q, last = q + .08, now
        if q < Lf:
            short = max(.9, min(Lf, q + .25)); Lr += Lf - short; Lf = short
        a = spine(Lr)
        area = sum(w for _, w in a); got = sum(limit(p, w) for p, w in a)
        if got < area * .995:
            Lr *= min(1.9, (area / got) ** 1.6); a = spine(Lr)
        pts = [p for p, _ in a]; wid = [max(.06, min(limit(p, w), max(clear(p), min(w, .22)))) for p, w in a]
        # chỗ thân bị con mồi ép thót: phần phía trước chỉ được thon dần, không phình lại thành cục rời
        cap = 9.0
        for i in range(NR // 2, -1, -1):
            if prey and clear(a[i][0]) < a[i][1]: cap = min(cap, wid[i])
            wid[i] = min(wid[i], cap)
        dep = [min(W * .9, w * 1.5) for w in wid]
        return pts, wid, dep, h, c, k, R

    def pods(self, t, front, h, c):
        """Danh sách (điểm, bán kính) của các chân giả."""
        out = []; g = mo.germ(t)

        def tube(path_pts, radii_):
            # đầu tròn: thêm vài đốt thu dần quá mút
            a, b = path_pts[-2], path_pts[-1]; dx, dz = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dz) or 1
            r1 = radii_[-1]; path_pts, radii_ = list(path_pts), list(radii_)
            for an in (.5, .95, 1.32):
                path_pts.append((b[0] + dx / d * r1 * math.sin(an), b[1] + dz / d * r1 * math.sin(an)))
                radii_.append(r1 * math.cos(an))
            out.append((path_pts, radii_))

        live = ramp(t, 3.4, 4.1) * (1 - ramp(t, 11.5, 11.8)) * (1 - .9 * ramp(t, 10.2, 10.4) * (1 - ramp(t, 11.0, 11.2)))
        if live > .02:
            lunge = math.exp(-((t - mo.MISS[0]) / .24) ** 2)
            n = (-h[1], h[0]); fwd = math.atan2(h[1], h[0])
            aim = (math.atan2(g[1] - c[1], g[0] - c[0]) - fwd + math.pi) % 6.2832 - math.pi
            aim = max(-.9, min(.9, aim))
            for i, (ang, side) in enumerate(((.5, .45), (0.0, 0), (-.52, -.45))):
                if i == 1: grow = .35 + .25 * math.sin(t * 7.0)
                else: grow = max(0.0, math.sin(t * (3.7 if i == 0 else 2.9) + (0 if i == 0 else 4.4))) ** .6   # lệch nhịp
                length = live * (.45 + 1.3 * grow + (.7, 0, .15)[i] * lunge) * (1.2, 1.0 - lunge, .68)[i]      # lệch cỡ
                if length < .2: continue
                base = (c[0] + h[0] * .25 + n[0] * side * 1.25, c[1] + h[1] * .25 + n[1] * side * 1.25)
                d = fwd + aim * (.55 if i == 1 else .2) + ang * (1.75 - .5 * lunge)   # hai bên vươn chéo, né thân mồi
                r0 = (.72 + .34 * grow) * live * (1.08, 1.0, .82)[i]; r1 = r0 * .5
                def room(q, rr):      # thùy thon lại khi tới gần con mồi, không chạm
                    if t >= mo.CLOSE - .6: return rr
                    return min(rr, min(math.dist(q, w) for w in self.prey) - self.prey_r - .14)   # không để push_out khoét cổ
                pts, rs = [c, base], [max(.35, room(c, r0 * .9)), max(.35, room(base, r0))]
                for j in range(1, 8):
                    u = j / 7; bend = math.sin(u * 3.14) * math.sin(t * 6 + i * 2) * .14
                    q = (base[0] + math.cos(d) * length * u - math.sin(d) * bend,
                         base[1] + math.sin(d) * length * u + math.cos(d) * bend)
                    rr = room(q, r0 + (r1 - r0) * u)
                    if rr < .2: break
                    pts.append(q); rs.append(rr)
                if len(pts) > 1: tube(pts, rs)

        # vồ lần 2: hai thùy kẹp lại đúng chỗ đuôi vừa ở, con mồi đã bật đi
        k = ramp(t, 10.28, 10.46) * (1 - ramp(t, 11.0, 11.2))
        if k > .02:
            t1 = 10.6; g1 = mo.germ(t1); h1 = mo.heading(mo.germ, t1)
            m = (g1[0] - h1[0] * 1.3, g1[1] - h1[1] * 1.3)
            shut = ramp(t, 10.46, 10.7); n1 = (-h1[1], h1[0])
            for side in (1, -1):
                tip = (m[0] + n1[0] * side * (1.75 - 1.5 * shut), m[1] + n1[1] * side * (1.75 - 1.5 * shut))
                base = (c[0] + n1[0] * side * .5, c[1] + n1[1] * side * .5)
                elbow = ((base[0] + tip[0]) / 2 + n1[0] * side * 1.0, (base[1] + tip[1]) / 2 + n1[1] * side * 1.0)
                pts = []
                for j in range(10):
                    u = j / 9 * k
                    pts.append(tuple((1 - u) ** 2 * base[i] + 2 * u * (1 - u) * elbow[i] + u * u * tip[i] for i in (0, 1)))
                tube(pts, [(.66 - .2 * j / 9) * (.4 + .6 * k) for j in range(10)])
        p = ramp(t, 11.5, mo.CLOSE)
        if p > 0 and t < mo.CLOSE + 1.0:
            thin = 1 - ramp(t, mo.CLOSE + .55, mo.CLOSE + 1.0)
            a0 = math.atan2(c[1] - g[1], c[0] - g[0]); rc = 1.85 - .55 * ramp(t, mo.CLOSE + .2, mo.CLOSE + .9)
            for side in (1, -1):
                pts = [c, ((c[0] + g[0] + math.cos(a0 + side * .9) * rc) / 2, (c[1] + g[1] + math.sin(a0 + side * .9) * rc) / 2)]
                for i in range(13):
                    a = a0 + side * (.75 + (math.pi - .73) * p * i / 12)
                    pts.append((g[0] + math.cos(a) * rc, g[1] + math.sin(a) * rc))
                r0, r1 = .70 * thin + .05, (.36 + .10 * ramp(t, mo.CLOSE - .2, mo.CLOSE + .2)) * thin + .03
                tube(pts, [r0 + (r1 - r0) * i / (len(pts) - 1) for i in range(len(pts))])
        return out

    def push_out(self, t, verts):
        obs = []
        if t < mo.CLOSE - .35:
            obs = [(x, z, self.prey_r + .17) for x, z in self.prey[1:-1:2]]
        cz = mo.hunt(t)[1]
        obs += [(x, z, r + .06) for x, z, r in CELLS if abs(z - cz) < 7]
        for v in verts:
            for x, z, r in obs:
                dx, dy, dz = v[0] - x, v[1], v[2] - z
                d2 = dx * dx + dy * dy + dz * dz
                if d2 < r * r:
                    d = math.sqrt(d2) or 1e-3; k = r / d; v[0], v[1], v[2] = x + dx * k, dy * k, z + dz * k
            if abs(v[0] - mo.WALL_X) < .24 and abs(v[2] - mo.PORE_Z) > mo.PORE_H and cz < 20:
                v[0] = mo.WALL_X + (.24 if v[0] > mo.WALL_X else -.24)

    def apply(self, t, prey, prey_r):
        self.prey, self.prey_r = prey, prey_r
        pts, wid, dep, h, c, k, R = self.body_spine(t)
        verts, faces = tube_data(pts, wid, dep, NS, 0)
        for path_pts, radii in self.pods(t, pts[0], h, c):
            v, f = tube_data(path_pts, radii, [r * .9 for r in radii], 16, len(verts))
            verts += v; faces += f
        self.push_out(t, verts)
        yd = mo.depth(t)
        for v in verts: v[1] += yd
        self.solid = [(x, z, w) for (x, z), w in zip(pts, wid)]
        self.me.clear_geometry(); self.me.from_pydata(verts, [], faces)
        self.me.materials.clear(); self.me.materials.append(self.mat)
        dim = ramp(t, 14.2, 16.4)
        knob(self.mat, "gain", 1.0 - .34 * dim); knob(self.mat, "alpha", 1.0 - .30 * dim)
        knob(self.nmat, "gain", 1.0 - .45 * dim); knob(self.gm, "gain", .75 * (1 - .7 * dim))
        knob(self.hmat, "gain", .045 * (1 - .8 * dim))
        mid = (NR - 1) / 2
        self.halo.location = (c[0], .5 + yd, c[1]); self.halo.scale = (R * 1.9, 1.0, R * 1.9)

        def inside(u, v):
            """u 0 đầu..1 đuôi, v -1..1 ngang -> (x, z, bề rộng tại đó)."""
            x = u * (NR - 1); i = int(min(NR - 2, x)); f = x - i
            a, b = pts[i], pts[i + 1]; w = wid[i] + (wid[i + 1] - wid[i]) * f
            tx, tz = a[0] - b[0], a[1] - b[1]; d = math.hypot(tx, tz) or 1
            return a[0] + (b[0] - a[0]) * f - tz / d * v * w, a[1] + (b[1] - a[1]) * f + tx / d * v * w, w

        ate = ramp(t, mo.CLOSE - .3, mo.CLOSE + .5)      # nhân dạt sang bên nhường chỗ con mồi
        away = -.45                                   # hướng cố định: nhân không xoay vòng lúc đứng yên
        # thùy nhân luôn sát nhau (khoảng cách tính theo đơn vị, không theo độ dài thân)
        spots = ((.46, -.42, .44), (-.02, -.05, .47), (-.36, .40, .42), (-.80, .08, .37))
        mx, mz, mw = inside(.56, 0)
        ax, az = inside(.46, 0)[0] - inside(.66, 0)[0], inside(.46, 0)[1] - inside(.66, 0)[1]
        al = math.hypot(ax, az) or 1; ax, az = ax / al, az / al
        squeeze = min(1.0, .45 + mw / mo.R * .8)
        centers = []
        for i, (o, (along, side, r)) in enumerate(zip(self.lobes, spots)):
            along += .05 * math.sin(t * 4.2 + i * 1.7); side = (side + .06 * math.sin(t * 3.3 + i * 2.3)) * squeeze
            x, z = mx + ax * along - az * side, mz + az * along + ax * side
            a = away + (i - 1.5) * .55
            x += (c[0] + math.cos(a) * 1.12 - x) * ate; z += (c[1] + math.sin(a) * 1.08 - z) * ate
            rr = r * min(1.0, .6 + mw / mo.R * .5) * (1 - .12 * ate)
            o.location = (x, yd - .1 + .12 * (i % 2), z); o.scale = (rr * 1.08, rr * .8, rr * .92)
            o.rotation_euler = (0, -math.atan2(h[1], h[0]) + i * .7, 0)
            centers.append(Vector((x, yd, z)))
        line, thick = [], []
        for i in range(4 * 8):
            u = min(2.999, i / 31 * 3); j = int(u); f = u - j
            line.append(centers[j].lerp(centers[j + 1], f) + Vector((0, 0, math.sin(f * 3.14) * .05)))
            thick.append(1 - .5 * math.sin(f * 3.14) ** .7)      # thon ở giữa, nở vào thùy
        set_curve(self.links, line, thick)
        for n, (o, u, v, y, size) in enumerate(self.gran):
            x, z, w = inside(.08 + .84 * ((u + .012 * t) % 1.0), v + .06 * math.sin(t * 2.6 + n))
            o.location = (x, yd + y * w * .55, z); o.scale = (size * min(1, w),) * 3
