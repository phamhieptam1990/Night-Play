"""Chuỗi xoắn kép (xoắn PHẢI) quấn quanh ngoài ống chỉ protein (đường quấn trái như thể nhiễm sắc thật);
một đoạn gen bung khỏi ống chỉ, sáng trắng, hạt đọc trượt dọc."""
import paths, bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix
import geo, mats, lib, timeline as tl
from mats import knob

R, PITCH_W, TURNS = 4.2, 2.8, 1.65    # bán kính đường quấn, bước quấn, số vòng nhìn thấy
HR, HP = 1.05, 3.4                    # bán kính và bước của xoắn kép (nm)
DS = .25
SPOOLS = [Vector((2.6, 0, 16)), Vector((-2.6, 0, 1.5)), Vector((2.8, 0, -13)), Vector((-2.6, 0, -27.5))]
AXIS = Vector((math.cos(.66), -math.sin(.66), 0))   # trục ống chỉ, hơi chĩa về máy
E1 = Vector((0, 0, 1)).cross(AXIS).normalized()     # (E1, E2, AXIS) thuận tay phải
E2 = AXIS.cross(E1).normalized()
if E1.cross(E2).dot(AXIS) < 0: E1 = -E1

def wrap(c, n=150):
    """Đường quấn quanh ống: vào từ phía trên đi xuống; đường quấn tay trái (dọc trục ngược chiều góc)."""
    out = []
    for i in range(n):
        u = i / (n - 1); ph = math.pi + u * TURNS * 2 * math.pi
        out.append(c + (E1 * math.cos(ph) + E2 * math.sin(ph)) * R - AXIS * PITCH_W * TURNS * (u - .5))
    return out

def bezier(p, tp, q, tq, k=7.0, n=90):
    a, b = p + tp * k, q - tq * k
    return [p * (1 - u) ** 3 + a * 3 * u * (1 - u) ** 2 + b * 3 * u * u * (1 - u) + q * u ** 3 for u in np.linspace(0, 1, n)[1:-1]]

def build_path():
    """Đường trục DNA khi đã quấn + nhãn: -1 đoạn nối, k = đang quấn ống k; u trong đoạn quấn."""
    wraps = [wrap(c) for c in SPOOLS]
    pts, lab, uu = [], [], []
    def add(p, k, u=None):
        pts.extend(p); lab.extend([k] * len(p)); uu.extend(u if u is not None else [0] * len(p))
    first = wraps[0][0]; t0 = (wraps[0][1] - first).normalized()
    top = Vector((-1, 2, 70)); add([top] + bezier(top, Vector((0, 0, -1)), first, t0, 16), -1)
    for k, w in enumerate(wraps):
        add(w, k, list(np.linspace(0, 1, len(w))))
        end = w[-1]; te = (w[-1] - w[-2]).normalized()
        if k + 1 < len(wraps): q = wraps[k + 1][0]; tq = (wraps[k + 1][1] - q).normalized(); add(bezier(end, te, q, tq), -1)
        else:
            q = Vector((1, 2, -82)); add(bezier(end, te, q, Vector((0, 0, -1)), 16) + [q], -1)
    return np.array([tuple(p) for p in pts]), np.array(lab), np.array(uu)

WRAPPED, LAB, UU = build_path()

def straight_path():
    """Sợi chưa quấn: thõng cong nhẹ bên cạnh các ống chỉ."""
    idx = [np.where(LAB == k)[0] for k in range(len(SPOOLS))]
    xs, zs = [0], [70]
    for k, ii in enumerate(idx):
        xs += [ii[0], ii[-1]]; zs += [SPOOLS[k].z + 6, SPOOLS[k].z - 6]
    xs.append(len(WRAPPED) - 1); zs.append(-82)
    z = np.interp(np.arange(len(WRAPPED)), xs, zs)
    out = np.zeros_like(WRAPPED)
    out[:, 0] = 2.2 * np.sin(z * .23) + .8 * np.sin(z * .61 + 2); out[:, 1] = -5.5 + 1.2 * np.sin(z * .31); out[:, 2] = z
    return out

STRAIGHT = straight_path()

