"""Nửa amidan cắt mở: cùng mô hồng san hô ướt bóng với khung đầu; 7 hốc mở miệng ở mặt ngoài (phía họng, bên trái),
đâm vào trong, hơi phân nhánh, thon dần, đáy kín; phần đặc chỉ có vài nang tròn nhạt."""
import paths, bpy, math, random
import numpy as np
from mathutils import Vector, noise
import kit, timeline as tl

X0 = tl.XB
MAIN = [(-5.6, 4.9), (-3.7, 3.4), (-2.0, 2.5), (-.7, 1.0), (.0, -.6), (.75, -2.0)]
CRYPTS = [(MAIN, .72, .40),                                  # 6 hốc: miệng loe ở mặt ngoài, thon dần, đáy tròn kín
          ([(-1.6, 7.2), (-1.1, 5.4), (-.1, 4.5), (1.0, 4.4)], .66, .28),
          ([(-.75, 4.9), (-.4, 3.8), (.5, 3.0)], .30, .22),
          ([(-5.7, 1.9), (-3.9, 1.7), (-2.9, .9), (-2.7, -.1)], .66, .26),
          ([(-3.4, 1.3), (-2.5, 1.7), (-1.6, 1.55)], .28, .20),
          ([(-5.6, -1.2), (-3.8, -1.6), (-2.7, -2.6), (-2.1, -3.4)], .66, .26),
          ([(-4.4, -5.2), (-2.7, -5.0), (-1.1, -4.6), (.1, -4.1)], .64, .26),
          ([(-1.7, -4.75), (-.9, -5.6), (.1, -5.8)], .28, .20),
          ([(1.0, -7.3), (1.4, -5.8), (2.4, -4.7), (2.3, -3.6)], .54, .24)]
POCKET = (.95, -2.3, 1.30)
HALF = (4.35, 6.1)
PALETTE = ("3a1446", "92407a", "d884a4", "c8e4ff")          # đúng bộ màu amidan ở khung đầu

def outline(t):
    c, s = math.cos(t), math.sin(t)
    k = 1 + .040 * noise.noise(Vector((c * 2.3, s * 2.3, .7))) + .018 * noise.noise(Vector((c * 6, s * 6, 3.0)))
    return HALF[0] * k * math.copysign(abs(c) ** .9, c), HALF[1] * k * math.copysign(abs(s) ** .9, s)

_edge = np.array([outline(a) for a in np.linspace(0, 2 * math.pi, 720, endpoint=False)])
_ang = np.arctan2(_edge[:, 1], _edge[:, 0]); _o = np.argsort(_ang)
_ang, _rho = _ang[_o], np.hypot(_edge[:, 0], _edge[:, 1])[_o]
def rho(a): return np.interp(a, _ang, _rho, period=2 * math.pi)

def field(x, z):
    """-> (khoảng cách âm trong hốc, bán kính hốc tại đó); nối mềm giữa các đoạn."""
    best = np.full(x.shape, 9.0); rad = np.full(x.shape, .5); k = .16
    def merge(d, r):
        nonlocal best, rad
        h = np.clip(.5 + .5 * (best - d) / k, 0, 1)
        best = best * (1 - h) + d * h - k * h * (1 - h); rad = rad * (1 - h) + r * h
    for pts, r0, r1 in CRYPTS:
        p = np.array([tuple(v)[:2] for v in kit.smooth_path([(a, b, 0) for a, b in pts], 8)]); n = len(p)
        near = np.full(x.shape, 9.0); nr = np.full(x.shape, r0)
        for i in range(n - 1):
            a, b = p[i], p[i + 1]; d = b - a; L2 = float(d @ d) + 1e-9
            u = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / L2, 0, 1)
            r = r0 + (r1 - r0) * (i + u) / (n - 1)
            dist = np.hypot(x - a[0] - u * d[0], z - a[1] - u * d[1]) - r
            m = dist < near; near = np.where(m, dist, near); nr = np.where(m, r, nr)
        merge(near, nr)
    merge(np.hypot(x - POCKET[0], z - POCKET[1]) - POCKET[2], np.full(x.shape, POCKET[2]))
    return best, rad

