"""Chuyển động Video 4: đường chạy có vận tốc rõ (Hermite), co giãn, máy quay. Thuần Python, đo được.
  python motion.py            -> bảng khoảng cách hai vai và vị trí trên khung"""
import json, math, os
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
LOOP = DUR - 1.35            # từ đây chồng mờ sang đoạn dẫn vào khung đầu (t - DUR)
CLOSE = 12.1                 # hai chân giả khép kín (im nửa giây)
MISS = (8.55, 10.66)         # hai lần vồ hụt
HIT = 11.28                  # vi khuẩn đâm vào vách ngõ cụt
R = 1.5                      # bán kính bạch cầu lúc nghỉ
GR, GL = .46, 2.1            # vi khuẩn: bán kính, chiều dài
BV = 4.8                     # tốc độ cộng thêm lúc rượt 4-8 s (nền trôi vụt)
B = BV * 3.9                 # tổng quãng cộng thêm; địa hình phía sau dời lên chừng này

# (t, x, z gốc, vx, vz) — z thật = z gốc + boost(t)
GERM = [(-2.0, -.9, -11.0, .3, 5.0), (0.0, 0.0, 0.0, .5, 7.2), (.9, .9, 5.2, .1, 4.2), (2.0, -.7, 9.6, -1.0, 3.2),
        (3.0, -.5, 12.3, .8, 2.3), (4.0, .8, 14.6, -2.0, 2.6), (4.9, -2.6, 16.8, 0, 2.6), (5.9, 2.8, 19.2, 0, 2.4),
        (7.05, -2.5, 22.0, 0, 2.6), (7.85, .6, 24.2, 1.0, 3.4), (8.35, -.1, 26.0, -.6, 3.6), (8.68, -1.55, 27.1, -4.6, 3.4),
        (9.0, -.62, 28.45, 2.0, 4.6), (9.42, .24, 31.3, .7, 7.2), (9.9, .9, 33.8, .9, 3.4), (10.3, 1.5, 35.6, 1.0, 3.2),
        (10.6, 1.8, 36.7, .2, 1.0), (10.8, 2.15, 38.5, .2, 1.0), (10.98, 2.05, 38.65, -1.0, .6), (11.28, -1.85, 40.35, -5.0, 4.2),
        (11.44, -1.15, 39.75, 2.4, -2.2), (11.66, -.9, 39.45, .3, -.5), (11.86, -1.05, 39.4, -.4, -.1),
        (12.05, -1.15, 39.45, 0, 0), (21.0, -1.15, 39.45, 0, 0)]
HUNT = [(1.2, -6.9, 5.2, 1.0, .6), (1.9, -5.6, 6.6, 1.7, .9), (2.55, -4.2, 7.35, 1.5, .5), (3.25, -3.0, 8.0, 2.4, 1.3),
        (4.0, -1.3, 10.0, 1.0, 3.6), (4.9, -1.9, 14.6, -.3, 3.6), (5.9, -.9, 15.4, 1.2, .8), (6.75, -.7, 18.35, -.6, 4.4),
        (7.35, -.75, 19.4, .6, 1.2), (7.85, .4, 20.9, .3, 3.6), (8.22, .45, 21.9, 0, 1.4), (8.58, .35, 25.3, .1, 9.5),
        (8.95, .7, 26.6, .5, 1.0), (9.4, .2, 28.4, -.5, 4.6), (9.8, .3, 30.9, .1, 3.0), (10.15, .3, 32.6, .2, 2.6),
        (10.55, .4, 33.1, .2, .8), (10.78, .45, 33.3, .2, .6), (11.0, .55, 33.6, .3, 1.2), (11.4, 1.2, 37.2, -2.0, 6.0),
        (11.75, 1.3, 37.9, -.6, .6), (12.2, 1.05, 38.15, -.4, .3), (13.0, -1.15, 39.45, -.3, .2), (14.0, -1.1, 39.4, 0, 0),
        (21.0, -.9, 39.1, 0, 0)]