def open_loop(k=1):
    """Vị trí đoạn gen đã tháo: vòng cung bung ra phía phải và về phía máy."""
    ii = np.where(LAB == k)[0]; p = Vector(WRAPPED[ii[0]]); q = Vector(WRAPPED[ii[-1]]); c = SPOOLS[k]
    ctrl = [p, c + Vector((-2.5, -1.5, 7.0)), c + Vector((2.5, -3, 8.2)), c + Vector((9.5, -4, 5.5)), c + Vector((11.8, -4, -.5)),
            c + Vector((8.5, -4, -6.5)), c + Vector((2, -3.5, -7.6)), q]
    path = geo.Path(ctrl)
    return ii, np.array([tuple(path.at(i / (len(ii) - 1))[0]) for i in range(len(ii))])

GENE, LOOP = open_loop()

def keep_out(P, lift):
    """Đẩy điểm ra khỏi lõi các ống chỉ."""
    a = np.array(AXIS)
    for c in SPOOLS:
        v = P - np.array(c); h = v @ a; rad = v - np.outer(h, a); d = np.linalg.norm(rad, axis=1)
        m = (np.abs(h) < 4.6) & (d < lift)
        if m.any(): P[m] = np.array(c) + np.outer(h[m], a) + rad[m] / np.maximum(d[m], .01)[:, None] * lift
    return P

def resample(P, anchor):
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); L = np.concatenate([[0], np.cumsum(seg)])
    s0 = L[anchor]; s = np.arange(math.ceil(-s0 / DS), int((L[-1] - s0) / DS) + 1) * DS + s0
    Q = np.stack([np.interp(s, L, P[:, i]) for i in range(3)], 1)
    idx = np.clip(np.searchsorted(L, s), 0, len(P) - 1)
    return Q, s - s0, idx

