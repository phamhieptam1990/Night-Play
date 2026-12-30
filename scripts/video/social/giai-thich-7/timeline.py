"""Dòng thời gian Video 7: state(t) -> thông số một khung. Thuần Python (post.py dùng chung để chiếu nhãn)."""
import json, math, os
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 your heart,1 replaced / 2 disc / 3 never,4 valves,5 magnets,6 touches / 7 one side,8 lungs,9 other,10 body /
# 11 body,12 expects / 13 every second,14 speeds,15 slows / 16 wrist,17 pulse,18 machine /
# 19 tested,20 patient,21 105,22 donor / 23 once again

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

HEART = (.018, -.042, 1.252)
PUMP = (.027, -.054, 1.244)
WRIST = (3.0, 0.0, 1.2)

def v(x, y, z, az, el, h, at=.43, roll=0, lens=85): return (x, y, z, az, el, h, at, roll, lens)
HOOK = v(.014, -.050, 1.268, 8, 5, .335, .42, -4)
# (bắt đầu, máy đầu, máy cuối): mỗi dòng một góc máy, không quá 4 giây
SHOTS = [
    (0.0, HOOK, v(.022, -.052, 1.252, -4, 7, .27, .42, -2)),
    (C[2], v(.01, -.045, 1.385, -34, 3, .74, .48, 5), v(.015, -.048, 1.375, -20, 4, .66, .48, 3)),
    (C[3] - .05, v(*PUMP, 46, 14, .175, .45, -8), v(*PUMP, 24, 10, .150, .45, -5)),
    (C[5] - .05, v(*PUMP, -20, 14, .165, .45, 6), v(*PUMP, -30, 8, .128, .45, 10)),
    (C[7] - .1, v(.000, -.040, 1.262, -32, 6, .36, .46, 0), v(.000, -.036, 1.270, -16, 6, .42, .46, 0)),
    (C[9] - .1, v(.010, -.035, 1.270, 30, 3, .48, .45, -4), v(0, -.030, 1.335, 16, 2, 1.0, .48, 0)),
    (C[11] - .08, v(.005, -.038, 1.272, -55, 4, .42, .46, 6), v(.005, -.038, 1.268, -40, 6, .36, .46, 4)),
    (C[13] - .08, v(*PUMP, 58, 8, .165, .45, -10), v(*PUMP, 36, 12, .135, .45, -6)),
    (C[15] + .80, v(3.012, 0, 1.228, -6, 36, .36, .45, 62), v(3.002, 0, 1.222, 4, 32, .29, .45, 66)),
    (C[17] - .05, v(2.978, -.012, 1.222, -40, 24, .175, .45, 50), v(2.980, -.012, 1.222, -26, 28, .150, .45, 57)),
    (C[19] - .08, v(.055, -.04, 1.30, -40, 4, 1.04, .46, -2), v(.055, -.04, 1.31, -4, 5, .86, .46, 1)),
    (C[21] - .05, v(.014, -.046, 1.27, 42, -12, .48, .47, -7), v(.018, -.046, 1.268, 28, -8, .40, .47, -5)),
    (C[22] - .05, v(.020, -.050, 1.252, -44, 12, .30, .46, 9), v(.018, -.048, 1.256, -24, 8, .27, .45, 4)),
    (C[23] - .08, v(.006, -.045, 1.268, 24, 4, .50, .45, -9), HOOK),
]

def shot_at(t):
    i = max(k for k, s in enumerate(SHOTS) if t >= s[0] - 1e-6)
    a = SHOTS[i][0]; b = SHOTS[i + 1][0] if i + 1 < len(SHOTS) else DUR - 1 / 30
    return i, max(0.0, min(1.0, (t - a) / (b - a)))

def cam(t):
    i, u = shot_at(t); a, b = SHOTS[i][1], SHOTS[i][2]
    x = .5 * u + .5 * ss(u)
    if i == len(SHOTS) - 1: x = ss(u)
    p = [m + (n - m) * x for m, n in zip(a, b)]
    p[5] = a[5] * (b[5] / a[5]) ** x
    return dict(target=tuple(p[:3]), az=p[3], el=p[4], h=p[5], at=p[6], roll=p[7], lens=p[8])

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

