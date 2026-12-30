"""Dòng thời gian Video 9: state(t) -> thông số một khung. Thuần Python (post.py dùng chung để chiếu nhãn)."""
import json, math, os
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c.get("sub", c["start"]) for c in T["chunks"]]
# 0 something,1 in your throat,2 breathes,3 tonsils,4 solid,5 full,6 tunnels,7 food,8 dead cells,9 bacteria,10 some,11 stuck,
# 12 slowly,13 hardens,14 pale lump,15 tonsil stone,16 one set,17 scans,18 three in ten,19 had them,20 harmless,21 they can,
# 22 breath,23 not,24 just a stone,25 scientists,26 tested,27 alive,28 layers,29 oxygen,30 sugar,31 acid,32 one day,
# 33 cough,34 out,35 unless,36 still

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def cam(pos, target, lens, roll=0.0): return (*pos, *target, lens, roll)

ZC = -1.7
STONE_A = (-1.42, 5.98, -.18 + ZC)          # hốc trái (theo người xem): viên sỏi của khung đầu
STONE_C = (1.42, 5.98, -.18 + ZC)           # hốc phải: viên bị ho văng ra
HOOK = cam((-2.3, -30, -.5), (-.80, 5.0, -1.75), 128, -3)
XB, XC, XD, XE = 100.0, 200.0, 320.0, 420.0

def B(x, y, z): return (XB + x, y, z)

# (tên, bộ cảnh, bắt đầu, máy đầu, máy cuối)
SHOTS = [
    ("hook", "A", 0.0, HOOK, cam((-2.2, -26, -.5), (-1.0, 5.4, -1.80), 144, -5)),
    ("breathe", "A", C[2] - .12, cam((-2.6, -9.5, -1.0), (-1.30, 5.8, -1.90), 90, 6), cam((-2.2, -7.0, -1.3), (-1.38, 5.8, -1.92), 92, 3)),
    ("solid", "A", C[3] - .05, cam((0, -30, -1.2), (0, 6, -1.7), 138, 0), cam((0, -23, -1.4), (0, 6, -1.8), 138, 0)),
    ("cut", "B", C[5] - .08, cam(B(-24.0, -25, 3.0), B(-.9, .9, -.2), 76, -3), cam(B(-27.0, -25, 5.0), B(-1.0, .9, .1), 78, -2)),
    ("fall", "B", C[7] - .06, cam(B(-14, -21, 7.0), B(-2.4, 0, 2.6), 98, 5), cam(B(-11, -21, 4.0), B(-.5, 0, .2), 96, 3)),
    ("stuck", "B", C[10] - .05, cam(B(7, -22, 4.0), B(.7, .4, -1.9), 100, -5), cam(B(5, -19, 3.0), B(.8, .4, -2.0), 104, -3)),
    ("harden", "B", C[12] - .05, cam(B(-5, -20, 2.0), B(.9, .4, -2.0), 112, 2), cam(B(-2, -20, 1.0), B(.9, .4, -2.1), 122, 0)),
    ("people", "C", C[16] - .08, cam((XC, -330, 6), (XC, 0, -2), 80), cam((XC, -310, 3), (XC, 0, -3), 80)),
    ("breath", "A", C[20] - .05, cam((-13, -50, -1.4), (0, 1, -1.6), 62, 0), cam((-8, -41, -2.5), (-.2, 0, -2.0), 66, 0)),
    ("stone", "D", C[23] - .30, cam((XD - 6, -34, 4), (XD, 0, .2), 78, -5), cam((XD - 2, -28, 2), (XD, 0, .1), 84, 0)),
    ("alive", "D", C[25] - .05, cam((XD + 6, -24, -2), (XD, 0, .3), 80, 5), cam((XD + 1, -11, -.5), (XD, 0, 0), 62, 0)),
    ("plunge", "E", C[26] + .42, cam((XE + 3, -40, -1), (XE - .5, 3, -.3), 42, 24), cam((XE - 7, -13, -9), (XE + .3, 4, 0), 42, -12)),
    ("layers", "E", C[28] - .30, cam((XE - 9, -13, -10), (XE + .3, 4, .2), 44, -12), cam((XE - 12, -18, -12), (XE, 3, -.2), 46, -6)),
    ("sugar", "E", C[30] - .08, cam((XE + 10, -18, 8), (XE, 4, -.3), 54, 7), cam((XE + 5, -13, 6), (XE, 4.5, -.3), 56, 3)),
    ("ready", "A", C[32] - .10, cam((1.2, -33, -.6), (.1, 4.5, -1.75), 100, 0), cam((.9, -36, -.6), (.1, 4.5, -1.75), 100, 0)),
    ("fly", "A", C[34] + .30, cam((-26, -40, -1), (1.2, -3.0, -2.6), 66, 5), cam((-28, -46, -1), (2.0, -5.0, -3.2), 60, 3)),
    ("still", "A", C[35] - .06, cam((-2.4, -19, -.7), (-1.05, 5.6, -1.82), 112, 0), HOOK),
]
NAMES = [s[0] for s in SHOTS]
def start(name): return SHOTS[NAMES.index(name)][2]
def end(name):
    i = NAMES.index(name); return SHOTS[i + 1][2] if i + 1 < len(SHOTS) else DUR

