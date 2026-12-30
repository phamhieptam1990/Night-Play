"""Đáy mắt TRÁI (mũi ở phía -X): đĩa thị lệch về phía mũi, cung mạch vòng trên và dưới, né hố trung tâm, tế bào cảm sáng."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, bl

R = .955
DISC_U, DISC_V, DISC_R = -17.0, 3.0, 5.6          # độ

def in_disc(u, v, k=1.12):
    return math.hypot((u - DISC_U) / .9, v - DISC_V) < DISC_R * k

def from_rim(path, k=1.14):
    """Bỏ phần nằm trong đĩa, nối điểm đầu vào đúng mép đĩa."""
    out = [p for p in path if not in_disc(*p, k)]
    if not out: return out
    u, v = out[0]
    d = math.hypot((u - DISC_U) / .9, v - DISC_V)
    return [(DISC_U + (u - DISC_U) / d * DISC_R * k, DISC_V + (v - DISC_V) / d * DISC_R * k)] + out

def on(u, v, r=R):
    """Toạ độ đáy mắt (độ): u ngang (+ về thái dương), v dọc -> điểm trên võng mạc."""
    u, v = math.radians(u), math.radians(v)
    return Vector((math.sin(u) * math.cos(v), math.cos(u) * math.cos(v), math.sin(v))) * r

def spline2(pts, n=14):
    p = [Vector((*x, 0)) for x in pts]; p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]; out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        for s in range(n):
            t = s / n
            q = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
            out.append((q.x, q.y))
    out.append((p[-2].x, p[-2].y)); return out

def vessel(path, w0, w1, mat, rr, wig=.5):
    pts, rad = [], []
    ph = rr.random() * 6
    for i, (u, v) in enumerate(path):
        k = i / max(1, len(path) - 1)
        du = wig * math.sin(i * .55 + ph) * min(1, i / 8); dv = wig * math.cos(i * .41 + ph) * min(1, i / 8)
        pts.append(on(u + du, v + dv, R - .012)); rad.append(w0 + (w1 - w0) * k)
    bl.curve(pts, 1.0, mat, rad)

def branches(trunk, w0, mat, rr, every, length, depth):
    for i in range(every, len(trunk) - 4, every):
        u, v = trunk[i]; a, b = trunk[i + 3]
        ang = math.atan2(b - v, a - u) + rr.choice((-1, 1)) * rr.uniform(.7, 1.25)
        path = [(u, v)]; x, y = u, v
        for s in range(int(length * (1 - .4 * i / len(trunk)))):
            ang += rr.uniform(-.32, .32); x += math.cos(ang) * 1.05; y += math.sin(ang) * 1.05
            if math.hypot(x, y) < 6.5 or in_disc(x, y, 1.16): break
            path.append((x, y))
        if len(path) < 4: continue
        k = w0 * (1 - .55 * i / len(trunk)) * .5
        vessel(path, k, .0014, mat, rr, .25)
        if depth: branches(path, k, mat, rr, 4, length * .55, depth - 1)

ARCS = [[(-17, 3.4), (-15, 13), (-7, 19), (3, 20), (13, 17), (23, 13), (34, 10), (44, 11)],
        [(-17, 2.6), (-14, -9), (-6, -17), (4, -19), (14, -16), (24, -13), (35, -9), (45, -11)],
        [(-18, 5), (-23, 14), (-33, 19), (-44, 24), (-56, 26)],
        [(-18, 1), (-24, -8), (-34, -13), (-46, -15), (-58, -20)],
        [(-18, 3), (-27, 4), (-38, 2), (-50, 6), (-60, 3)]]

def vessels(seed=4, gain=1.0):
    rr = random.Random(seed)
    art = bl.lit("art", "5a1028", "e0485a", "ffc4b0", "ff9a80", .95 * gain, .7)
    vein = bl.lit("vein", "30103c", "8a2a78", "e8a0d8", "c870c8", .85 * gain, .7)
    for i, arc in enumerate(ARCS):
        w = .0165 if i < 2 else .011
        for mat, off, k in ((art, 0.0, 1.0), (vein, 1.9, 1.25)):
            path = spline2([arc[0]] + [(u + off * (1 if j % 2 else .5), v + (off if v > 3 else -off) * .9) for j, (u, v)
                                       in enumerate(arc)][1:])
            path = from_rim(path, 1.14 if mat is art else 1.22)
            vessel(path, w * k, .002, mat, rr, .35)
            branches(path, w * k, mat, rr, 6 if i < 2 else 9, 13, 1)
    rim_twigs(art)

def rim_twigs(mat):
    """Vài mạch mảnh ôm quanh mép đĩa, không cắt qua."""
    for a0, a1, k in ((95, 195, 1.17), (262, 165, 1.24), (80, -20, 1.19), (278, 372, 1.26)):
        pts = []
        for i in range(25):
            a = math.radians(a0 + (a1 - a0) * i / 24); r = DISC_R * (k + .10 * (i / 24) ** 2 + .015 * math.sin(i * .9))
            pts.append(on(DISC_U + math.cos(a) * r * .9, DISC_V + math.sin(a) * r, R - .012))
        bl.curve(pts, 1.0, mat, [.0042 - .0030 * i / 24 for i in range(25)])

def disc():
    """Đĩa thị: một đĩa phẳng trơn, viền rõ; bên trong không có gì (không tế bào cảm sáng, không mạch)."""
    ring = lambda k, rad: [on(DISC_U + math.cos(a / 96 * 6.2832) * DISC_R * k * .9,
                              DISC_V + math.sin(a / 96 * 6.2832) * DISC_R * k, rad) for a in range(96)]
    steps = [1.0, .82, .6, .4, .2, .001]
    verts, faces = [], []
    for k in steps: verts += ring(k, R - .013)
    for i in range(len(steps) - 1):
        for a in range(96):
            p, q = i * 96 + a, i * 96 + (a + 1) % 96
            faces.append((p, q, q + 96, p + 96))
    geo.mesh_from("disc", verts, faces, bl.lit("discm", "b8864a", "dcb474", "ecc88c", "ffe0a0", .82, .35))
    bl.curve(ring(1.0, R - .017), .0052, mats.glow("discrim", "fff0c0", 1.05), closed=True)

def fibers(seed=9, gain=.20):
    """Sợi thần kinh mảnh từ khắp võng mạc chạy cong về đĩa thị, không cắt qua hố trung tâm."""
    rr = random.Random(seed); m = mats.glow("fib", "ffd9a0", gain)
    for i in range(130):
        a = i / 130 * 6.2832
        end = (DISC_U + math.cos(a) * rr.uniform(17, 40), DISC_V + math.sin(a) * rr.uniform(16, 34))
        start = (DISC_U + math.cos(a) * DISC_R * .95, DISC_V + math.sin(a) * DISC_R * 1.06)
        mid = [(start[0] + (end[0] - start[0]) * .5, start[1] + (end[1] - start[1]) * .5)]
        if math.cos(a) > .25:                          # phía thái dương: vòng cung quanh hố
            s = 1 if math.sin(a) >= 0 else -1
            mid = [(-9, s * (8 + 9 * abs(math.sin(a)))), (2, s * (10 + 10 * abs(math.sin(a))))]
            end = (14 + rr.uniform(-3, 12), s * (7 + 13 * abs(math.sin(a)) + rr.uniform(-2, 2)))
        path = spline2([start] + mid + [end], 10)
        bl.curve([on(u, v, R - .004) for u, v in path], .0016, m, [1 - .8 * k / len(path) for k in range(len(path))])

def fovea():
    """Hoàng điểm: quầng ấm mềm, giữa một chấm nhỏ (không vòng cứng)."""
    for r, k, col in ((9.0, .10, "ff9a50"), (4.0, .16, "ffc070"), (1.3, .9, "fff0c0")):
        geo.sphere("fov", on(0, 0, R + .004), math.radians(r) * R, mats.glow(f"fov{r}", col, k, soft=2.6),
                   sub=4, scale=(1, .12, 1))

def sensors(n=7600, seed=2, size=.0046, limit=62, gain=.62):
    """Chấm cảm sáng li ti khắp võng mạc, trừ đĩa thị."""
    rr = random.Random(seed)
    looks = [bl.mesh(f"sensor{i}", 2, 1.0, mats.glow(f"sensor{i}", c, gain * k))
             for i, (c, k) in enumerate((("8fd8ff", 1.0), ("8fd8ff", .55), ("d8f4ff", 1.25), ("b0a8ff", .5)))]
    g = (1 + 5 ** .5) / 2; i = 0; done = 0
    total = int(n / ((1 - math.cos(math.radians(limit))) / 2))
    for i in range(total):
        cz = 1 - 2 * (i + .5) / total
        if cz < math.cos(math.radians(limit)): break
        th = 6.2832 * i / g; sz = math.sqrt(1 - cz * cz)
        x, y, z = sz * math.cos(th), cz, sz * math.sin(th)
        u, v = math.degrees(math.atan2(x, y)), math.degrees(math.asin(z))
        if in_disc(u, v, 1.16): continue
        near = max(0.0, 1 - math.hypot(u, v) / 22)
        s = size * (1.0 - .38 * near) * rr.uniform(.7, 1.2)
        jit = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-1, 1))) * .0085
        bl.inst("s", rr.choice(looks), (Vector((x, y, z)) + jit).normalized() * (R + .002), s)

def nerve():
    """Dây thần kinh thị đi ra phía sau đĩa thị, chếch về phía mũi."""
    d = on(DISC_U, DISC_V, 1.0)
    path = [d * .99, d * 1.3, d * 1.6 + Vector((-.14, .02, -.02)), d * 1.85 + Vector((-.45, .05, -.08))]
    geo.tube("nerve", path, .125, mats.glass("nervem", "ffd9a0", power=1.5, k=.40, fill=.022), segs=28, n=80)
    rr = random.Random(6); m = mats.glow("nf", "ffd070", .55)
    for k in range(16):
        off = Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-1, 1))).normalized() * rr.uniform(.01, .085)
        geo.tube("nfib", [p + off for p in path], .0055, m, segs=6, n=60)