# co giãn thân thợ săn (dài / nghỉ)
STRETCH = [(0, 1.1), (3.5, 1.1), (4.0, 1.2), (4.6, 1.6), (5.1, .8), (5.7, 1.0), (6.4, 1.75), (6.95, .86), (7.5, 1.3),
           (7.85, 1.3), (8.2, .76), (8.5, 1.85), (8.66, 1.6), (8.95, .84), (9.35, 1.3), (10.1, 1.15), (10.25, .8),
           (10.5, 1.5), (10.62, 1.4), (10.9, .75), (11.25, 1.5), (11.6, 1.05), (12.2, 1.0), (21, 1.0)]
# thợ săn lùi sâu (y) lúc bị bỏ xa -> nhỏ và xa
DEPTH = [(5.1, 0), (5.85, 5.0), (6.6, 0), (7.05, 0), (7.45, 2.0), (7.9, 0)]

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def path(keys, t):
    if t <= keys[0][0]:
        k = keys[0]; d = t - k[0]; return (k[1] + k[3] * d, k[2] + k[4] * d)
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            h = b[0] - a[0]; u = (t - a[0]) / h; u2, u3 = u * u, u * u * u
            f = (2 * u3 - 3 * u2 + 1, (u3 - 2 * u2 + u) * h, -2 * u3 + 3 * u2, (u3 - u2) * h)
            return tuple(f[0] * a[1 + c] + f[1] * a[3 + c] + f[2] * b[1 + c] + f[3] * b[3 + c] for c in (0, 1))
    return (keys[-1][1], keys[-1][2])

_DT = 1 / 240
_BOOST = [0.0]
for _i in range(int(14 / _DT)):
    _u = _i * _DT
    _s = max(0.0, min(1.0, (_u - 3.8) / .7)); _e = max(0.0, min(1.0, (_u - 7.7) / .7))
    _BOOST.append(_BOOST[-1] + BV * (_s * _s * (3 - 2 * _s) - _e * _e * (3 - 2 * _e)) * _DT)

def boost(t):
    x = max(0.0, min(t / _DT, len(_BOOST) - 2)); i = int(x)
    return _BOOST[i] + (_BOOST[i + 1] - _BOOST[i]) * (x - i)

def _base(keys, t): return path(keys, t)
def germ(t):
    x, z = path(GERM, t); return (x, z + boost(t))
def hunt(t):
    x, z = path(HUNT, t); return (x, z + boost(t))
def depth(t): return track(t, DEPTH)

def heading(fn, t):
    """Hướng mũi: theo vận tốc; lúc gần đứng yên giữ hướng cũ."""
    x = z = 0.0
    for i in range(14):
        a, b = fn(t - i * .03 - .02), fn(t - i * .03 + .02); w = .72 ** i
        x += (b[0] - a[0]) * w; z += (b[1] - a[1]) * w
    d = math.hypot(x, z)
    if d < .02: return heading(fn, t - .35) if t > -1 else (0.0, 1.0)
    return (x / d, z / d)

def speed(fn, t):
    a, b = fn(t - .03), fn(t + .03)
    return math.hypot(b[0] - a[0], b[1] - a[1]) / .06

# ---------- máy quay ----------
def _focus(t):
    g, h = path(GERM, t), path(HUNT, t)
    w = track(t, [(1.6, 0), (2.8, .5), (11.0, .5), (12.3, .3), (13.0, .3), (14.0, .5), (21, .5)])
    x = g[0] * (1 - w) + h[0] * w; z = g[1] * (1 - w) + h[1] * w
    z += track(t, [(0, 1.0), (1.6, 1.0), (2.8, 0), (13.8, 0), (16.0, -3.0), (21, -3.0)])
    x *= track(t, [(0, .6), (3.6, .6), (4.2, 0), (7.6, 0), (8.3, .6), (11.3, .6), (12.2, .9), (13.8, .9), (16.0, .3)])
    # mở màn: máy đi trước, vi khuẩn từ dưới lao vọt lên
    z += track(t, [(-1.4, 3.0), (0, 2.3), (.9, -.2), (1.7, 0), (21, 0)])
    # ngõ cụt: ghim máy để vách nằm trong khung
    k = ramp(t, 10.85, 11.2) * (1 - ramp(t, 12.3, 13.0))
    cx = -1.5 + 1.05 * ramp(t, 11.35, 11.8)          # vòng khép + thân nằm trọn trong khung
    return x + (cx - x) * k, z + (39.9 - z) * k