def channel(x, z):
    """Độ lõm theo +Y, độ 'trong hốc' và gờ quanh miệng."""
    d, r = field(x, z)
    inside = np.clip(-d / (r * .95), 0, 1); s = inside * inside * (3 - 2 * inside)
    depth = 1.0 * r * (.35 * s + .65 * np.sqrt(np.clip(1 - (1 - inside) ** 2, 0, 1)))
    depth = depth * (1 - .8 * np.clip((np.hypot(x, z) / rho(np.arctan2(z, x)) - .86) / .12, 0, 1))
    lip = np.exp(-((d - .17) / .17) ** 4)
    return depth, np.clip(inside * 2.0, 0, 1), lip

def dome_y(x, z):
    """Y (cục bộ) của mặt cắt phẳng tại (x, z): vật nhỏ đặt trước mặt này thì không xuyên vách hốc."""
    s = min(1.0, math.hypot(x, z) / float(rho(math.atan2(z, x))))
    return -1.1 * max(0.0, 1 - s ** 2.4)

def surface_pits():
    """Lỗ trên mặt ngoài (giống lỗ ở khung đầu): (tâm 3D, bán kính)."""
    out = []
    for pts, r0, _ in CRYPTS:
        (ax, az), (bx, bz) = pts[0], pts[1]
        if math.hypot(ax, az) < 4.4: continue                   # nhánh phụ không mở ra ngoài
        for i in range(60):                                     # chỗ hốc đi qua mép
            u = i / 59; x, z = ax + (bx - ax) * u, az + (bz - az) * u
            if math.hypot(x, z) <= rho(math.atan2(z, x)): break
        out.append((Vector((x, .35, z)), r0 * 1.05))
    for t, y, r in ((2.75, 1.5, .62), (3.45, 1.4, .50), (2.3, 1.5, .48), (3.95, 1.1, .50), (3.1, 2.5, .40), (1.95, .9, .36)):
        px, pz = outline(t); out.append((Vector((px * .95, y, pz * .95)), r))
    return out

def displace(p, pits):
    """Đẩy một điểm bề mặt (toạ độ cục bộ) vào trong tại các lỗ; trả về (điểm, độ sẫm, gờ)."""
    pit = rim = push = 0.0
    for c, r in pits:
        d = (p - c).length
        if d > r * 2.2: continue
        d *= 1 + .18 * noise.noise(p * 3.0)
        k = math.exp(-(d / r) ** 2); pit = max(pit, math.exp(-(d / (r * .78)) ** 4))
        edge = math.exp(-((d - r * 1.12) / (r * .3)) ** 2); rim = max(rim, edge); push += r * (.42 * k - .08 * edge)
    q = Vector((p.x, 0, p.z))
    return p - q.normalized() * push if q.length > .01 else p, pit, rim

