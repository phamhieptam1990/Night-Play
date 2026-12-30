"""Dòng thời gian: state(clip, t). clip = 'hand' (bàn tay, đầu và cuối) | 'micro' (vùng da). Mốc theo giọng đo được."""
import paths, json, math, os

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]; C = [c["start"] for c in T["chunks"]]
IN = (3.40, 4.05)            # tay -> da
OUT = (C[22] - .12, C[22] + .48)  # da -> tay

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def hermite(t, a, b, va, vb, ma, mb):
    d = b - a; x = (t - a) / d; x2, x3 = x * x, x * x * x
    return (2 * x3 - 3 * x2 + 1) * va + (x3 - 2 * x2 + x) * d * ma + (-2 * x3 + 3 * x2) * vb + (x3 - x2) * d * mb

def spline(t, keys):
    """keys = [(t, [số...])]: đường cong mượt, vận tốc liên tục (máy không khựng ở mốc)."""
    if t <= keys[0][0]: return list(keys[0][1])
    if t >= keys[-1][0]: return list(keys[-1][1])
    i = max(i for i in range(len(keys) - 1) if keys[i][0] <= t)
    def slope(j, c):
        a, b = max(0, j - 1), min(len(keys) - 1, j + 1)
        s = (keys[b][1][c] - keys[a][1][c]) / (keys[b][0] - keys[a][0])
        if 0 < j < len(keys) - 1 and (keys[j][1][c] - keys[a][1][c]) * (keys[b][1][c] - keys[j][1][c]) <= 0: s = 0
        return s
    (a, va), (b, vb) = keys[i], keys[i + 1]
    return [hermite(t, a, b, va[c], vb[c], slope(i, c), slope(i + 1, c)) for c in range(len(va))]

# ---------- bàn tay ----------
H0, H1 = .285, .021     # chiều cao khung nhìn (m) đầu và sát ô sáng
RATE = .60 * math.log(H0 / H1) / 3.95

def hand_h(t):
    l0, l1 = math.log(H0), math.log(H1)
    if t < 4.5:
        u = min(1.0, t / 3.95); f = .60 * u + .40 * ss(u)
        return math.exp(l0 + (l1 - l0) * f)
    mid, wide = DUR - 1.0, math.log(.37)
    if t < mid: return math.exp(hermite(max(t, OUT[0]), OUT[0], mid, l1 + .1, wide, 2.6, 0))
    return math.exp(hermite(t, mid, DUR, wide, l0, 0, -RATE))

def hand(t):
    h = hand_h(t); p = t / DUR * 6.2832
    wisp_a = track(t, [(OUT[0], 0), (OUT[0] + .2, 1), (DUR - 1.4, 1), (DUR - .55, 0)]) if t > 20 else 0.0
    return dict(h=h, w=ss((math.log(H0) - math.log(h)) / (math.log(H0) - math.log(.045))),
                sway=math.sin(p), pulse=(t / DUR * 24) % 1.0, t=t,
                wisp=(wisp_a, ramp(t, OUT[0] - .3, OUT[0] + .9) * 1.15 if t > 20 else 0))

# ---------- vùng da ----------
def cam_keys():
    pore = (6.0, 9.0)
    return [  # (t, [px,py,pz, tx,ty,tz])
        (3.3, [0, -17, 47, 0, 3, 0]), (C[3] + .3, [-7, -14, 34, -1.5, 3, 0]), (C[5] + .4, [5, -16, 21, .5, 3.5, 0]),
        (C[7] + .2, [-4.5, -15, 9.5, -1, 2.5, .5]), (C[8] + .3, [-4.0, -9.5, 5.8, .2, 2.5, .3]),
        (C[9] - .1, [1.5, -3.5, 7.0, 4.5, 6.0, -.5]), (C[9] + .9, [6.0, 3.6, 8.6, 6.0, 9.3, -2.6]),
        (C[10] - .15, [6.3, 4.4, 8.2, 6.0, 9.4, -2.6]), (C[10] + .85, [-1.8, -12.5, 8.0, -1.2, -.8, .8]),
        (C[11] + .5, [1.6, -15.5, 9.8, 1.4, -.8, .8]), (C[12] + .8, [3.0, -15.5, 9.2, 1.2, -.8, .9]),
        (C[13] + .9, [.6, -12.8, 7.8, .7, -.8, .9]), (C[14] - .15, [0, -12.0, 8.2, .4, -.6, .9]), (C[14] + .9, [1.5, -7.5, 9.5, 5.2, 7.0, .8]),
        (C[15] + .5, [3.2, -6.0, 9.0, 5.6, 7.4, 1.1]), (C[16] + .6, [4.0, -4.6, 7.4, 5.4, 7.0, 1.0]),
        (C[17] + .3, [1.0, -10.5, 9.0, 4.0, 3.6, 2.4]), (C[19] + .2, [.4, -5.2, 7.0, 3.6, 3.0, 3.4]),
        (C[20] + .2, [5.6, -8.0, 6.4, 3.5, 3.0, 1.8]), (C[21] + .7, [4.4, -10.4, 6.6, 3.3, 3.0, 2.6]),
        (OUT[0] - .1, [3.6, -12.0, 8.6, 3.2, 3.0, 3.6]), (OUT[1] + .2, [2.0, -20, 36, 2.0, 3.0, 2.0])]