def frames_of(Q, a):
    T = np.gradient(Q, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    N = np.zeros_like(Q)
    ref = np.array((1.0, 0, 0)); n = ref - T[a] * (ref @ T[a]); N[a] = n / np.linalg.norm(n)
    for rng, step in ((range(a + 1, len(Q)), -1), (range(a - 1, -1, -1), 1)):
        for i in rng:
            n = N[i + step]; n = n - T[i] * (n @ T[i]); N[i] = n / np.linalg.norm(n)
    return T, N, np.cross(T, N)

def lathe(name, profile, mat, segs=48):
    verts, faces = [], []
    for r, h in profile:
        verts += [(r * math.cos(k / segs * 6.2832), r * math.sin(k / segs * 6.2832), h) for k in range(segs)]
    for i in range(len(profile) - 1):
        for k in range(segs):
            a, b = i * segs + k, i * segs + (k + 1) % segs
            faces.append((a, b, b + segs, a + segs))
    return geo.mesh_from(name, verts, faces, mat)

def rung_mesh(name, m1, m2):
    """Một bậc: hai nửa hai màu (cặp base), dài 1 theo trục X."""
    bm = bmesh.new()
    for i, x in enumerate((-.255, .255)):
        res = bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=1, radius2=1, depth=.49,
                                    matrix=Matrix.Translation((x, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Y"))
        for f in {f for v in res["verts"] for f in v.link_faces}: f.material_index = i
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(m1); me.materials.append(m2)
    return me

class DNA:
    def __init__(self):
        back = lib.solid("bk", "06603a", "22d878", "d8ffe4", "8affb8", .96)
        hot = lib.solid("bkh", "2a7a74", "8fdccc", "f4fffc", "c8fff0", .86)
        self.strands = [lib.curve(f"s{i}", [back, hot], .3, 3) for i in range(2)]
        r1 = lib.solid("r1", "0a5a70", "25b8c8", "d0ffff", "80f0ff", .9)
        r2 = lib.solid("r2", "4a6a10", "b8e040", "f8ffd0", "e0ff90", .9)
        w1 = lib.solid("w1", "2a6a80", "80ccd8", "f0ffff", "b0f0ff", .82)
        self.rmesh = [rung_mesh("rung", r1, r2), rung_mesh("runghot", w1, w1)]
        self.rungs = [lib.link(bpy.data.objects.new(f"rg{i}", self.rmesh[0])) for i in range(720)]
        body = lib.solid("spool", "17063e", "45189c", "a070ff", "9a6cff", .95)
        lip = lib.solid("lip", "240a5c", "6a2cd0", "d0b0ff", "c49aff", 1.0)
        rot = AXIS.to_track_quat("Z", "Y")
        for k, c in enumerate(SPOOLS):
            o = lathe(f"core{k}", [(0, -3.5), (2.6, -3.5), (2.95, -3.0), (2.55, -1.5), (2.45, 0), (2.55, 1.5), (2.95, 3.0),
                                   (2.6, 3.5), (0, 3.5)], body)
            o.location = c; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = rot
            for sgn in (-1, 1):
                d = lathe(f"lip{k}{sgn}", [(0, 3.35), (3.5, 3.4), (4.0, 3.75), (3.5, 4.15), (0, 4.3)], lip)
                d.location = c; d.rotation_mode = "QUATERNION"
                d.rotation_quaternion = rot if sgn > 0 else (-AXIS).to_track_quat("Z", "Y")
        glassy = lib.matsm.shell("reader", "ffc830", power=1.5, k=.85, fill=.16, spec=.9)
        self.reader = geo.sphere("reader", (0, 0, 0), 1.65, glassy, 5)
        h = geo.sphere("readerh", (0, 0, 0), 1.9, mats.glow("readerh", "ffd860", .16, soft=2.4), 4); h.parent = self.reader
        self.genehalo = lib.curve("genehalo", [mats.glow("gh", "80ffe0", .035, soft=2.4)], 2.0, 3)
        r = random.Random(6); dot = mats.glow("dd", "a8ffd0", .7)
        for i in range(160):
            geo.sphere(f"p{i}", (r.uniform(-22, 22), r.uniform(5, 40), r.uniform(-50, 40)), r.uniform(.05, .2), dot, 1)
        self.cam = lib.Cam()
        self.check()

    def check(self):
        """Kiểm bằng toán chiều xoắn: độ xoắn (r' x r'').r''' > 0 là xoắn phải."""
        s = np.arange(0, 20, .1); Q = np.stack([0 * s, 0 * s, -s], 1); T, N, B = frames_of(Q, 0); th = 2 * np.pi * s / HP
        h = Q + HR * (N * np.cos(th)[:, None] + B * np.sin(th)[:, None])
        d1 = np.gradient(h, axis=0); d2 = np.gradient(d1, axis=0); d3 = np.gradient(d2, axis=0)
        tor = np.median(np.einsum("ij,ij->i", np.cross(d1, d2), d3)[3:-3])
        w = np.array([tuple(p) for p in wrap(Vector((0, 0, 0)))])
        d1 = np.gradient(w, axis=0); d2 = np.gradient(d1, axis=0); d3 = np.gradient(d2, axis=0)
        tw = np.median(np.einsum("ij,ij->i", np.cross(d1, d2), d3)[3:-3])
        print(f"KIỂM xoắn kép {'PHẢI' if tor > 0 else 'TRÁI'}; đường quấn quanh ống {'TRÁI' if tw < 0 else 'PHẢI'}")
        assert tor > 0 and tw < 0

    def apply(self, t):
        early = t < (tl.COIL + tl.NEED) / 2
        P = WRAPPED.copy()
        if early:
            for k, (a, b) in enumerate(((.55, 1.9), (-.2, .95), (1.0, 2.5), (1.5, 3.0))):
                w = tl.ramp(t, tl.FIRST + a, tl.FIRST + b)
                if w >= 1: continue
                ii = np.where(LAB == k)[0]; lo = max(0, ii[0] - 60); hi = min(len(P), ii[-1] + 60)
                m = np.arange(lo, hi)
                near = np.clip(np.minimum(m - lo, hi - 1 - m) / 60, 0, 1); near = near * near * (3 - 2 * near)
                # quấn dần từ đầu vào tới đầu ra
                prog = np.clip(w * 1.7 - .7 * np.clip((m - ii[0]) / len(ii), 0, 1), 0, 1)
                prog = prog * prog * (3 - 2 * prog)
                P[m] = WRAPPED[m] * (1 - (1 - prog) * near)[:, None] + STRAIGHT[m] * ((1 - prog) * near)[:, None]
        open_ = 0.0 if early else tl.ramp(t, tl.UNWIND - .1, tl.UNWIND + .9)
        lit = 0.0 if early else tl.ramp(t, tl.NEED + .85, tl.UNWIND + .15)
        if open_ > 0:
            sway = np.sin(np.linspace(0, math.pi, len(GENE))) * open_
            P[GENE] = P[GENE] * (1 - open_) + LOOP * open_ + np.outer(sway, (.35 * math.sin(t * 3), 0, .3 * math.cos(t * 2.3)))
        P = keep_out(P, 3.9)       # áp ở MỌI khung để không nhảy hình khi bật/tắt
        anchor = int(np.where(LAB == 1)[0][0])
        Q, s, idx = resample(P, anchor)
        a = int(np.argmin(np.abs(s)))
        T, N, B = frames_of(Q, a)
        hotm = (lit > .5) & np.isin(idx, GENE[2:-2])
        th = 2 * np.pi * s / HP + t * 1.1
        pos = []
        for k, off in enumerate((0.0, 2.6)):
            h = Q + HR * (N * np.cos(th + off)[:, None] + B * np.sin(th + off)[:, None]); pos.append(h)
            parts = []
            if hotm.any():
                i0, i1 = np.where(hotm)[0][[0, -1]]
                for lo, hi, mi in ((0, i0 + 1, 0), (i0, i1 + 1, 1), (i1, len(h), 0)): parts.append((h[lo:hi], None, mi))
            else: parts = [(h, None, 0)]
            lib.set_splines(self.strands[k], parts)
        n = 0
        for i in range(1, len(Q) - 1, 3):
            if n >= len(self.rungs): break
            p, q = Vector(pos[0][i]), Vector(pos[1][i]); d = q - p
            o = self.rungs[n]; n += 1; o.hide_render = False
            o.data = self.rmesh[1 if hotm[i] else 0]
            o.location = (p + q) / 2; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = d.to_track_quat("X", "Z")
            o.scale = (d.length, .2, .2)
        for o in self.rungs[n:]: o.hide_render = True
        self.genehalo.hide_render = not hotm.any()
        if hotm.any():
            g = Q[hotm]; tp = np.minimum(1, np.minimum(np.arange(len(g)), np.arange(len(g))[::-1]) / 14)
            lib.set_splines(self.genehalo, [(g, .2 + .8 * tp, 0)])
        go = tl.ramp(t, tl.READS - .75, tl.STRANGE - .15)
        vis = tl.ramp(t, tl.READS - 1.0, tl.READS - .65) if not early else 0.0
        self.reader.hide_render = vis <= .01
        for c in self.reader.children: c.hide_render = vis <= .01
        g = P[GENE]; j = (len(g) - 1) * (.16 + .5 * go); i = int(j)
        self.reader.location = Vector(g[i]).lerp(Vector(g[min(i + 1, len(g) - 1)]), j - i)
        self.reader.scale = (vis,) * 3
        if early:   # quấn ống chỉ
            h = tl.track(t, [(tl.FIRST - .3, 27), (tl.SPOOLS, 33), (tl.SPOOLS + 1.3, 40), (tl.COIL + .2, 66)], log=True)
            x = tl.track(t, [(tl.FIRST - .3, -1.2), (tl.SPOOLS + 1.3, .2)])
            z = tl.track(t, [(tl.FIRST - .3, 1.5), (tl.SPOOLS, 3.0), (tl.SPOOLS + 1.3, -2), (tl.COIL + .2, -5)])
            az = tl.track(t, [(tl.FIRST - .3, -14), (tl.COIL, 8)])
        else:
            h = tl.track(t, [(tl.NEED - .3, 46), (tl.UNWIND + .5, 39.5), (tl.STRANGE, 38)], log=True)
            x = tl.track(t, [(tl.NEED - .3, -.5), (tl.UNWIND + .5, 1.0)]); z = 1.6
            az = tl.track(t, [(tl.NEED - .3, -8), (tl.STRANGE, 6)])
        self.cam.look(x, z, h, az=az, el=4)
