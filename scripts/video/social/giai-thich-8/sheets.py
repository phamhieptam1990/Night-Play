"""Tấm cơ nông (ngực lớn, thang, delta): viền vẽ theo giải phẫu, áp sát ngay dưới da nên trơn, không rách; mép tan dần."""
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

NU, NV = 64, 90

def poly(pts, t):
    """Điểm trên đường cong Catmull-Rom qua các mốc, t 0..1."""
    p = np.array([pts[0]] + list(pts) + [pts[-1]], float); n = len(pts) - 1
    i = min(n - 1, int(t * n)); f = t * n - i
    a, b, c, d = p[i:i + 4]
    return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)

# A: mép nguyên ủy (x, z), B: mép bám tận; cùng tham số v từ trên xuống (hoặc từ trước ra sau)
SHAPES = {
    "pec": dict(A=[(.105, 1.352), (.030, 1.348), (.008, 1.295), (.010, 1.225), (.048, 1.190), (.100, 1.188)],
                B=[(.162, 1.326), (.180, 1.300), (.187, 1.275), (.186, 1.254), (.176, 1.232), (.150, 1.208)], ray="front"),
    "trap": dict(A=[(.002, 1.445), (.002, 1.385), (.002, 1.310), (.002, 1.240), (.002, 1.150)],
                 B=[(.030, 1.428), (.085, 1.378), (.172, 1.345), (.085, 1.300), (.022, 1.185)], ray="back"),
    "delt": dict(A=[(.125, -.14, 1.338), (.170, -.125, 1.362), (.195, -.072, 1.368), (.170, -.015, 1.352), (.112, .02, 1.322)],
                 B=[(.222, -.098, 1.180), (.232, -.088, 1.160), (.236, -.072, 1.150), (.232, -.056, 1.162), (.220, -.044, 1.185)],
                 ray="radial"),
}

def build(name, sk, make, attr):
    tree = BVHTree.FromPolygons([v.co for v in sk.data.vertices], [p.vertices for p in sk.data.polygons])
    S = SHAPES[name]; kind = S["ray"]
    verts = np.zeros((NV, NU, 3)); fib = np.zeros((NV * NU, 3)); us = np.zeros(NV * NU); soft = np.zeros(NV * NU)
    for j in range(NV):
        v = j / (NV - 1); a, b = poly(S["A"], v), poly(S["B"], v)
        for i in range(NU):
            u = i / (NU - 1); p = a + (b - a) * u
            deep = .0125 - .004 * np.sin(np.pi * u) * np.sin(np.pi * v)      # bụng cơ phồng nhẹ
            if kind == "radial":
                p = p + np.array((.010 * np.sin(np.pi * u), (p[1] + .072) * .25 * np.sin(np.pi * u), 0))
                axis = Vector((.158, -.072, min(float(p[2]) - .012, 1.285)))
                d = (Vector(p) - axis).normalized(); hit = tree.ray_cast(axis + d * .10, -d, .11)[0]
                if hit is None or (hit - Vector(p)).length > .045: hit = tree.find_nearest(Vector(p))[0]
                q = hit - d * deep
            else:
                x, z = float(p[0]), float(p[1]); s = -1.0 if kind == "front" else 1.0
                hit = tree.ray_cast(Vector((x, .4 * s, z)), Vector((0, -s, 0)))[0]
                q = Vector((x, (hit.y - s * deep) if hit else -.04, z))
            k = j * NU + i; verts[j, i] = q; fib[k] = (u * 3.0, v * 85, 0); us[k] = u
            e = min(u / .10, (1 - u) / .14, v / .10, (1 - v) / .12, 1.0); soft[k] = max(0.0, e) ** 1.0
    for _ in range(40):                                                     # là phẳng gợn do bắn tia
        verts[1:-1, 1:-1] = (verts[:-2, 1:-1] + verts[2:, 1:-1] + verts[1:-1, :-2] + verts[1:-1, 2:]) / 4
    half = verts.reshape(-1, 3); n = len(half)
    faces = [(j * NU + i, j * NU + i + 1, j * NU + i + NU + 1, j * NU + i + NU) for j in range(NV - 1) for i in range(NU - 1)]
    a, b, c = (Vector(half[faces[len(faces) // 2][k]]) for k in (0, 1, 2))
    mid = (a + b + c) / 3; out = mid - Vector((0, -.072, mid.z))
    if (b - a).cross(c - a).dot(out) < 0: faces = [f[::-1] for f in faces]
    both = np.concatenate([half, half * (-1, 1, 1)])
    o = make("mus_" + name, both, faces + [tuple(i + n for i in f[::-1]) for f in faces])
    attr(o, "fib", np.concatenate([fib, fib + (7.3, 0, 0)]), "FLOAT_VECTOR")
    attr(o, "u", np.concatenate([us, us])); attr(o, "soft", np.concatenate([soft, soft]))
    attr(o, "part", np.concatenate([np.zeros(n), np.ones(n)]))
    return o
