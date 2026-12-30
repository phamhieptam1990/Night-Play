"""Chuỗi hạt (ống chỉ tím + sợi quấn) cuộn thành sợi dày, dồn thành quai, gập thành búi rồi thu nhỏ vào nhân một tế bào."""
import paths, bpy, bmesh, math, random
import numpy as np
from mathutils import Vector
import geo, mats, lib, timeline as tl
from lib import matsm
from mats import knob

N = 420
I = np.arange(N) - N / 2

def coil(k, radius=7.6):
    """Sợi dày (ống chỉ xếp xoắn) cuộn thành vòng: k=0 thẳng đứng, k=1 cuộn khít."""
    L = 115.0; s = np.linspace(-L / 2, L / 2, N)
    c = 1 - .88 * k                      # phần độ dài còn đi theo trục
    r = radius * math.sqrt(max(0.0, 1 - c * c)); w = math.sqrt(max(0.0, 1 - c * c)) / max(r, .01)
    th = s * w
    q = 1 - .62 * k * (2 * s / L) ** 2               # thon hai đầu: dáng cuộn len tròn, không phải lò xo
    axis = np.stack([r * q * np.cos(th), r * q * np.sin(th) + .35 * r * k * np.sin(th * .5), -s * c * (1 - .25 * k)], 1)
    T = np.gradient(axis, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    ref = np.stack([np.cos(th), np.sin(th), 0 * th], 1); n1 = ref - T * (ref * T).sum(1)[:, None]
    n1 /= np.linalg.norm(n1, axis=1)[:, None]; n2 = np.cross(T, n1)
    a = np.arange(N) * 6.2832 / 6.3
    return axis + 1.6 * (n1 * np.cos(a)[:, None] + n2 * np.sin(a)[:, None])

def ball():
    """Búi tròn: các lớp cầu lồng nhau, điểm đi theo đường xoắn từ trên xuống."""
    out = []
    for n, R in ((270, 6.0), (115, 4.6), (35, 3.0)):
        for i in range(n):
            z = 1 - 2 * (i + .5) / n; a = i * 2.39996; q = math.sqrt(1 - z * z)
            out.append((R * q * math.cos(a), R * q * math.sin(a), R * z))
    return np.array(sorted(out, key=lambda p: -p[2]))

def stages():
    s0 = np.stack([1.1 * np.sin(I * .55) + 1.6 * np.sin(I * .13), .5 * np.cos(I * .9), -I * 1.9], 1)
    a = I * 6.2832 / 6.3
    s1 = np.stack([1.7 * np.cos(a) + 2.4 * np.sin(I * .045), 1.7 * np.sin(a), -I * .275], 1)
    return s0, s1, ball()

def bead_meshes():
    core = lib.solid("bcore", "17063e", "4a1ca8", "a878ff", "9a6cff", .95)
    wrapm = lib.solid("bwrap", "07603c", "28dc80", "e0ffe8", "90ffc0", .95)
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=.5, radius2=.5, depth=.72)
    bmesh.ops.bevel(bm, geom=[e for e in bm.edges if not e.is_manifold or e.calc_face_angle(0) > 1], offset=.14, segments=3,
                    affect="EDGES")
    a = bpy.data.meshes.new("bcore"); bm.to_mesh(a); bm.free(); a.materials.append(core)
    for p in a.polygons: p.use_smooth = True
    pts = []     # đường quấn tay trái quanh lõi
    for i in range(90):
        u = i / 89; ph = -u * 1.7 * 6.2832
        pts.append((.6 * math.cos(ph), .6 * math.sin(ph), .46 * (u - .5)))
    o = geo.tube("bwraptmp", pts, .13, wrapm, segs=8, n=90); b = o.data; bpy.data.objects.remove(o)
    return a, b

