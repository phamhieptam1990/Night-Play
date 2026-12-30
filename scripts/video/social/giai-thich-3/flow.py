"""Đẩy giãn tế bào trôi mỗi khung: không xuyên nhau, không xuyên nút, không ra khỏi thành mạch (tính từ đầu mỗi khung)."""
import math
from mathutils import Vector
import vessel

def confine(p, r, sq):
    z = p.z
    limit = vessel.radius(z, sq) - .12 - r * .85
    d = math.hypot(p.x, p.y)
    if d > limit: p.x *= limit / d; p.y *= limit / d
    xmax = 2.6 - 3.5 * math.exp(-(z / 3.4) ** 4)  # quanh chỗ nút: tế bào đi vòng bên trái
    if p.x > xmax: p.x = xmax

def relax(items, obstacles, sq, rounds=24):
    """items = [[vị trí, bán kính]] (sửa tại chỗ); obstacles = [(vị trí, bán kính)] đứng yên."""
    for p, r in items: confine(p, r, sq)
    for _ in range(rounds):
        order = sorted(items, key=lambda it: it[0].z)
        for i, (p, r) in enumerate(order):
            for q, rq in order[i + 1:]:
                if q.z - p.z > 1.6: break
                v = q - p; d = v.length; need = r + rq
                if .001 < d < need:
                    push = v * ((need - d) / d * .5); p -= push; q += push
            for c, rc in obstacles:
                v = p - c; d = v.length
                if .001 < d < r + rc: p += v * ((r + rc - d) / d)
        for p, r in items: confine(p, r, sq)
