"""Dòng thời gian Micro 3: state(t) -> thông số một khung. Thuần Python (post.py dùng chung).
Ba cảnh: 'skin' (mặt da nhìn ngoài), 'pore' (nang lông nửa bổ, x=40), 'cells' (bạch cầu đã tắt, x=80)."""
import json, math, os
import paths
from shape import ss

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 squeeze,1 pimple,2 some,3 out,4 some,5 in / 6 bump pore,7 oil,8 skin / 9 bacteria,10 body,11 wbc /
# 12 press,13 pressure,14 both,15 pus,16 bact,17 deeper / 18 around,19 angrier / 20 white stuff,21 part,22 wbc,23 dead /
# 24 leave,25 most,26 gone / 27 fingers,28 there
CUT1, CUT2, CUT3 = C[6] - .08, C[20] - .50, C[24] - .12
PORE, CELLS = 40.0, 80.0

def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def scene_of(t): return "skin" if t < CUT1 or t >= CUT3 else "pore" if t < CUT2 else "cells"

# (t, tx, ty, tz, az, el, h, at)
HOOK = (0.0, 0.0, .70, -8, 28, 6.2, .46)

def cam_keys():
    X, Y = PORE, CELLS
    return {
        "open": [(0, *HOOK), (C[2], 0, 0, .65, -3, 30, 5.6, .44), (C[4], 0, 0, .45, 3, 37, 5.0, .43),
                 (C[5] + .2, 0, 0, .35, 5, 50, 3.3, .42), (CUT1 + .3, 0, 0, .30, 6, 62, .9, .42)],
        "pore": [(CUT1 - .2, X, 0, -.90, -16, 15, 4.6, .395), (C[7], X, 0, -.95, -10, 14, 4.25, .395),
                 (C[9] - .2, X, 0, -1.10, -4, 13, 3.9, .395), (C[10], X, 0, -1.20, 4, 13, 3.7, .395),
                 (C[11] + .9, X, 0, -1.10, 12, 14, 4.1, .395), (C[12], X, 0, -.45, 3, 14, 5.1, .385),
                 (C[14], X, 0, -.75, -2, 13, 5.5, .37), (C[16], X + .02, 0, -1.20, -5, 11, 5.6, .37),
                 (C[17] + .5, X + .06, 0, -2.35, -6, 9, 5.0, .40), (C[18], X + .06, 0, -2.35, -5, 9, 5.0, .40), (C[19] + .3, X, 0, -1.0, 4, 16, 5.3, .395),
                 (CUT2 + .3, X, 0, -1.05, 9, 17, 4.8, .395)],
        "cells": [(CUT2 - .2, Y, 0, 0, 0, 4, 3.0, .43), (C[20] + .3, Y, 0, 0, 2, 4, 2.8, .43),
                  (C[21] + .2, Y, 0, 0, 5, 5, 2.6, .43), (C[22] + .3, Y, 0, 0, 9, 7, 3.0, .43),
                  (C[23], Y, 0, 0, 13, 9, 4.3, .43), (CUT3 + .3, Y, 0, 0, 18, 11, 5.4, .43)],
        "close": [(CUT3 - .1, 0, 0, .35, 8, 40, 5.0, .43), (C[26], 0, 0, .45, 2, 33, 5.8, .43),
                  (C[27], 0, 0, .65, -3, 29, 6.3, .44), (DUR - .05, *HOOK)],
    }

CAMS = cam_keys()

def cam(t):
    name = scene_of(t)
    if name == "skin": name = "open" if t < CUT1 else "close"
    keys = CAMS[name]
    v = list(keys[-1][1:]) if t >= keys[-1][0] else list(keys[0][1:])
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            x = (t - a[0]) / (b[0] - a[0]); x = .35 * x + .65 * ss(x)
            v = [p + (q - p) * x for p, q in zip(a[1:], b[1:])]; break
    lens = {"cells": 45, "pore": 65}.get(name, 70)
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

def state(t):
    s = dict(t=t, scene=scene_of(t), cam=cam(t))
    skin_state(t, s); pore_state(t, s); cells_state(t, s)
    return s