class Fold:
    def __init__(self):
        self.stage = stages()
        core, wr = bead_meshes(); r = random.Random(5); self.beads = []
        for i in range(N):
            o = lib.link(bpy.data.objects.new(f"b{i}", core))
            w = lib.link(bpy.data.objects.new(f"w{i}", wr), o)
            o.rotation_euler = (math.pi / 2 + r.uniform(-.6, .6), r.uniform(-.6, .6), r.uniform(-.8, .8))
            self.beads.append(o)
        self.linker = lib.curve("linker", [lib.solid("lk", "07603c", "28dc80", "e0ffe8", "90ffc0", .9)], .13, 2)
        self.group = lib.empty("group")
        for o in self.beads + [self.linker]: o.parent = self.group
        # tế bào đón búi: màng xanh, nhân tím
        self.cell = lib.empty("host")
        self.host = [matsm.shell("hw", "4dff9a", power=2.0, k=1.1, fill=.035, spec=.8),
                     matsm.shell("hw2", "8a6bff", power=4.0, k=.4),
                     matsm.shell("hn", "b58bff", power=1.7, k=.75, fill=.09, spec=.3)]
        for i, (rad, m) in enumerate(zip((9.4, 8.9, 5.0), self.host)):
            o = geo.sphere(f"host{i}", (0, 0, 0), rad, m, 6); o.parent = self.cell
        dot = mats.glow("fd", "a8ffd0", .8)
        for i in range(260):
            v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * r.uniform(22, 130)
            v.y = abs(v.y) + 8
            geo.sphere(f"p{i}", v, r.uniform(.1, .45), dot, 1)
        self.cam = lib.Cam()

    def apply(self, t):
        s0, s1, s3 = self.stage
        def stag(a, b, lag):
            u = np.clip((t - a) / (b - a) * (1 + lag) - lag * (I + N / 2) / N, 0, 1); return (u * u * (3 - 2 * u))[:, None]
        u = stag(tl.COIL + .15, tl.COIL + 1.2, .3); P = s0 * (1 - u) + s1 * u
        k = tl.ramp(t, tl.GATHER - .2, tl.GATHER + 1.05)       # cuộn vòng dần
        if k > 0: P = P * (1 - min(1, k * 5)) + coil(k) * min(1, k * 5)
        u = stag(tl.GATHER + .85, tl.SPECK + .15, .35); P = P * (1 - u) + s3 * u
        spin = .9 * max(0, t - tl.GATHER) + .2 * (t - tl.COIL)
        ca, sa = math.cos(spin), math.sin(spin)
        P = P @ np.array([[ca, sa, 0], [-sa, ca, 0], [0, 0, 1]])
        for o, p in zip(self.beads, P): o.location = p
        # sợi nối ôm mé ngoài từng hạt
        mid = (P[:-1] + P[1:]) / 2
        side = np.stack([np.cos(np.arange(N - 1) * 2.1), np.sin(np.arange(N - 1) * 2.1), 0 * I[1:]], 1) * .5
        L = np.empty((2 * N - 1, 3)); L[0::2] = P + np.array((.45, -.25, 0)); L[1::2] = mid + side
        Q = []
        for i in range(1, len(L) - 2):
            a, b, c, d = L[i - 1], L[i], L[i + 1], L[i + 2]
            for q in (0, .33, .66):
                Q.append(.5 * (2 * b + (c - a) * q + (2 * a - 5 * b + 4 * c - d) * q * q + (3 * b - a - 3 * c + d) * q ** 3))
        lib.set_splines(self.linker, [(np.array(Q), None, 0)])
        small = tl.ramp(t, tl.SPECK + .5, tl.SPECK + 1.5)
        self.group.scale = (tl.lerp(1, .14, small),) * 3
        seen = tl.ramp(t, tl.SPECK + .55, tl.SPECK + 1.25)
        for m in self.host: knob(m, "gain", seen)
        self.cell.scale = (tl.lerp(2.4, 1, small),) * 3
        lib.show(self.cell, seen > .01)
        h = tl.track(t, [(tl.COIL - .2, 15), (tl.COIL + 1.3, 36), (tl.GATHER + .5, 52), (tl.GATHER + 1.5, 36),
                         (tl.SPECK + .4, 30), (tl.SPECK + 1.5, 36), (tl.NEED + .2, 34)], log=True)
        self.cam.look(0, 0, h, az=18 * (1 - small) * k, el=26 * tl.ramp(t, tl.GATHER - .2, tl.GATHER + .6) * (1 - small))
