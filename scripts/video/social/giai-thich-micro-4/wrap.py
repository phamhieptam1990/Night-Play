"""Khăn quấn dày kiểu chăn bông ôm đầu bé (cuộn mép cao phía gáy như chiếc nôi) và lớp tóc tơ xoáy ở đỉnh đầu."""
import paths, bpy, math, random
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import common, geo
from shape import ss

SEG = 144
ROLL = .0125                       # bán kính mép cuộn
OCC = -.74                         # hướng chẩm (rad) trong mặt ngang: phía sau gáy, về bên phải máy
# thân khăn: (z, tâm y, nửa rộng x, nửa dày y) tính từ tâm đầu
WRAP = ((-.052, .000, .064, .060), (-.078, .004, .085, .072), (-.108, .008, .098, .078), (-.146, .010, .095, .074),
        (-.182, .008, .080, .062), (-.215, .006, .066, .054), (-.270, .004, .058, .048), (-.320, .004, .048, .040))

def wrap_at(z):
    for (z0, *a), (z1, *b) in zip(WRAP, WRAP[1:]):
        if z0 >= z >= z1:
            k = (z0 - z) / (z0 - z1); return [p + (q - p) * k for p, q in zip(a, b)]
    return list(WRAP[-1 if z < WRAP[-1][0] else 0][1:])

def collar_ring(pts):
    """Đường tâm mép cuộn: sát quanh đầu, ngập chừng 38% đầu phía trước, cao hơn ở sau gáy."""
    tree = BVHTree.FromPolygons(pts[0], pts[1])
    lo, hi = min(v.z for v in pts[0]), max(v.z for v in pts[0])
    base = lo + (hi - lo) * .17
    ring = []
    for k in range(SEG):
        a = k / SEG * 6.2832
        z = base + (hi - lo) * .27 * max(0.0, math.cos(a - OCC)) ** 2
        d = Vector((math.cos(a), math.sin(a), 0))
        hit = tree.ray_cast(Vector((0, 0, z)) + d * .3, -d)[0]
        r = math.hypot(hit.x, hit.y) if hit else .02
        ring.append([max(r, .024) + ROLL * .55, z])
    for _ in range(60):                                   # tròn đều, không góc nhọn
        ring = [[(ring[k - 1][i] + ring[k][i] * 2 + ring[(k + 1) % SEG][i]) / 4 for i in (0, 1)] for k in range(SEG)]
    return [Vector((math.cos(k / SEG * 6.2832) * r, math.sin(k / SEG * 6.2832) * r, z)) for k, (r, z) in enumerate(ring)]

def mesh(name, verts, faces, mat):
    o = geo.mesh_from(name, verts, faces, mat, [1.0] * len(verts))
    o.data.update()
    return o

def swaddle(head_world, faces_head, mat, lean):
    """Mép cuộn + thân khăn liền nhau, toạ độ tính từ tâm đầu."""
    ring = collar_ring((head_world, faces_head))
    tube, faces = [], []
    S2 = 20
    for k, p in enumerate(ring):
        out = Vector((p.x, p.y, 0)).normalized()
        puff = 1 + .10 * math.sin(k / SEG * 6.2832 * 3 + 1.0)
        for j in range(S2):
            b = j / S2 * 6.2832
            tube.append(p + (out * math.cos(b) + Vector((0, 0, 1)) * math.sin(b)) * ROLL * puff)
    for k in range(SEG):
        for j in range(S2):
            a, b = k * S2 + j, ((k + 1) % SEG) * S2 + j
            c, d = ((k + 1) % SEG) * S2 + (j + 1) % S2, k * S2 + (j + 1) % S2
            faces.append((a, b, c, d))
    roll = mesh("roll", [tuple(v) for v in tube], faces, mat)
    R = 150; verts, faces = [], []
    top = [p + Vector((p.x, p.y, 0)).normalized() * ROLL * .65 + Vector((0, 0, -ROLL * .4)) for p in ring]
    for i in range(R):
        v = i / (R - 1); z = -.052 - .268 * v
        cy, rx, ry = wrap_at(z)
        blend = ss(v / .24)
        for k in range(SEG):
            a = k / SEG * 6.2832
            fold = 0.0
            for off, slope, amp in ((.17, .13, .095), (.40, -.15, .080), (.66, .11, .055)):   # nếp gập mềm
                d = v - off - slope * math.sin(a + off * 7)
                fold += amp * (ss((d + .13) / .13) if d < 0 else 1 - ss(d / .075))
            fold += .010 * math.sin(a * 3 + v * 15) * math.sin(math.pi * v)
            m = 1 + fold * ss(v / .15)
            q = lean @ Vector((math.cos(a) * rx * m, cy + math.sin(a) * ry * m, z))
            verts.append(tuple(top[k].lerp(q, blend)))
    for i in range(R - 1):
        for k in range(SEG):
            a, b = i * SEG + k, i * SEG + (k + 1) % SEG
            faces.append((a, a + SEG, b + SEG, b))
    body = mesh("wrap", verts, faces, mat)
    return [roll, body]

def hair(points, faces, mat, seed=9):
    """Tóc tơ mảnh, thưa, xoáy quanh một điểm ở đỉnh đầu (toạ độ tính từ tâm đầu)."""
    rng = random.Random(seed)
    tree = BVHTree.FromPolygons(points, faces)
    axis = Vector((.25, -.45, .86)).normalized()
    crown = tree.ray_cast(axis * .3, -axis)[0]
    e1 = axis.orthogonal().normalized(); e2 = axis.cross(e1)
    cu = bpy.data.curves.new("hair", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = .00019; cu.bevel_resolution = 1
    cu.materials.append(mat)
    made = 0
    while made < 520:
        ang, far = rng.uniform(0, 6.2832), rng.random() ** .75 * 1.05
        d = axis * math.cos(far) + (e1 * math.cos(ang) + e2 * math.sin(ang)) * math.sin(far)
        p = tree.ray_cast(d * .3, -d)[0]
        if p is None: continue
        length = rng.uniform(.007, .013) * (.7 + .5 * far)
        line = []
        for k in range(7):
            hit, n = tree.find_nearest(p)[:2]
            line.append(hit + n * (.0004 + .0016 * (k / 6) ** 1.6))
            away = (hit - crown); away -= n * away.dot(n)
            if away.length < 1e-6: away = n.orthogonal()
            away.normalize()
            flow = (away * .55 + n.cross(away) * .85).normalized()       # xoáy
            p = hit + flow * (length / 6)
        sp = cu.splines.new("POLY"); sp.points.add(6)
        sp.points.foreach_set("co", [c for q in line for c in (q.x, q.y, q.z, 1.0)])
        sp.points.foreach_set("radius", [1.0 - .85 * k / 6 for k in range(7)])
        made += 1
    o = bpy.data.objects.new("hair", cu); bpy.context.scene.collection.objects.link(o)
    return o