def skin_state(t, s):
    """bump = độ cao nốt, sq = ngón tay đang ép (0..1), away = ngón tay rời ra (0 chạm, 1 khỏi khung)."""
    if t < CUT3:
        s["bump"] = .50
        s["sq"] = track(t, [(0, .12), (.25, .12), (1.15, .92), (C[2], .80), (C[2] + .45, 1.0), (C[4], .85),
                            (C[4] + .45, 1.0), (CUT1, .9)])
        s["away"] = 0.0
        s["out"] = (t - (C[2] + .25)) / 1.1          # hạt trồi ra miệng lỗ
        s["down"] = (t - (C[4] + .05)) / .95         # hạt đi xuống dưới da
        s["xray"] = ramp(t, C[4] - .2, C[4] + .35)
        s["red"] = .45
    else:
        s["bump"] = track(t, [(CUT3, .52), (C[24] + .3, .52), (C[26] + .9, 0.0), (C[27] + .35, 0.0), (DUR - .25, .50)])
        s["sq"] = track(t, [(C[28] - .1, .0), (DUR - .08, .12)])
        s["away"] = 1 - ramp(t, C[27] - .15, DUR - .25)
        s["out"] = s["down"] = -1.0; s["xray"] = 0.0
        s["red"] = track(t, [(CUT3, .55), (C[24] + .3, .5), (C[26] + .9, 0.0), (C[27] + .35, 0.0), (DUR - .25, .45)])
    s["days"] = track(t, [(C[24] + .1, 0.0), (C[26] + .9, 1.0)])

def pore_state(t, s):
    s["sq_in"] = track(t, [(C[12] + .1, 0.0), (C[12] + .65, .75), (C[13], .6), (C[13] + .5, 1.0), (C[18], 1.0),
                           (C[18] + 1.0, .55)])
    s["fingers"] = track(t, [(C[12] - .35, 0.0), (C[12] + .15, 1.0), (C[18] - .1, 1.0), (C[18] + .7, 0.0)])
    s["go_out"] = track(t, [(C[14] - .1, 0.0), (C[14] + 1.4, 1.0)])
    s["deep"] = track(t, [(C[14], 0.0), (C[15] + .3, .6), (C[17] + .2, 1.0)])
    s["pus_hot"] = track(t, [(C[15] - .2, .6), (C[15] + .1, 1.0), (C[16], 1.0), (C[16] + .4, .6)])
    s["pore_bump"] = track(t, [(C[18] - .1, .50), (C[19] + .6, .78)])
    s["angry"] = track(t, [(CUT1, .12), (C[18] - .2, .18), (C[19] + .5, 1.0)])
    s["oil_hot"] = track(t, [(C[7] - .3, .45), (C[7] + .1, 1.0), (C[9] - .3, .85), (C[9], .15), (C[12], .25), (C[12] + .5, .35)])
    s["flake_hot"] = track(t, [(C[8] - .2, .4), (C[8] + .15, 1.0), (C[9] - .2, .9), (C[9] + .1, .45)])
    s["bact"] = track(t, [(C[9] - .25, .2), (C[9] + .15, 1.0), (C[10] + .2, .9), (C[10] + .7, .3), (C[12], .2), (C[16] - .1, .2), (C[16] + .2, .6), (C[17] + .2, .3)])
    s["mult"] = ramp(t, C[9] - .1, C[10] + .2)               # vi khuẩn sinh sôi
    s["calm"] = ramp(t, C[18] - .1, C[18] + .6)          # "angrier": chỉ vùng viêm được sáng
    s["come"] = (t - (C[10] - .1)) / (C[11] + 1.0 - C[10])   # bạch cầu lách tới
    s["wbc"] = track(t, [(C[10] - .2, .5), (C[10] + .4, 1.0), (C[12] - .2, .9), (C[12] + .4, .2)])

def cells_state(t, s):
    s["skin_on"] = ramp(t, C[21] - .45, C[21] + .25)          # màng bạch cầu hiện quanh hạt trắng
    s["life"] = 1 - ramp(t, C[22] + .1, C[23] + .25)          # tắt sáng đúng chữ "Dead"
    s["many"] = ramp(t, C[22] - .2, C[23] + .1)