def micro(t):
    k = spline(t, cam_keys())
    s = dict(t=t, pos=k[:3], target=k[3:])
    s["specks"] = track(t, [(IN[0], 1.0), (C[3], 1.0), (C[3] + .35, 2.1), (C[3] + 1.0, 1.1), (C[4] + .9, 1.9), (C[6], 1.0), (C[8], .45), (C[14], .35)])
    s["wisp1"] = (track(t, [(C[4] - .1, 0), (C[4] + .3, 1), (C[6] - .1, 1), (C[6] + .45, 0)]),
                  track(t, [(C[4] - .1, 0), (C[5] + .5, 1.15)]))
    s["divide"] = track(t, [(C[7], 0), (C[13], 1)])
    # mầm bệnh tràn tới rồi tan
    s["germ_in"] = ramp(t, C[10] + .2, C[11] + .6)
    s["germ_vis"] = 1.0 if C[10] + .4 < t < C[14] + .5 else 0.0
    s["germ_die"] = ramp(t, C[13] + .15, C[13] + 1.85)
    s["wave"] = (max(0.0, (t - (C[12] - .1)) / 1.35), track(t, [(C[12] - .1, 0), (C[12] + .2, 1), (C[14] - .5, 1), (C[14], 0)]))
    s["hero"] = 1 + .5 * track(t, [(C[11], 0), (C[12], 1), (C[13] + 1.0, 1), (C[14], 0)])
    # mồ hôi
    rise = ramp(t, C[14] - .1, C[15] + .9); drift = ramp(t, C[16] + .5, C[18] + .5); sink = ramp(t, C[20] - .2, C[21] + .8)
    loc = [6.0 + (3.5 - 6.0) * drift, 9.0 + (3.0 - 9.0) * drift, -2.4 + 3.6 * rise + (4.1 - 1.2) * drift - .9 * sink]
    loc[0] += .25 * math.sin(t * 1.1) * drift; loc[2] += .18 * math.sin(t * 1.7) * drift
    s["drop"] = (loc, (.25 + .75 * rise) * (1 - .34 * drift) * (1 - .12 * sink), .92 + .08 * drift)
    s["drop_on"] = 1.0 if t > C[14] - .1 else 0.0
    s["eat"] = track(t, [(C[15], 0), (C[16] + .4, 1), (C[17], .35), (C[20], .35), (C[21], 1)])
    s["feed"] = (t - C[20] + .15, track(t, [(C[20] - .15, 0), (C[20] + .2, 1), (OUT[0], 1), (OUT[1], 0)]))
    s["wisp2"] = (track(t, [(C[20] + .1, 0), (C[21], 1)]), ramp(t, C[20] + .1, C[21] + 1.2) * 1.15)
    s["sweat_dim"] = track(t, [(C[9] + .4, 1), (C[10], .7), (C[11], .4), (C[14] - .4, .4), (C[14] + .5, 1)])
    return s

def state(clip, t): return hand(t) if clip == "hand" else micro(t)

def frames(clip, fps):
    n = int(round(DUR * fps))
    if clip == "hand": return [i for i in range(n) if i / fps < IN[1] or i / fps >= OUT[0]]
    return [i for i in range(n) if IN[0] <= i / fps < OUT[1]]