def build(col, face_mat, side_mat):
    pits = surface_pits(); step = .03
    xs = np.arange(-HALF[0] * 1.08, HALF[0] * 1.08, step); zs = np.arange(-HALF[1] * 1.07, HALF[1] * 1.07, step)
    x, z = np.meshgrid(xs, zs); r = np.hypot(x, z); a = np.arctan2(z, x); lim = rho(a)
    keep = r < lim
    k = np.where(r > lim, lim / np.maximum(r, 1e-6), 1.0); x, z = x * k, z * k; s = np.clip(r / lim, 0, 1)
    depth, pit, lip = channel(x, z)
    bumps = np.array([noise.noise(Vector((u * .9, v * .9, 5.0))) for u, v in zip(x.ravel(), z.ravel())]).reshape(x.shape)
    fine = np.array([noise.noise(Vector((u * 3.3, v * 3.3, 1.0))) for u, v in zip(x.ravel(), z.ravel())]).reshape(x.shape)
    rr = random.Random(9); fol = np.zeros_like(x); placed = []
    d0, _ = field(x, z)
    for _ in range(400):                                        # vài nang tròn nhạt ở phần đặc
        if len(placed) >= 11: break
        t = rr.random() * 6.283; m = math.sqrt(rr.random()) * .82; cx, cz = outline(t); cx *= m; cz *= m
        q = rr.uniform(.34, .52); dd, _r = field(np.array([cx]), np.array([cz]))
        if dd[0] < q + .2 or any((cx - px) ** 2 + (cz - pz) ** 2 < 2.6 for px, pz in placed): continue
        placed.append((cx, cz)); fol = np.maximum(fol, np.exp(-(((x - cx) ** 2 + (z - cz) ** 2) / q ** 2) ** 3))
    y = -1.1 * np.clip(1 - s ** 2.4, 0, 1) + depth - .06 * lip * (1 - s ** 6) + .07 * bumps + .015 * fine - .10 * fol
    nz, nx = x.shape; idx = -np.ones(x.shape, int); verts, va = [], {"pit": [], "fol": [], "lipv": []}
    cell = keep[:-1, :-1] | keep[1:, :-1] | keep[:-1, 1:] | keep[1:, 1:]
    faces = []
    for j, i in zip(*np.nonzero(cell)):
        ids = []
        for jj, ii in ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i)):
            if idx[jj, ii] < 0:
                p = Vector((float(x[jj, ii]), float(y[jj, ii]), float(z[jj, ii]))); e = 0.0; pp = 0.0
                if s[jj, ii] > .72: p, pp, e = displace(p, pits)
                idx[jj, ii] = len(verts); verts.append(p + Vector((X0, 0, 0)))
                va["pit"].append(max(float(pit[jj, ii]), pp)); va["fol"].append(float(fol[jj, ii]))
                va["lipv"].append(max(float(lip[jj, ii]) * (pit[jj, ii] < .1), e, tl.ramp(float(s[jj, ii]), .90, .96) * (pit[jj, ii] < .3)))
            ids.append(int(idx[jj, ii]))
        faces.append(tuple(ids))
    kit.mesh("cutface", verts, faces, face_mat, col, attrs=va)
    body(col, side_mat, pits)

def body(col, mat, pits):
    na, prof = 420, [(1.0, 0.0), (1.035, .5), (1.012, 1.4), (.91, 2.4), (.68, 3.2), (.34, 3.7), (.02, 3.85)]
    path = kit.smooth_path([(k, y, 0) for k, y in prof], 14)
    t = np.linspace(0, 2 * math.pi, na, endpoint=False); edge = np.array([outline(a) for a in t])
    depth, pit, lip = channel(edge[:, 0], edge[:, 1])
    rings, va = [], {"pit": [], "lipv": [], "fol": []}
    for j, q in enumerate(path):
        k, yy = q.x, q.y; fade = max(0.0, 1 - yy / 1.3) ** 1.5; ring = []
        for i in range(na):
            p = Vector((edge[i, 0] * k, yy + depth[i] * fade + .07 * noise.noise(Vector((edge[i, 0] * .9, edge[i, 1] * .9, 5.0))) * fade,
                        edge[i, 1] * k))
            p *= 1.0
            bump = .085 * noise.noise(p * 1.7) + .04 * noise.noise(p * 4.5)
            p = p + Vector((p.x, 0, p.z)).normalized() * bump * min(1.0, yy / .5)
            p, pp, e = displace(p, pits)
            ring.append(p + Vector((X0, 0, 0)))
            va["pit"].append(max(pp, float(pit[i]) * fade)); va["lipv"].append(e); va["fol"].append(0.0)
        rings.append(ring)
    kit.loft("cutbody", rings, mat, col, flip=True, attrs=va)

def materials():
    d, m, l, rim = PALETTE
    face = kit.tissue("cutface_m", "4e1c58", "a44c84", "e096b0", rim, rimk=.45, spec=.55, pit="3c0e48", mottle=2.2, lipk=.55,
                      spot="f0c0d4", lipc="ffdcec")
    side = kit.tissue("cutside_m", d, m, l, rim, rimk=.62, spec=.6, pit="300c3c", mottle=2.2, lipc="f0c8e0")
    return face, side