def camera(t):
    """(x, z đích, chiều cao khung tại mặt phẳng đích, nghiêng rad)."""
    sx = sz = sw = 0.0
    for i in range(-6, 7):
        w = math.exp(-(i / 3.6) ** 2); x, z = _focus(t + i * .06 - .15)
        sx += x * w; sz += z * w; sw += w
    x, z = sx / sw, sz / sw + boost(t)
    h = track(t, [(0, 13.5), (1.4, 13.5), (2.6, 17.0), (3.8, 16.0), (4.9, 15.0), (5.9, 18.0), (6.75, 15.0), (7.4, 16.5),
                  (8.6, 14.0), (9.3, 14.5), (10.4, 13.5), (10.75, 15.0), (11.9, 14.8), (12.5, 14.6), (13.2, 11.3), (13.5, 10.9),
                  (13.9, 13.0), (16.4, 30.0), (21, 33.0)])
    turn = heading(germ, t + .06)[0] - heading(germ, t - .2)[0]
    roll = -.055 * max(-1, min(1, turn)) * ramp(t, 7.6, 8.2) * (1 - ramp(t, 11.6, 12.2))
    for t0, amp in ((MISS[0], .13), (MISS[1], .15), (HIT, .16), (CLOSE, .09)):
        d = t - t0
        if 0 <= d < .45:
            k = amp * (1 - d / .45) ** 2
            x += k * math.sin(d * 61); z += k * math.cos(d * 47)
    return x, z, h, roll

def view(t):
    """(xoay ngang, ngước lên, tiêu cự): nhìn chéo từ sau lưng thợ săn rồi lướt ngang."""
    yaw = track(t, [(3.9, 0), (4.5, .22), (5.4, .2), (6.1, -.48), (6.6, -.3), (7.45, .46), (8.15, 0)])
    pitch = track(t, [(3.8, 0), (4.5, .72), (5.3, .72), (6.1, .16), (6.9, .25), (7.6, .12), (8.15, 0)])
    lens = track(t, [(3.8, 70), (4.5, 40), (7.6, 40), (8.3, 70)])
    return yaw, pitch, lens

def basis(t):
    """Vị trí máy + ba trục (phải, lên, tới) trong không gian Blender."""
    x, z, h, roll = camera(t); yaw, p, lens = view(t)
    f = (math.sin(yaw) * math.cos(p), math.cos(yaw) * math.cos(p), math.sin(p))
    d = h * lens / 36
    r = (math.cos(yaw), -math.sin(yaw), 0.0)
    u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    c, s = math.cos(roll), math.sin(roll)
    r, u = tuple(r[i] * c + u[i] * s for i in range(3)), tuple(u[i] * c - r[i] * s for i in range(3))
    return (x - f[0] * d, -f[1] * d, z - f[2] * d), r, u, f, lens

def project(p, t, y=0.0):
    """Điểm (x, z) ở độ sâu y -> pixel khung 1080x1920, kèm số pixel trên một đơn vị."""
    pos, r, u, f, lens = basis(t)
    v = (p[0] - pos[0], y - pos[1], p[1] - pos[2])
    dot = lambda a: sum(a[i] * v[i] for i in range(3))
    k = lens / 36 * 1920 / dot(f)
    return (540 + dot(r) * k, .40 * 1920 - dot(u) * k, k)

# ---------- địa hình (mặt phẳng y=0): tế bào (x, z, r), khe và thành mạch ----------
WALL_X, PORE_Z, PORE_H = -3.7, 7.4, .62
GATE = (.28, 30.95 + B, .60)          # khe giữa hai tế bào: x, z, nửa bề rộng
GATE_CELLS = [(-2.57, 30.9 + B, 2.25), (3.13, 31.0 + B, 2.25)]
POCKET = [(-4.05, 42.0 + B, 1.75), (-4.75, 39.25 + B, 1.6), (-1.85, 43.65 + B, 1.75)]
