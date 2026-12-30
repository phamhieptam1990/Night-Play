"""Dòng thời gian Video 3 (đông máu): mốc lấy từ phụ đề đã đo (timing.json). Không phụ thuộc Blender."""
import paths, json, math, os

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]; C = [c.get("sub", c["start"]) for c in T["chunks"]]
(NOBODY, BUILT, FIRST, SQUEEZE, PLATE, SPIKY, PLUG, CALL, TEMP, NEED, STRANGE, NETIN, DISS, THREADS, TRAP,
 TIGHT, SONET, NEXT, ALREADY) = C[3], C[4], C[5], C[6], C[7], C[8], C[9], C[10], C[11], C[12], C[13], C[14], C[15], C[16], C[17], C[18], C[19], C[20], C[21]
IN = (3.45, 4.15)                 # tay -> mạch
OUT = (SONET + 1.45, SONET + 2.1)  # mạch -> tay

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

# ---------- bàn tay (đầu và cuối phim) ----------
H0, H1 = .300, .040          # chiều cao khung nhìn (m): toàn bàn tay -> sát vạch sáng
RATE = .55 * math.log(H0 / H1) / IN[1]

def hand(t):
    l0, l1 = math.log(H0), math.log(H1)
    if t <= IN[1]:
        u = t / IN[1]; h = math.exp(l0 + (l1 - l0) * (.55 * u + .45 * ss(u)))
    else:  # cuối phim: lùi ra, đúng khung đầu với cùng vận tốc
        h = math.exp(hermite(max(t, OUT[0]), OUT[0], DUR, l1, l0, 0, -RATE))
    w = ss((l0 - math.log(h)) / (l0 - math.log(.07)))
    return dict(t=t, h=h, w=w, sway=math.sin(t / DUR * 6.2832))

# ---------- mạch máu ----------
def speed(t):
    return track(t, [(FIRST, 2.3), (SQUEEZE + 1.0, .95), (STRANGE - .6, .95), (STRANGE, .55), (THREADS, .55), (SONET, 1.0), (NEXT + .5, 2.0)])

_STEP = 1 / 120; _CLOCK = [0.0]
for _i in range(int(DUR / _STEP) + 3): _CLOCK.append(_CLOCK[-1] + speed(_i * _STEP) * _STEP)

def clock(t):
    i = int(t / _STEP); f = t / _STEP - i
    return _CLOCK[i] * (1 - f) + _CLOCK[i + 1] * f

def cam_keys():
    # (t, [x đích, z đích, chiều cao khung, góc quay ngang (độ), góc cao (độ)])
    return [(IN[0], [.2, -3.0, 34, -8, 3]), (NOBODY + .7, [.4, -1.5, 24, -20, 4]), (BUILT + .7, [1.3, -.3, 17, -26, 5]),
            (FIRST + .2, [.8, -.4, 19, -14, 3]), (SQUEEZE + .8, [1.0, 0, 15, -20, 4]), (PLATE + .5, [1.6, -.5, 11, -18, 5]),
            (SPIKY + .6, [2.0, 0, 7.4, -24, 6]), (PLUG + .5, [1.9, -.1, 8.6, -20, 6]), (CALL + .8, [1.4, -.9, 13.5, -12, 5]),
            (TEMP + .4, [1.8, 0, 9.6, -20, 5]), (NEED + .9, [1.9, .1, 8.6, -26, 6]), (STRANGE + .9, [.2, .2, 17, -8, 3]),
            (NETIN + 1.0, [.6, 0, 14.5, -14, 4]), (DISS + 1.0, [1.1, 0, 12.5, -24, 5]), (THREADS + .9, [1.2, 0, 10.8, -32, 8]),
            (TRAP + .4, [1.1, 0, 10.6, -34, 8]), (TIGHT + .85, [1.15, 0, 10.6, -31, 7]), (SONET + .35, [1.4, 1.0, 11, -14, 4]),
            (NEXT + .7, [0, 16.0, 17, -4, 3]), (OUT[1] + .1, [0, 24.0, 30, 2, 2])]

def vessel(t):
    k = spline(t, cam_keys())
    s = dict(t=t, x=k[0], z=k[1], h=k[2], az=k[3], el=k[4], clock=clock(t))
    s["squeeze"] = track(t, [(FIRST + .4, 0), (SQUEEZE + .9, 1), (SONET, 1), (NEXT - .1, 0)])
    s["leak"] = track(t, [(IN[0], 1), (FIRST, .9), (SQUEEZE + .8, .5), (SPIKY + .5, .35), (PLUG + .5, 0),
                          (TEMP + .4, 0), (TEMP + 1.0, .28), (NEED + .8, .3), (THREADS + .8, 0)])
    s["rim"] = track(t, [(IN[0], 1), (PLUG, .8), (TRAP, .7), (TIGHT + .9, .12)])
    # bóng tấm lưới loé rồi tắt
    s["ghost"] = track(t, [(BUILT + .15, 0), (BUILT + .55, 1), (BUILT + .95, .8), (BUILT + 1.55, 0)])
    s["loose"] = track(t, [(TEMP - .1, 0), (TEMP + .5, 1), (THREADS + .6, 1), (TRAP + .3, 0)])
    s["shed"] = max(0.0, t - (TEMP + .7))
    s["call"] = (max(0.0, t - (CALL - .1)), track(t, [(CALL - .1, 0), (CALL + .15, 1), (TEMP, 1), (TEMP + .5, 0)]))
    s["dust"] = track(t, [(STRANGE - .3, .75), (STRANGE + .6, 1.0), (NETIN, 1.0), (DISS, 1.9), (THREADS + .6, 1.5), (TIGHT, .8), (NEXT, 1.25)])
    s["gather"] = ramp(t, THREADS - .55, THREADS + .55)   # bụi tụ về nút lưới
    s["grow"] = max(0.0, (t - (THREADS - .05)) / 1.7)     # sợi mọc
    s["net"] = 1.0 if t >= THREADS - .05 else 0.0
    s["trap"] = ramp(t, TRAP - .35, TRAP + .75)
    s["tight"] = track(t, [(TIGHT - .05, 0), (TIGHT + .48, 1.09), (TIGHT + .64, .95), (TIGHT + .82, 1.0)])
    s["seal"] = track(t, [(TIGHT + .35, 0), (TIGHT + .6, 1), (SONET + .5, 0)])
    return s

def state(clip, t): return hand(t) if clip == "hand" else vessel(t)

def frames(clip, fps):
    n = int(round(DUR * fps))
    if clip == "hand": return [i for i in range(n) if i / fps < IN[1] or i / fps >= OUT[0]]
    return [i for i in range(n) if IN[0] <= i / fps < OUT[1]]