# ---- đĩa quay: tốc độ độ/giây; đoạn "speeds up… slows down" đổi rõ
def wave(t):
    """-1..1: mỗi giây đĩa nhanh lên rồi chậm lại; 0 ngoài đoạn đó."""
    k = ramp(t, C[13] - .1, C[13] + .4) * (1 - ramp(t, C[16] - .5, C[16]))
    return k * math.sin(6.2832 * (t - C[14]))

def speed(t): return 230.0 * (1 + .7 * wave(t))

_ang = [0.0]
while len(_ang) < int(DUR * 240) + 3: _ang.append(_ang[-1] + speed((len(_ang) - 1) / 240) / 240)

def angle(t): x = t * 240; i = int(x); return _ang[i] + (_ang[i + 1] - _ang[i]) * (x - i)

def beat(t):
    """Nhịp đập của quả tim thật (đầu phim, và nối vòng ở cuối)."""
    return sum(math.exp(-((t - s) / .09) ** 2) for s in (.16, C[23] + .45, DUR + .16))

def pulse(t):
    """Nhịp 1 Hz của mạch do máy tạo: trả về (pha 0..1, độ mạnh)."""
    u = (t - (C[16] + .1)) % 1.0
    return u, math.exp(-((u - .25) / .14) ** 2)

def state(t):
    i, u = shot_at(t)
    s = dict(t=t, shot=i, u=u, cam=cam(t), wrist=i in (8, 9))
    # cut: phần tâm thất đã tan (0 = tim nguyên)
    out = track(t, [(0, .31), (.22, .35), (1.55, 1.0)])
    back = 1 - ramp(t, C[22] + .15, C[23] - .25)
    s["cut"] = out if t < C[22] else back
    if t > DUR - 1.1: s["cut"] = .31 * ramp(t, DUR - 1.1, DUR)
    s["born"] = 1.0 if C[22] <= t < DUR - 1.1 else 0.0
    s["dust"] = 1.0 if t >= C[22] else 1 - ramp(t, C[2] - .1, C[3] + .3)
    end = t > DUR - 1.1
    s["pump"] = 1.0 if s["cut"] > .04 and (t < C[22] or s["cut"] > .5 or end) else 0.0
    s["pscale"] = ramp(t, DUR - 1.1, DUR - .45) if end else 1.0
    s["beat"] = beat(t); s["angle"] = angle(t); s["speed"] = speed(t)
    s["fast"] = max(0.0, min(1.0, (s["speed"] - 115) / 400))
    s["field"] = track(t, [(C[5] - .5, 0), (C[5] + .2, 1.0), (C[7] - .2, 1.0), (C[7], 0)])
    s["to_lung"] = track(t, [(C[7] - .3, 0), (C[7] + .2, 1.0), (C[13] - .2, .8), (C[13], .5), (C[16], .4)]) * s["pump"]
    s["to_body"] = track(t, [(C[9] - .3, 0), (C[9] + .2, 1.0)]) * s["pump"]
    s["lung_head"] = ramp(t, C[7] - .1, C[8] + .6) * 1.3
    s["body_head"] = ramp(t, C[9] - .1, C[10] + .9) * 1.3
    s["lung_glow"] = track(t, [(0, .6), (C[8] - .2, .7), (C[8] + .4, 2.0), (C[9], 1.4), (C[11], .8)])
    s["tree"] = track(t, [(0, .10), (C[9] - .2, .12), (C[10] + .6, 1.0), (C[11], .7), (C[13], .45), (C[19], .45),
                          (C[22], .2), (DUR - .8, .10)])
    s["ghost"] = track(t, [(C[11] - .2, 0), (C[12], 1.0), (C[13] - .2, 1.0), (C[13] - .05, 0)])
    ph, amp = pulse(t)
    s["ph"], s["amp"] = ph, amp
    s["touch"] = ramp(t, C[15] + .85, C[16] + .25)
    s["wrist_on"] = ramp(t, C[16] + .2, C[17] + .1)
    s["battery"] = 1.0 if i == 10 or i == 11 else 0.0
    s["eye_a"], s["eye"] = .35, (0.0, 0.0)
    return s
