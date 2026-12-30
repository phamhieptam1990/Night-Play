"""Đoạn mạch cắt dọc: thành hai lớp mở mặt trước, chỗ hở bên phải (chỉ là viền sáng san hô), hạt sáng thoát ra."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, mats3
from mats import knob

R0, THICK = 3.1, .42
LO, SPAN, M = -44.0, 96.0, 620
Z0, Z1 = -46.0, 54.0
CUT = (-142.0, -30.0)          # cung bị cắt bỏ ở mặt trước (độ)
GAP_TH, GAP_HA, GAP_HZ = math.radians(8), math.radians(29), 1.22

def radius(z, squeeze):
    return R0 * (1 - .2 * squeeze * math.exp(-(z / 2.7) ** 2))

def wall_point(th, z, squeeze, extra=0.0):
    r = radius(z, squeeze) + extra
    return Vector((r * math.cos(th), r * math.sin(th), z))

def gap_dist(th, z):
    """< 1 là trong chỗ hở (mép hơi gợn cho tự nhiên)."""
    a = (th - GAP_TH) / GAP_HA; b = z / GAP_HZ
    return math.hypot(a, b) * (1 + .025 * math.sin(3 * math.atan2(b, a) + 1.3))

def gap_edge(k):
    """Điểm (th, z) trên mép hở, k = góc quanh elip."""
    w = 1 + .025 * math.sin(3 * k + 1.3)
    return GAP_TH + math.cos(k) * GAP_HA / w, math.sin(k) * GAP_HZ / w

def curve(name, n, rad, mat, closed=False):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = rad; cu.bevel_resolution = 3
    sp = cu.splines.new("POLY"); sp.points.add(n - 1); sp.use_cyclic_u = closed
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat)
    return o

def set_curve(o, pts):
    o.data.splines[0].points.foreach_set("co", [c for p in pts for c in (p[0], p[1], p[2], 1.0)])
    o.data.update_tag()

class Vessel:
    def __init__(self):
        span = 360 - (CUT[1] - CUT[0]); na, nz = 190, 900
        self.ths = [math.radians(CUT[1] + span * i / na) for i in range(na + 1)]
        self.zs = [Z0 + (Z1 - Z0) * (j / nz) for j in range(nz + 1)]
        faces = []
        for j in range(nz):
            zc = (self.zs[j] + self.zs[j + 1]) / 2
            for i in range(na):
                tc = math.atan2(math.sin((self.ths[i] + self.ths[i + 1]) / 2), math.cos((self.ths[i] + self.ths[i + 1]) / 2))
                if gap_dist(tc, zc) < 1: continue
                a = j * (na + 1) + i
                faces.append((a, a + 1, a + na + 2, a + na + 1))
        self.shells = []
        for name, extra, mat in (("in", 0.0, mats3.wall("vin", "ff8f8a", "c878e8", k=.26, fill=.022, lines=.055)),
                                 ("out", THICK, mats3.wall("vout", "ff9c8c", "b48cff", k=.30, fill=.006, lines=.0))):
            o = geo.mesh_from(name, self.verts(0, extra), faces, mat)
            self.shells.append((o, extra))
        edge = mats.glow("cutedge", "ff9d98", .95); face = mats.glow("cutface", "e8647c", .20)
        self.cut = []
        for th in CUT:
            th = math.radians(th)
            lines = [(curve(f"cut{th}{e}", M, .045, edge), th, e) for e in (0.0, THICK)]
            strip = geo.mesh_from(f"face{th}", [(0, 0, 0)] * (2 * M),
                                  [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(M - 1)
                                   if not (gap_dist(th, LO + SPAN * (k + .5) / (M - 1)) < 1.0)], face)
            self.cut.append((lines, strip, th))
        self.rim_mat = mats.glow("rim", "ff8a72", 1.5)
        self.soft_mat = mats.glow("rimsoft", "ff8a72", .16, soft=1.6)
        self.rim = [curve("rim0", 96, .036, self.rim_mat, True), curve("rim1", 96, .022, self.rim_mat, True),
                    curve("rimsoft", 96, .15, self.soft_mat, True)]
        self.lip = geo.mesh_from("lip", [(0, 0, 0)] * 192,
                                 [(k, (k + 1) % 96, 96 + (k + 1) % 96, 96 + k) for k in range(96)], mats.glow("lip", "ff7a70", .28))
        dot = mats.glow("leak", "ffb49a", 1.3); r = random.Random(5); self.leak = []
        for i in range(110):
            o = geo.sphere(f"leak{i}", (0, 0, 0), 1.0, dot, 2)
            self.leak.append((o, r.random(), r.uniform(-.8, .8), r.uniform(-.8, .8), r.uniform(.025, .065)))
        self.squeeze = None

    def verts(self, squeeze, extra):
        out = []
        for z in self.zs:
            r = radius(z, squeeze) + extra
            out += [(r * math.cos(a), r * math.sin(a), z) for a in self.ths]
        return out

    def shape(self, sq):
        for o, extra in self.shells:
            o.data.vertices.foreach_set("co", [c for v in self.verts(sq, extra) for c in v]); o.data.update()
        for lines, strip, th in self.cut:
            for o, th_, e in lines:
                pts = [wall_point(th_, LO + SPAN * k / (M - 1), sq, e) for k in range(M)]
                # đường cắt đứt quãng ở chỗ hở: kéo đoạn trong hở về mép
                for k, p in enumerate(pts):
                    if gap_dist(th_, p.z) < 1:
                        zz = GAP_HZ * math.sqrt(max(0, 1 - ((th_ - GAP_TH) / GAP_HA) ** 2))
                        pts[k] = wall_point(th_, zz if p.z > 0 else -zz, sq, e)
                set_curve(o, pts)
            co = []
            for k in range(M):
                z = LO + SPAN * k / (M - 1)
                co += [*wall_point(th, z, sq, 0), *wall_point(th, z, sq, THICK)]
            strip.data.vertices.foreach_set("co", co); strip.data.update()
        edge = [gap_edge(k / 96 * 6.2832) for k in range(96)]
        a = [wall_point(th, z, sq, 0) for th, z in edge]; b = [wall_point(th, z, sq, THICK) for th, z in edge]
        set_curve(self.rim[0], a); set_curve(self.rim[1], b); set_curve(self.rim[2], a)
        self.lip.data.vertices.foreach_set("co", [c for p in a + b for c in p]); self.lip.data.update()

    def apply(self, s):
        sq = round(s["squeeze"], 3)
        if sq != self.squeeze: self.shape(sq); self.squeeze = sq
        t = s["t"]; rim = s["rim"]
        knob(self.rim_mat, "gain", 1.1 * rim * (1 + .14 * math.sin(t * 5.0))); knob(self.soft_mat, "gain", .16 * rim)
        knob(self.lip.data.materials[0], "gain", .2 * rim)
        c = wall_point(GAP_TH, 0, sq, .2); out = c.normalized() if c.length else Vector((1, 0, 0))
        amp = s["leak"]
        for i, (o, ph, a, b, size) in enumerate(self.leak):
            u = (s["clock"] * .42 + t * .12 + ph) % 1.0
            vis = i < len(self.leak) * amp
            o.hide_render = not vis
            if not vis: continue
            start = c + Vector((-.5, a * .5, b * .6))
            o.location = start + out * (u * 4.2) + Vector((0, a * u * 1.6, b * u * 2.2 + u * u * 1.2))
            k = size * math.sin(3.14159 * min(.96, u + .04)) ** .6; o.scale = (k, k, k)
