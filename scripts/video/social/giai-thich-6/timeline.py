"""Dòng thời gian Video 6: state(t) -> thông số một khung. Thuần Python (post.py dùng chung để chiếu nhãn).
Một thế giới duy nhất (người thủy tinh nằm ngủ); máy bay liên tục vào đầu, ngực, mạch máu rồi lùi ra."""
import json, math, os
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 tonight,1 forget,2 anyway / 3 brainstem,4 cells,5 rhythm / 6 pulse,7 diaphragm,8 pulls,9 air /
# 10 listens,11 blood,12 co2 rises,13 tells,14 more / 15 dream,16 most,17 paralyzed,18 arms,19 legs,
# 20 but not,21 breathe / 22 all night,23 thousands,24 won't,25 remember

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

# ---- nhịp thở: mỗi phần tử là giây bắt đầu một lần hít; nhịp cuối nối vòng sang nhịp đầu
FIRST = -.55
STARTS = [FIRST, C[2] - .25, C[3] + .8, C[5] + .1, C[8] - .1, C[10] + .2, C[12] - .2, C[12] + 1.4,
          C[13] + .5, C[14] + .45, C[15] - .2, C[16] + .5, C[18] + .2, C[20] + .3, C[22] + .3, C[24] - .2, DUR + FIRST]
WRAP = STARTS + [DUR + STARTS[1]]

def breath_at(t):
    for a, b in zip(WRAP, WRAP[1:]):
        if a <= t < b:
            u = (t - a) / (b - a); r = .62 if abs(a - (C[8] - .1)) < .01 else .42     # hơi "It pulls" hít dài
            return ss(u / r) if u < r else 1 - ss((u - r) / (1 - r))
    return 0.0

def inhaling(t):
    return max(0.0, min(1.0, (breath_at(t + .06) - breath_at(t - .06)) / .12 * .75))

def beat(t):
    """Nhóm tế bào nháy một cái ở đầu mỗi lần hít."""
    return max(math.exp(-((t - s - .1) / .2) ** 2) for s in [s for s in WRAP] + [s - DUR for s in STARTS[-2:]])

# xung thần kinh: (rời hành não, tới cơ hoành)
def pulses():
    out = []
    for s in STARTS:
        if abs(s - (C[8] - .1)) < .01: out.append((C[6] - .15, C[8] + .05))
        else: out.append((s - .6, s + .15))
    out.append((STARTS[0] + DUR - .6, STARTS[0] + DUR + .15))
    return out

PULSES = pulses()

def pulse_head(t):
    for a, b in PULSES:
        if a <= t <= b + .25: return (t - a) / (b - a)
    return -1.0

# ---- máy quay: (t, tx, ty, tz, az, el, h, at, roll, lens)
HOOK = (-.02, -.05, 1.325, 36, 7, 1.10, .46, -23, 85)
def K(t, *v): return (t,) + v
CAMS = [
    K(0, *HOOK),
    K(C[2], -.02, -.05, 1.355, 38, 7, .94, .46, -21, 85),
    K(C[3], 0, -.035, 1.47, 46, 6, .60, .45, -14, 85),
    K(C[3] + 1.25, 0, -.030, 1.590, 70, 3, .275, .43, -4, 85),
    K(C[4] + .1, 0, -.025, 1.575, 74, 3, .19, .43, -3, 85),
    K(C[5] + .1, 0, -.016, 1.552, 78, 3, .105, .44, 0, 85),
    K(C[6] - .15, 0, -.016, 1.548, 76, 3, .094, .44, 0, 85),
    K(C[6] + .75, 0, -.020, 1.460, 30, 4, .36, .45, -4, 85),
    K(C[7] + .55, 0, -.035, 1.320, 18, 6, .54, .45, -4, 85),
    K(C[8] + .45, 0, -.040, 1.225, 15, 11, .43, .46, -3, 85),
    K(C[10] - .25, 0, -.040, 1.230, 27, 10, .47, .46, -5, 85),
    K(C[11] + .15, 0, -.026, 1.549, 62, 15, .092, .45, 32, 85),
    K(C[14] + .9, 0, -.028, 1.552, 58, 12, .076, .45, 26, 85),
    K(C[15] - .15, 0, -.060, 1.575, 30, 4, .27, .43, -13, 85),
    K(C[15] + 1.0, 0, -.050, 1.570, 36, 5, .36, .43, -13, 85),
    K(C[16] + .75, -.01, -.075, 1.075, 40, 6, 1.46, .45, -9, 85),
    K(C[20] - .25, -.01, -.075, 1.075, 36, 6, 1.40, .45, -9, 85),
    K(C[21] + .25, 0, -.045, 1.255, 24, 8, .66, .45, -6, 85),
    K(C[22] + .5, 0, -.040, 1.275, 27, 8, .68, .45, -9, 85),
    K(DUR - .05, *HOOK),
]

def cam(t):
    v = list(CAMS[-1][1:]) if t >= CAMS[-1][0] else list(CAMS[0][1:])
    for a, b in zip(CAMS, CAMS[1:]):
        if a[0] <= t <= b[0]:
            x = (t - a[0]) / (b[0] - a[0]); x = .15 * x + .85 * ss(x)
            h0, h1 = a[6], b[6]
            h = h0 * (h1 / h0) ** x
            y = (h - h0) / (h1 - h0) if abs(h1 - h0) > .12 else x     # lao vào/ra: tâm đi theo độ phóng
            v = [p + (q - p) * (y if i < 3 else x) for i, (p, q) in enumerate(zip(a[1:], b[1:]))]
            v[5] = h
            break
    return dict(target=tuple(v[:3]), az=v[3], el=v[4], h=v[5], at=v[6], roll=v[7], lens=v[8])

