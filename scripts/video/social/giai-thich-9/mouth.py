"""Khoang miệng nhìn từ cửa miệng (đơn vị cm, -Y ra ngoài mặt): vách, hai nếp vòm, lưỡi gà, lưỡi, răng, amidan hai bên."""
import paths, bpy, math, random
from mathutils import Vector, noise
import kit, mats
from kit import V

ZC = -1.7                                   # tâm miệng so với khe môi lúc khép
def P(x, y, z): return Vector((x, y, z + ZC))
FOG = (4.0, 11.5)
TONSIL = {-1: (-1.92, 6.55, -.20), 1: (1.92, 6.55, -.20)}
def stone_pos(side): return P(*TONSIL[side]) + Vector((-side * .50, -.68, .02))

def materials():
    m = {}
    m["wall"] = kit.tissue("wall", "160c30", "4c2560", "8a4f8e", "78aef0", rimk=.45, fog=FOG, mottle=1.3, spec=.18)
    m["arch"] = kit.tissue("arch", "26103c", "74336c", "bc6c94", "a8d8ff", rimk=.62, fog=(5.0, 12.5), mottle=1.6)
    m["veil"] = m["arch"].copy(); m["veil"].use_backface_culling = False
    m["tonsil"] = kit.tissue("tonsil", "3a1446", "92407a", "d884a4", "c8e4ff", rimk=.55, pit="14061e", mottle=2.2, spec=.45)
    m["tongue"] = kit.tissue("tongue", "1e0e38", "6e2e66", "b8648e", "8cc4ff", rimk=.55, fog=FOG, mottle=4.5, spec=.3)
    m["gum"] = kit.tissue("gum", "241040", "6a3470", "a86494", "a8d8ff", rimk=.6)
    m["tooth"] = kit.tissue("tooth", "52689a", "c4d4ec", "f6fbff", "9fd8ff", rimk=.55, spec=.7, fog=(2.0, 11.0), fogc="1a2450")
    m["throat"] = kit.tissue("throat", "160c30", "2a1648", "3c2260", "33508c", rimk=.35, spec=0.0)
    return m

def cavity(col, m):
    """Vách miệng: các vòng bầu dục từ sau môi vào tới thành sau họng, mặt quay vào trong."""
    prof = [(.9, 3.0, 2.25), (2.0, 3.45, 2.5), (3.4, 3.6, 2.7), (5.0, 3.5, 2.75), (6.6, 3.2, 2.85), (8.0, 2.75, 2.8),
            (9.0, 2.1, 2.45), (9.5, 1.1, 1.4)]
    rings = []
    for y, a, b in prof:
        r = []
        for k in range(64):
            t = k / 64 * 6.2832; c, s = math.cos(t), math.sin(t)
            p = P(a * c, y, b * s + .1)
            if s > 0: p.z += .10 * math.cos(c * 9) * max(0, 1 - y / 6) * s           # gờ vòm miệng
            r.append(p)
        rings.append(r)
    kit.loft("cavity", rings, m["wall"], col, sub=1)
    end = rings[-1]; c = P(0, 9.7, 0)
    kit.mesh("cap", end + [c], [(k, (k + 1) % 64, 64) for k in range(64)], m["throat"], col)

def isthmus(col, m):
    """Hai nếp vòm: rèm thịt có lỗ hình vòm, mép bo tròn; nếp sau nhỏ hơn."""
    def curve(u, w, top, y):           # u: -1 (chân trái) .. 0 (đỉnh) .. 1 (chân phải)
        x = w * math.sin(u * math.pi / 2) * (1 + .10 * math.sin(abs(u) * math.pi))
        z = -2.0 + (top + 2.0) * math.cos(u * math.pi / 2) ** .62
        return x, y, z
    for name, y, w, top, r in (("front", 5.95, 2.72, 1.72, .26), ("back", 7.55, 1.75, 1.35, .24)):
        inner = [P(*curve(i / 40 * 2 - 1, w, top, y)) for i in range(41)]
        outer = []
        for i in range(41):
            u = i / 40 * 2 - 1; t = math.pi / 2 - u * 1.95
            outer.append(P(4.0 * math.cos(math.pi - t) if False else 3.9 * math.sin(u * 1.95), y + .55, 3.2 * math.cos(u * 1.95) - .2))
        mid = [a.lerp(b, .45) + Vector((0, -.30, 0)) for a, b in zip(inner, outer)]
        verts = inner + mid + outer; n = 41; faces = []
        for row in range(2):
            for k in range(n - 1):
                a = row * n + k
                faces.append((a, a + 1, a + n + 1, a + n))
        kit.mesh("veil_" + name, verts, faces, m["veil"], col, sub=2)
        kit.tube("pillar_" + name, inner, lambda u, r=r: r * (1 + .35 * abs(2 * u - 1) ** 2), m["arch"], col, per=3)

