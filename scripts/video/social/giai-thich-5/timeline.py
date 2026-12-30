"""Dòng thời gian Video 5: state(t) -> thông số một khung. Thuần Python (post.py dùng chung để chiếu nhãn).
Ba cảnh: 'body' (người thủy tinh), 'cave' (trong lòng dạ dày, x=20), 'wall' (mặt cắt thành dạ dày, x=40)."""
import json, math, os
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 your stomach,1 digest meat,2 and your,3 made of / 4 why,5 itself / 6 acid,7 and the,8 enzyme,9 cuts /
# 10 wall,11 mucus,12 bicarb,13 sinks,14 neutralized / 15 underneath,16 sealed,17 tightly / 18 even,19 enough,
# 20 grow,21 surface,22 days / 23 shield,24 eats,25 ulcer / 26 right now,27 holding
CUT1, CUT2, CUT3 = C[4] - .05, C[10] - .05, C[26] - .1
CAVE, WALL = 20.0, 40.0
TOP_Z = .34

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def scene_of(t): return "body" if t < CUT1 or t >= CUT3 else "cave" if t < CUT2 else "wall"

# (t, tx, ty, tz, az, el, h, at)
HOOK = (.012, -.012, 1.250, 22, 4, .62, .42)
CAMS = {
    "open": [(0, *HOOK), (1.5, .022, -.012, 1.232, 16, 5, .47, .42), (C[3], .032, -.015, 1.185, 9, 6, .34, .41),
             (CUT1 + .3, .040, -.02, 1.168, 2, 6, .11, .41)],
    "cave": [(CUT1 - .2, CAVE, .30, -.25, -10, 19, 2.85, .45), (C[6], CAVE - .05, .22, -.27, -5, 20, 2.55, .45),
             (C[8], CAVE, .20, -.22, 2, 20, 2.30, .45), (C[9] + .4, CAVE + .04, .20, -.17, 7, 18, 2.28, .45),
             (CUT2 + .3, CAVE, .22, -.18, -2, 17, 2.10, .45)],
    "wall": [(CUT2 - .2, WALL, .40, .02, -12, 27, 2.75, .52), (C[11], WALL, .40, .02, -8, 28, 2.45, .52),
             (C[13], WALL, .36, .02, -2, 29, 2.20, .52), (C[15] - .2, WALL, .34, .02, 5, 30, 2.20, .52),
             (C[15] + .9, WALL, .16, -.04, 9, 37, 1.55, .50), (C[18] - .3, WALL, .16, -.04, -3, 37, 1.48, .50),
             (C[19], WALL, .18, -.04, -9, 34, 1.65, .50), (C[21], WALL, .24, -.04, -5, 32, 1.90, .50),
             (C[23], WALL, .42, -.02, 5, 34, 2.20, .50), (C[25] + .3, WALL, .46, -.10, -4, 43, 1.72, .50),
             (CUT3 + .3, WALL, .46, -.12, 3, 45, 1.55, .50)],
    "close": [(CUT3 - .1, .040, -.02, 1.170, 4, 6, .17, .41), (CUT3 + .7, .030, -.015, 1.195, 12, 5, .38, .41),
              (DUR - .05, *HOOK)],
}

def cam(t):
    name = scene_of(t)
    if name == "body": name = "open" if t < CUT1 else "close"
    keys = CAMS[name]
    v = list(keys[-1][1:]) if t >= keys[-1][0] else list(keys[0][1:])
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            x = (t - a[0]) / (b[0] - a[0]); x = .35 * x + .65 * ss(x)
            v = [p + (q - p) * x for p, q in zip(a[1:], b[1:])]; break
    lens = {"cave": 32, "wall": 52}.get(name, 85)
    return dict(target=tuple(v[:3]), az=v[3], el=v[4], h=v[5], at=v[6], lens=lens)

def cam_pos(c):
    az, el, d = math.radians(c["az"]), math.radians(c["el"]), c["h"] * c["lens"] / 36
    o = (math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))
    return [t + k * d for t, k in zip(c["target"], o)]

def project(c, p, W=1080, H=1920):
    pos = cam_pos(c)
    f = [t - q for t, q in zip(c["target"], pos)]; n = math.sqrt(sum(x * x for x in f)); f = [x / n for x in f]
    az = math.radians(c["az"]); r = (math.cos(az), math.sin(az), 0.0)
    u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    d = [a - b for a, b in zip(p, pos)]
    z = sum(a * b for a, b in zip(d, f)); k = c["lens"] / 36 * H / z
    return W / 2 + k * sum(a * b for a, b in zip(d, r)), c["at"] * H - k * sum(a * b for a, b in zip(d, u))

# miếng thức ăn: u = vị trí trên đường thực quản -> dạ dày (0 cổ họng, 1 đáy dạ dày)
FOOD0 = .16

def food(t):
    if t < CUT1: return track(t, [(0, FOOD0)]) if t <= 0 else min(1.0, FOOD0 + t * .50), 1.0
    if t >= CUT3: return max(0.0, FOOD0 - (DUR - t) * .50), ramp(t, DUR - .36, DUR - .2)
    return 1.0, 0.0