def cam_pos(c):
    az, el, d = math.radians(c["az"]), math.radians(c["el"]), c["h"] * c["lens"] / 36
    o = (math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))
    return [t + k * d for t, k in zip(c["target"], o)]

def project(c, p, W=1080, H=1920):
    pos = cam_pos(c)
    f = [t - q for t, q in zip(c["target"], pos)]; n = math.sqrt(sum(x * x for x in f)); f = [x / n for x in f]
    az = math.radians(c["az"]); r = (math.cos(az), math.sin(az), 0.0)
    u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    cr, sr = math.cos(math.radians(c["roll"])), math.sin(math.radians(c["roll"]))
    r, u = [a * cr + b * sr for a, b in zip(r, u)], [-a * sr + b * cr for a, b in zip(r, u)]
    d = [a - b for a, b in zip(p, pos)]
    z = sum(a * b for a, b in zip(d, f)); k = c["lens"] / 36 * H / z
    return W / 2 + k * sum(a * b for a, b in zip(d, r)), c["at"] * H - k * sum(a * b for a, b in zip(d, u))

def state(t):
    s = dict(t=t, cam=cam(t))
    h = s["cam"]["h"]
    said = ramp(t, C[9] - .35, C[9] + .1) * (1 - ramp(t, C[9] + 1.0, C[9] + 1.45))
    s["air"] = max(.26 * inhaling(t), .80 * said) * ss((h - .12) / .2)
    s["near"] = .35 + .65 * ss((h - .10) / .3)      # máy vào sát thì xung và ống thở dịu đi
    s["airway"] = ss((h - .11) / .2)
    s["breath"], s["inhale"], s["beat"], s["head"] = breath_at(t), inhaling(t), beat(t), pulse_head(t)
    s["room"] = ss((h - .20) / .35)
    s["lung"] = track(t, [(0, 1.0), (C[3], 1.0), (C[3] + 1, .45), (C[7], .7), (C[9], 1.25), (C[10], 1.0),
                          (C[11], .4), (C[15] + 1, .6), (C[20], .55), (C[21], 1.0)])
    s["dia"] = track(t, [(0, .55), (C[6], .55), (C[7], 1.3), (C[9] + .8, 1.25), (C[10] + .4, .6), (C[16], .5),
                         (C[18], .5), (C[20], 1.5), (C[22], 1.2), (DUR - .6, .55)])
    s["stem"] = track(t, [(0, .35), (C[3] - .3, .4), (C[3] + .5, 1.0), (C[16], .9), (C[18], .5), (C[20], 1.4),
                          (C[22], 1.0), (DUR - .6, .35)])
    s["brain"] = track(t, [(0, .35), (C[3], .5), (C[3] + 1.2, 1.0), (C[6] + .8, .55), (C[11], .8), (C[14] + .8, .8),
                           (C[15] + .2, 1.0), (C[16] + .7, .55), (DUR - .6, .35)])
    s["dream"] = ramp(t, C[15] - .1, C[15] + .8) * (1 - ramp(t, C[16] + .2, C[16] + .9))
    s["cells"] = track(t, [(0, .3), (C[3] + .3, .5), (C[4] + .2, 1.0), (C[16], .9), (C[18], .6), (C[20], 1.0), (DUR - .6, .3)])
    s["nerve"] = track(t, [(0, .10), (C[6] - .4, .2), (C[6], 1.0), (C[10], .85), (C[11], .35), (C[20], .35),
                           (C[20] + .5, 1.0), (C[22] + .5, .5), (DUR - .6, .10)])
    s["blood"] = ramp(t, C[10] - .1, C[10] + .6) * (1 - ramp(t, C[14] + .9, C[15] - .1))
    s["co2"] = track(t, [(C[11], .16), (C[12] - .1, .2), (C[13] + .3, 1.0)])
    s["sense"] = ramp(t, C[12] + .5, C[13] + .4)
    s["cells"] *= 1 - .28 * s["blood"] * s["sense"] * (1 - ramp(t, C[13] + .5, C[14] + .3))     # nhường chỗ cho cảm biến
    # REM: mắt liếc nhanh sau mí
    rem = ramp(t, C[15] - .7, C[15] - .3) * (1 - ramp(t, C[22], C[22] + .5))
    s["eye"] = (rem * .55 * math.sin(t * 8.3) * math.sin(t * 2.1 + 1), rem * .22 * math.sin(t * 6.1 + 2))
    s["eye_a"] = track(t, [(0, 0), (C[15] - .45, 0), (C[15], 1.0), (C[16] + .6, .8), (C[17] + .5, .15), (DUR - .6, 0)])
    # tay chân: cơ sáng lên rồi tắt lần lượt
    on = ramp(t, C[16] - .1, C[16] + .6)
    end = ramp(t, C[22] - .1, C[22] + .8)
    s["arm_off"] = ramp(t, C[18] + .05, C[18] + .45) * (1 - end)
    s["leg_off"] = ramp(t, C[19] + .05, C[19] + .45) * (1 - end)
    s["muscle"] = on * (1 - end)
    s["ribs"] = track(t, [(0, .45), (C[7], .55), (C[9], .9), (C[11], .4), (C[20] - .2, .4), (C[20] + .4, 1.7),
                          (C[22], 1.1), (DUR - .6, .45)])
    return s
