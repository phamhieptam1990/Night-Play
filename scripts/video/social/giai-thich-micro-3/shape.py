"""Hình học thuần Python (Blender và hậu kỳ dùng chung): nang lông, nốt phồng trên mặt da."""
import math

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def gauss(x): return math.exp(-x * x)

# đường sinh nang lông (bán kính, z) từ miệng lỗ xuống đáy
PROFILE = [(.34, .02), (.25, -.30), (.34, -.55), (.62, -.95), (.77, -1.40), (.70, -1.85), (.45, -2.15), (.18, -2.30), (0.0, -2.33)]

def _catmull(p0, p1, p2, p3, t):
    return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)

def _dense(n=12):
    P = [PROFILE[0]] + PROFILE + [PROFILE[-1]]; out = []
    for i in range(1, len(P) - 2):
        for k in range(n):
            out.append(tuple(_catmull(P[i - 1][j], P[i][j], P[i + 1][j], P[i + 2][j], k / n) for j in (0, 1)))
    out.append(PROFILE[-1]); return out

DENSE = _dense()
_L = [0.0]
for a, b in zip(DENSE, DENSE[1:]): _L.append(_L[-1] + math.dist(a, b))
LENGTH = _L[-1]

def at(u):
    """(r, z) tại phần u (0..1) chiều dài đường sinh."""
    s = max(0.0, min(1.0, u)) * LENGTH
    for i in range(1, len(_L)):
        if s <= _L[i]:
            k = (s - _L[i - 1]) / max(1e-9, _L[i] - _L[i - 1]); a, b = DENSE[i - 1], DENSE[i]
            return a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
    return DENSE[-1]

def radius(z):
    """Bán kính lòng nang tại độ sâu z."""
    if z >= PROFILE[0][1]: return PROFILE[0][0]
    for (r0, z0), (r1, z1) in zip(DENSE, DENSE[1:]):
        if z0 >= z >= z1: return r0 + (r1 - r0) * (z0 - z) / max(1e-9, z0 - z1)
    return 0.0

def warp(x, y, z, sq, deep):
    """Biến dạng khi bị ép: hai thành giữa bóp vào, đáy phình và lún xuống (lệch phải), thành vẫn liền."""
    k = 1 - .34 * sq * gauss((z + .80) / .55)
    w = ss((-1.15 - z) / 1.0)
    k *= 1 + .48 * deep * gauss((z + 2.02) / .36)
    w = ss((-1.20 - z) / .85)
    return x * k + .16 * deep * w, y * k, z - 1.0 * deep * w

# ---- nốt phồng: mặt da z = skin(x, y)
def dome(r, R=.82):
    return math.exp(-(r / R) ** 2.6 * 1.5)

def lift(x, y, bump, sq):
    """Độ nhô của da tại (x, y): nốt cao 'bump'; bị hai ngón ép thì hẹp theo x và trồi lên."""
    r = math.hypot(x * (1 + .35 * sq), y)
    return bump * dome(r) * (1 + .38 * sq)

def pinch(x, y, sq):
    """Da quanh nốt bị đẩy dồn vào theo trục x."""
    return x * (1 - .24 * sq * gauss((abs(x) - .65) / .65) * gauss(y / 1.3))