def uvula(col, m):
    pts = [P(0, 6.0, 1.95), P(0, 5.70, 1.15), P(0, 5.50, .45), P(0, 5.50, -.02)]
    def rad(u):
        if u < .62: return .30 - .12 * min(1, u / .62)
        if u < .84: return .18 + .09 * (u - .62) / .22
        return .27 * math.sqrt(max(.05, 1 - ((u - .84) / .16) ** 2))
    kit.tube("uvula", pts, rad, m["arch"], col, per=14, segs=20)

def tongue(col, m):
    """Lưỡi: đầu bo sau răng dưới, lưng cao, rãnh giữa, chúc xuống về phía họng."""
    keys = [(1.55, .35, .12, -2.12), (1.9, 1.35, .42, -1.93), (2.7, 2.05, .66, -1.70), (3.8, 2.38, .82, -1.55),
            (5.0, 2.40, .90, -1.62), (6.2, 2.10, .86, -2.02), (7.4, 1.60, .75, -2.55), (8.6, 1.0, .5, -2.9)]
    rings = []
    for y, w, h, top in keys:
        r = []
        for k in range(48):
            t = k / 48 * 6.2832; c, s = math.cos(t), math.sin(t)
            x = w * math.copysign(abs(c) ** .8, c)
            z = top - h + h * math.copysign(abs(s) ** .7, s)
            if s > 0:
                z -= .20 * math.exp(-(x / .24) ** 2) * min(1, (y - 1.5) / 1.2) * s
                z += .025 * noise.noise(Vector((x * 4, y * 4, 0)))
            r.append(P(x, y, z + .55 * min(1, max(0, (y - 1.5) / 1.3))))
        rings.append(r)
    kit.loft("tongue", rings, m["tongue"], col, flip=True, cap=True, sub=2)

def tooth(name, col, m, center, ang, w, h, d, upper, canine=False):
    """Răng: hộp bo, thân thu về nướu; canine hơi nhọn."""
    rings = []; n = 24
    prof = [(0.0, .72), (.18, .84), (.55, 1.0), (.82, .97), (.94, .80), (1.0, .42)]
    for f, k in prof:
        r = []
        for i in range(n):
            t = i / n * 6.2832; c, s = math.cos(t), math.sin(t)
            x = w / 2 * k * math.copysign(abs(c) ** .55, c); y = d / 2 * math.copysign(abs(s) ** .6, s) * (1 - .45 * f)
            z = h * f + (h * .16 * (1 - abs(c)) * (f > .8) if canine else 0)
            ca, sa = math.cos(ang), math.sin(ang)
            r.append(Vector((center.x + x * ca - y * sa, center.y + x * sa + y * ca, center.z + (-z if upper else z))))
        rings.append(r)
    kit.loft(name, rings, m["tooth"], col, flip=upper, cap=True, sub=1)

def arch_point(a, grow=0.0, back=0.0):
    return (2.88 + grow) * math.sin(a), 1.15 + back + (3.9 - back * .6 + grow) * (1 - math.cos(a))

