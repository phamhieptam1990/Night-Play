"""Hình sợi fibrin trong toạ độ cục đông (sâu d, cung ngang a, dọc b): sợi cong, dày mỏng khác nhau, chia nhánh, neo mép hở."""
import math, random
from mathutils import Vector
import geo, vessel

N = 48
MAINS = 27

def rim_anchor(k):
    """Đầu neo nằm trong bề dày thành mạch quanh chỗ hở."""
    return Vector((.1, max(-1.95, math.cos(k) * vessel.R0 * vessel.GAP_HA * 1.7), math.sin(k) * vessel.GAP_HZ * 1.9))

def core_point(r):
    """Đầu sợi chui vào giữa nút tiểu cầu."""
    while True:
        a, b = r.uniform(-1.6, 1.6), r.uniform(-1.25, 1.25)
        if (a / 1.6) ** 2 + (b / 1.25) ** 2 < 1: return Vector((-r.uniform(.3, .7), a, b))

def hug(m, lift, r):
    """Vắt điểm lên mặt nút đang quay về máy: (ngang màn s, dọc b) lấy từ sợi, độ nổi h theo mặt vòm.
    Hướng ngang màn = (0.87 sâu, -0.5 cung); hướng về máy = (-0.5 sâu, -0.87 cung)."""
    s = (.87 * m.x - .5 * m.y) / 1.25 + r.uniform(-.25, .25); z = m.z / 1.35; k = math.hypot(s, z)
    if k > .97: s, z, k = s * .97 / k, z * .97 / k, .97
    s *= 2.0; h = (.35 + 1.75 * math.sqrt(1 - k * k)) * lift
    return Vector((min(.1, .87 * s - .5 * h - .2), -.5 * s - .87 * h, z * 1.85))

def wavy(ctrl, r, amp):
    pts = geo.Path(ctrl); p1, p2 = r.uniform(0, 6.28), r.uniform(0, 6.28)
    f1, f2 = r.uniform(1.5, 3.2), r.uniform(3.5, 6.0)
    side = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
    out = []
    for i in range(N):
        u = i / (N - 1); p, _, n1, n2 = pts.at(u); env = math.sin(math.pi * u) ** .5
        p = p + (n1 * math.sin(f1 * 6.28 * u + p1) + side * .6 * math.sin(f2 * 6.28 * u + p2)) * amp * env
        p.x = min(p.x, .12)
        out.append(p)
    return out

def build(held=(), seed=29):
    """Trả về danh sách sợi: pts, rad, start (0..1), dur, anchor (đầu neo vào thành)."""
    r = random.Random(seed); fibers = []; mains = MAINS
    for i in range(mains):
        rim0 = i % 5 < 3
        a = rim_anchor(i * 2.399 + r.uniform(-.2, .2)) if rim0 else core_point(r)
        rim1 = i % 4 == 0
        for _ in range(60):
            b = rim_anchor(r.uniform(0, 6.28)) if rim1 else core_point(r)
            if (b - a).length > 1.7: break
        lift = 1.0 if i % 3 else .72  # ôm mặt nút / lớp luồn vào trong
        ctrl = [a]
        for u in (.25, .5, .75):
            m = a.lerp(b, u) + Vector((0, r.uniform(-1.0, 1.0), r.uniform(-.85, .85)))
            ctrl.append(hug(m, lift * r.uniform(.94, 1.08), r))
        ctrl.append(b)
        w = r.choice((.012, .015, .019, .024, .036))
        fibers.append(dict(pts=wavy(ctrl, r, r.uniform(.04, .1)), rad=w, start=r.random() * .5, dur=r.uniform(.3, .45)))
    for i in range(26):  # nhánh: mọc ra từ thân khi thân đã tới đó, đầu kia cắm vào nút
        p = fibers[i % mains]; k = r.randrange(N // 5, N - N // 5); a = p["pts"][k]
        for _ in range(60):
            b = core_point(r)
            if .6 < (b - a).length < 1.9: break
        m = a.lerp(b, .5) + Vector((-r.uniform(.45, .8), r.uniform(-.3, .3), r.uniform(-.3, .3)))
        fibers.append(dict(pts=wavy([a, m, b], r, .05), rad=min(p["rad"] * .65, r.uniform(.009, .015)),
                           start=p["start"] + p["dur"] * k / (N - 1), dur=.2, parent=(i % mains, k)))
    cam, side = Vector((-.5, -.87, 0)), Vector((.87, -.5, 0))  # hướng về máy, hướng ngang màn
    for n, slot in enumerate(held):  # vài sợi vắt qua mặt trước hồng cầu bị giữ
        for j in range(3):
            tilt = r.uniform(-.6, .6) + j * 2.1
            across = side * math.cos(tilt) + Vector((0, 0, 1)) * math.sin(tilt)
            c = Vector(slot) + cam * .45 + Vector((0, 0, 1)) * r.uniform(-.15, .15)
            ctrl = [core_point(r), c - across * .62 - cam * .15, c, c + across * .62 - cam * .15, core_point(r)]
            fibers.append(dict(pts=wavy(ctrl, r, .02), rad=r.uniform(.016, .026), start=.6 + .05 * j + .03 * n, dur=.35))
    return fibers