def state(t):
    s = dict(t=t, scene=scene_of(t), cam=cam(t))
    s["food"], s["food_a"] = food(t)
    # body: dạ dày sáng khi thức ăn tới; cuối phim sáng dịu rồi về đúng khung đầu
    s["stom"] = track(t, [(0, .75), (1.3, .75), (1.9, 1.5), (C[3], 1.25), (CUT3, 1.3), (DUR - .7, 1.15), (DUR - .1, .75)])
    s["flash"] = math.exp(-((t - 1.72) / .2) ** 2)
    s["acid_b"] = track(t, [(0, .55), (1.7, .55), (2.4, 1.0), (CUT3, .9), (DUR - .3, .55)])
    cave_state(t, s)
    wall_state(t, s)
    return s

# ---- trong lòng dạ dày (toạ độ so với x = CAVE)
FOOD_AT = (-.27, -.02)
LEVEL = -.56

def bead(i):
    u = i / 15
    return (-.27 + .53 * u, -.02 + .05 * math.sin(u * 5), -.34 + .42 * ss(u * 1.35) + .075 * math.sin(u * 11))

CUTS = [tuple((a + b) / 2 for a, b in zip(bead(i), bead(i + 1))) for i in (3, 7, 11)]
DRIFT = [(-.09, .10, -.5), (-.035, -.11, .45), (.035, .13, -.4), (.07, -.06, .55)]   # (dx, dz, xoay)

def cave_state(t, s):
    s["level"] = track(t, [(CUT1, LEVEL - .06), (C[6], LEVEL - .05), (C[8], LEVEL)])
    s["acid_hot"] = track(t, [(C[6] - .2, .2), (C[6] + .5, 1.0), (CUT2, .8)])
    s["focus"] = dict(food=1 - ramp(t, C[6] - .3, C[6]), acid=ramp(t, C[6] - .1, C[6] + .3) * (1 - ramp(t, C[8] - .2, C[8] + .2)),
                      chain=ramp(t, C[9] - .1, C[9] + .3))
    s["enz"] = [ramp(t, C[8] + .02 + .14 * k, C[8] + .28 + .14 * k) for k in range(3)]
    dip = ramp(t, C[7] - .2, C[8] + .2)
    s["enz_home"] = [(x, y, .34 - .31 * dip) for x, y in ((-.02, -.30), (.22, .02), (.42, -.26))]
    s["near"] = ramp(t, C[9] - .55, C[9] + .1)
    s["cut"] = [ramp(t, C[9] + .1 + .24 * k, C[9] + .50 + .24 * k) for k in range(3)]
    s["grow"] = [ramp(t, CUT1 - .6 + i * .05, CUT1 - .2 + i * .05) for i in range(16)]
    sway = lambda i: .022 * math.sin(i * .7 + t * 2.0)
    pts = []
    for i in range(16):
        k = i // 4; x, y, z = bead(i); z += sway(i)
        # mỗi khúc rời ra ngay khi hai mối hai đầu của nó đứt
        ends = [s["cut"][j] for j in (k - 1, k) if 0 <= j < 3]
        c = ss(max(ends)); more = 1 + .35 * ramp(t, C[9] + .9, CUT2)
        dx, dz, rot = DRIFT[k]
        cx, _, cz = bead(k * 4 + 1.5)
        a = rot * c * more
        rx, rz = x - cx, z - cz
        x = cx + rx * math.cos(a) - rz * math.sin(a) + dx * c * more
        z = cz + rx * math.sin(a) + rz * math.cos(a) + dz * c * more
        pts.append((x, y, z))
    s["chain"] = pts

# ---- thành dạ dày
def WAVE_AT(i, j):
    """Lúc tế bào (cột i, hàng j) được thay: một tế bào trước (trong lúc im lặng), rồi làn sóng."""
    if (i, j) == (5, 0): return C[18] - .5
    return C[20] + .1 + 2.3 * max(0.0, min(1.0, (i - 2 + .75 * j) / 10))

def wall_state(t, s):
    s["gel_a"] = track(t, [(C[15] - .1, 1.0), (C[15] + .7, 0.0), (C[23] - .5, 0.0), (C[23] + .1, .9), (C[24] - .3, .9), (C[25], .24)])
    s["film"] = s["gel_a"] * (1 - ramp(t, C[24] - .3, C[25] - .2))
    s["bic"] = track(t, [(C[12] - .2, .25), (C[12] + .3, 1.0), (C[15], .8)])
    s["seep"] = track(t, [(C[13] - .8, 0), (C[13] + .3, 1), (C[15] - .3, 1), (C[15] + .4, 0)])
    s["renew"] = ramp(t, C[20] - .2, C[20] + .5) * (1 - ramp(t, C[23] - .4, C[23] + .4))
    s["gap"] = track(t, [(C[15], .55), (C[16] - .25, 1.0), (C[16] + .45, 0.0)])
    s["reach"] = track(t, [(C[16] - .15, 0.0), (C[16] + .75, 1.9)])
    s["seal"] = track(t, [(C[16] - .2, 0), (C[16], .75), (C[16] + 1.0, .5), (C[18] - .7, .5), (C[18] - .3, .12),
                          (C[22] + 1.2, .12), (C[23] - .2, .22), (C[23] + .8, 0)])
    s["drop"] = (t - (C[16] + .15)) / (C[18] - .45 - C[16] - .15)
    s["hole"] = track(t, [(C[23], 0), (C[23] + 1.2, 1)])
    s["crater"] = track(t, [(C[24] - 1.0, 0), (C[25] - .3, 1)])