def teeth(col, m):
    widths = [.72, .62, .66, .60, .66, .82, .84]                     # từ giữa ra hai bên
    for upper in (True, False):
        gz = 2.30 if upper else -2.28; scale = 1.0 if upper else .9
        for side in (-1, 1):
            a = 0.0
            for i, w in enumerate(widths):
                w *= scale
                def speed(a): return math.hypot(2.88 * math.cos(a), 3.9 * math.sin(a))
                da = w / speed(a); mid = a + da / 2; a += da * 1.02
                x, y = arch_point(side * mid, 0, 0 if upper else .75)
                ang = math.atan2(3.9 * math.sin(side * mid), 2.88 * math.cos(side * mid))
                h = (.96 if i < 2 else .94 if i == 2 else .74) * (1.0 if upper else .94)
                tooth(f"t{upper}{side}{i}", col, m, P(x, y, gz), ang, w * .96, h, .34 if i < 3 else .66, upper, i == 2)
        pts = [P(*arch_point(math.radians(d), .05, 0 if upper else .75), gz + (.10 if upper else -.10)) for d in range(-84, 85, 12)]
        kit.tube("gum", pts, .27, m["gum"], col, per=6)

def tonsil(side, col, m, seed, pits):
    """Amidan: khối sần, có hốc (thuộc tính 'pit'); hốc đầu tiên là hốc chứa sỏi."""
    c = P(*TONSIL[side]); me = kit.blob_mesh(f"tonsil{side}", 1.0, m["tonsil"], sub=6, bump=.10, freq=2.3,
                                              scale=(.92, .86, 1.34), seed=seed)
    big = (stone_pos(side) - c).normalized()
    dirs = [(big, .46, .50)] + [(Vector(d).normalized(), s, k) for d, s, k in pits]
    val = []
    for v in me.vertices:
        u = v.co.normalized(); p = 0.0; push = 0.0
        for d, size, depth in dirs:
            a = math.acos(max(-1, min(1, u.dot(d))))
            a *= 1 + .22 * noise.noise(u * 6 + Vector((seed, 0, 0)))
            k = math.exp(-(a / size) ** 4); push += depth * k; p = max(p, math.exp(-(a / (size * .82)) ** 4))
            push -= .10 * math.exp(-((a - size * 1.15) / (size * .3)) ** 2)            # gờ quanh miệng hốc
        v.co *= 1 - push; val.append(p * .92)
    a = me.attributes.new("pit", "FLOAT", "POINT"); a.data.foreach_set("value", val)
    me.update(); o = kit.inst(me.name, me, col, loc=c); return o

PITS = [((-.1, -.6, .75), .20, .20), ((-.5, -.55, -.6), .24, .24), ((.35, -.9, .3), .14, .16), ((-.9, -.2, .15), .18, .2),
        ((-.2, -.75, -.3), .11, .12)]

def build(col):
    m = materials(); cavity(col, m); isthmus(col, m); uvula(col, m); tongue(col, m); teeth(col, m)
    out = {"mats": m}
    for side, seed in ((-1, 1), (1, 4)):
        pits = [((x * -side if side > 0 else x, y, z), s, k) for (x, y, z), s, k in PITS]
        out["tonsil%d" % side] = tonsil(side, col, m, seed, pits)
        if side < 0: crypt_rim(side, col, m)
    return out

def crypt_rim(side, col, m):
    """Nếp mô sần ôm phía dưới viên sỏi (không khép vòng), cho thấy sỏi nằm trong hốc."""
    c = stone_pos(side); pts = []
    for i in range(13):
        a = math.radians(165 + 200 * i / 12); r = .66 * (1 + .22 * noise.noise(Vector((i * .9, 1.3, 0))))
        pts.append(c + Vector((r * math.cos(a), .12 + .10 * math.cos(a), r * 1.05 * math.sin(a) - .04)))
    rad = lambda u: (.05 + .17 * math.sin(math.pi * u)) * (1 + .30 * noise.noise(Vector((u * 11, 2.0, 0))))
    return kit.tube(f"rim{side}", pts, rad, m["tonsil"], col, per=6, segs=14)

def stone_mesh(name, mat, seed=2):
    return kit.blob_mesh(name, 1.0, mat, sub=5, bump=.20, freq=2.2, scale=(1.0, .9, 1.12), seed=seed)

def stone_mat(name="stone"):
    return kit.tissue(name, "6e5028", "c4a666", "ecd898", "fff4cc", rimk=.6, spec=.3, mottle=3.2)