COUGH = C[33] + .10          # cơn ho (co giật)
POP = C[34] - .04            # viên sỏi bật khỏi hốc
DIVE = C[26] + .42           # lao xuyên vỏ sỏi vào lòng (đầu cảnh plunge)

def shot_at(t):
    i = max(k for k, s in enumerate(SHOTS) if t >= s[2] - 1e-6)
    a = SHOTS[i][2]; b = SHOTS[i + 1][2] if i + 1 < len(SHOTS) else DUR - 1 / 30
    return i, max(0.0, min(1.0, (t - a) / (b - a)))

def camera(t):
    i, u = shot_at(t); name, _, t0, a, b = SHOTS[i]
    x = .55 * u + .45 * ss(u)
    if name == "plunge": x = 1 - (1 - u) ** 2.2
    p = [m + (n - m) * x for m, n in zip(a, b)]
    if name == "still":                                    # ghé sát viên sỏi còn lại rồi mới lùi về khung đầu
        k = .06 * ramp(t, t0, C[36]); r = ramp(t, C[36] - .1, DUR - .12); x = k + (1 - k) * r
        p = [m + (n - m) * x for m, n in zip(a, b)]
    if name == "alive":
        k = ramp(t, DIVE - .42, DIVE + .03) ** 2            # nhào vào
        dive = cam((XD - .2, -6.1, .1), (XD, 0, 0), 30, -8)
        p = [m + (n - m) * k for m, n in zip(p, dive)]
    pos, tgt = list(p[:3]), list(p[3:6])
    if name == "ready":                                    # lấy đà: lùi nhẹ, rồi giật tới theo cú bật
        p[6] *= 1 - .07 * ramp(t, C[32], COUGH) + (.14 * math.exp(-(t - POP) * 7) if t > POP else 0)
        tgt = list(p[3:6])
    if name == "ready" and t > COUGH:                      # rung khi ho: hai nhịp
        for t0c, amp in ((COUGH, .55), (POP, .9)):
            if t > t0c:
                d = math.exp(-(t - t0c) * 9) * amp
                pos[0] += d * math.sin((t - t0c) * 70); pos[2] += d * math.cos((t - t0c) * 55)
    return dict(pos=pos, target=tgt, lens=p[6], roll=p[7])

def _sub(a, b): return [x - y for x, y in zip(a, b)]
def _cross(a, b): return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
def _norm(a):
    n = math.sqrt(sum(x * x for x in a)); return [x / n for x in a]

def basis(c):
    f = _norm(_sub(c["target"], c["pos"])); r = _norm(_cross(f, (0, 0, 1))); u = _cross(r, f)
    cr, sr = math.cos(math.radians(c["roll"])), math.sin(math.radians(c["roll"]))
    r, u = [a * cr + b * sr for a, b in zip(r, u)], [-a * sr + b * cr for a, b in zip(r, u)]
    return f, r, u

def project(c, p, W=1080, H=1920):
    """-> (x, y, pixel trên một đơn vị dài) hoặc None nếu sau máy."""
    f, r, u = basis(c); d = _sub(p, c["pos"]); z = sum(a * b for a, b in zip(d, f))
    if z <= .1: return None
    k = c["lens"] / 36 * H / z
    return W / 2 + k * sum(a * b for a, b in zip(d, r)), H / 2 - k * sum(a * b for a, b in zip(d, u)), k

def breathe(tau):
    """Phập phồng: hít chậm, xẹp nhanh hơn; -1..1, chu kỳ 1,3 giây."""
    return math.sin(6.2832 * tau / 1.3 + .6 * math.sin(6.2832 * tau / 1.3))

def fly_pos(t):
    """Đường bay của viên sỏi sau khi bật khỏi hốc phải."""
    d = max(0.0, t - POP)
    if d < .16: k = (d / .16) ** 1.6; return [a + (b - a) * k for a, b in zip(STONE_C, (1.0, 3.0, -1.9))]
    e = d - .16
    return [1.0 + 4.2 * e, 3.0 - 17.0 * e + 3.0 * e * e, -1.9 + 1.3 * e - 7.5 * e * e]

COVER = cam((-2.3, -30, 2.2), (-.62, 5.0, 1.55), 104, -2)          # ảnh bìa: miệng nằm thấp, trên là nền xanh

def state(t):
    if t < 0:                                              # t âm = dựng khung cho bìa
        s = state(0.0); s["cam"] = dict(pos=list(COVER[:3]), target=list(COVER[3:6]), lens=COVER[6], roll=COVER[7])
        return s
    i, u = shot_at(t); name, sset, t0 = SHOTS[i][:3]
    tau = t - DUR if name == "still" else t                # nhịp thở liền mạch qua chỗ nối cuối -> đầu
    return dict(t=t, tau=tau, shot=i, name=name, set=sset, u=u, cam=camera(t), t0=t0, breath=breathe(tau))
