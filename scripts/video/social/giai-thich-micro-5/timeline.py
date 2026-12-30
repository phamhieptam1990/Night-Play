"""Dòng thời gian Micro 5: state(t) -> thông số một khung. Thuần Python (post.py dùng chung).
Cảnh: eye (mắt + sợi), glide/line (khổng lồ và hàng vi khuẩn), everest, mangrove, lone, city."""
import json, math, os
import paths
from shape import ss
from eyeshape import skin_y

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 look at,1 eyelash / 2 now look,3 next / 4 bacterium / 5 single cell / 6 line up,7 5000,8 ordinary,9 match /
# 10 imagine,11 person,12 everest / 13 lives,14 leaves,15 mangroves,16 guadeloupe /
# 17 scientists,18 thought,19 else / 20 inside,21 cell / 22 more,23 half,24 DNA / 25 don't,26 micro,27 see,28 just

# gốc toạ độ từng cảnh theo trục x
OFF = {"eye": 0.0, "glide": 40.0, "line": 40.0, "everest": 100.0, "mangrove": 200.0, "lone": 300.0, "city": 400.0}
HOOK = ((.44, -.40, .22), 12, 1, 3.75, .50)

def _on_skin(x, z): return (x, skin_y(x, z, .3) - .075, z)

# sợi khổng lồ cạnh đuôi mắt, song song hàng mi, nằm trên da (ba điểm điều khiển; nhãn bám theo)
EYE_FIL = (_on_skin(1.00, -.26), _on_skin(1.17, -.09), _on_skin(1.30, .20))

def look(tg, pos, lens, at):
    """Khoá máy từ vị trí đặt máy."""
    d = [p - q for p, q in zip(pos, tg)]; n = math.sqrt(sum(v * v for v in d))
    return (tg, math.degrees(math.atan2(d[0], -d[1])), math.degrees(math.asin(d[2] / n)), n * 36 / lens, at)

PERSON_H = .95

# (tên góc, cảnh, giây bắt đầu, ống kính, f-stop, [khoá: (đích, az, el, cao khung, vị trí dọc)])
def shots():
    mx, my, mz = EYE_FIL[1]
    return [
        ("eyeA", "eye", 0.0, 90, 1.6, [HOOK, ((.52, -.40, .22), 16, 2, 3.4, .49)]),
        ("eyeB", "eye", C[2] - .08, 90, 40.0, [((.78, -.35, .14), 18, 3, 2.45, .45), ((.98, -.30, .08), 22, 4, 1.95, .45)]),
        ("glide", "glide", C[5] - .25, 70, 0.6, [((-2.3, 0, .1), -38, 14, 4.6, .42), ((1.6, 0, .2), -30, 10, 3.9, .42)]),
        ("lineA", "line", C[6] - .12, 40, 1.6, [((.5, 3.0, .0), 9, 43, 9.0, .45), ((.7, 5.5, .0), 4, 39, 10.0, .45)]),
        ("lineB", "line", C[8] - .18, 60, 0.7, [((-.1, -.2, .25), 56, 17, 4.6, .45), ((.1, 3.2, .3), 49, 15, 5.2, .45)]),
        ("everA", "everest", C[10] - .14, 30, 4.0, [((-.9, 0, 2.3), 5, -5, 9.0, .60), ((.0, 0, 6.2), 1, -9, 12.5, .48)]),
    ] + everest_b() + [
        ("mangA", "mangrove", C[13] - .14, 32, 1.4, [((.0, 1.5, 2.3), -9, 9, 8.4, .46), ((.1, 1.0, 1.7), 3, 11, 6.8, .46)]),
        ("mangB", "mangrove", C[17] - 1.3, 50, 1.3, [((-1.0, -.55, .85), 38, 13, 2.7, .44), ((-.3, -1.0, .95), 18, 9, 2.0, .44),
                                                     ((.22, -1.2, 1.02), 4, 7, 1.7, .44)]),
        ("lone", "lone", C[19] + .55, 80, 0.8, [((.0, 0, .0), 14, 6, 6.0, .42), ((.05, 0, .1), 4, 3, 2.3, .42)]),
        ("cityA", "city", C[20] + .42, 30, 5.0, [((.0, 1.0, .5), -12, 27, 9.0, .47), ((.0, 9.0, .5), 6, 31, 12.5, .47)]),
        ("cityB", "city", C[24] - .40, 65, 4.0, [((.1, 2.75, 1.1), 14, 17, 4.3, .42), ((.12, 2.75, 1.2), -8, 13, 2.8, .42)]),
        ("back", "eye", C[25] - .12, 90, 8.0, [((mx, my, mz - .02), 24, 5, .55, .42), ((.78, -.45, .34), 19, 3, 2.2, .46), HOOK]),
    ]

def cam_of(key, lens):
    tg, az, el, h, at = key
    return dict(target=tg, az=az, el=el, h=h, at=at, lens=lens)

def _person():
    """Chân người bé đặt đúng vị trí trên khung đầu góc everA."""
    c = cam_of(((-.9, 0, 2.3), 5, -5, 9.0, .60), 30); lo, hi = -6.0, 6.0
    for _ in range(40):
        m = (lo + hi) / 2
        if project(c, (-.35, -3.6, m))[1] > 1290: lo = m
        else: hi = m
    return (-.35, -3.6, lo)

def everest_b():
    """Sau lưng người bé ngước lên người khổng lồ và đỉnh núi."""
    px, py, pz = PERSON
    return [("everB", "everest", C[12] - .45, 22, 8.0, [look((-.45, .4, pz + 2.45), (px + .55, -7.6, pz + .95), 22, .46),
                                                         look((-.25, .4, pz + 2.70), (px + .32, -7.0, pz + .85), 22, .46)])]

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

PERSON = _person()
SHOTS = shots()

def ramp(t, a, b): return ss((t - a) / (b - a))

def shot_at(t):
    i = 0
    while i + 1 < len(SHOTS) and t >= SHOTS[i + 1][2]: i += 1
    s = SHOTS[i]; end = SHOTS[i + 1][2] if i + 1 < len(SHOTS) else DUR - 1 / 30
    return s, max(0.0, min(1.0, (t - s[2]) / (end - s[2])))

def mix(a, b, k):
    if isinstance(a, tuple): return tuple(mix(x, y, k) for x, y in zip(a, b))
    return a + (b - a) * k

def cam(t):
    (name, scene, start, lens, fstop, keys), k = shot_at(t)
    n = len(keys) - 1; x = min(k * n, n - 1e-6); i = int(x); u = x - i
    u = u if n > 1 else .4 * u + .6 * ss(u)
    if n > 1: u = .3 * u + .7 * ss(u) if i == n - 1 else u
    tg, az, el, h, at = keys[i]; tg2, az2, el2, h2, at2 = keys[i + 1]
    target = mix(tg, tg2, u)
    return dict(target=(target[0] + OFF[scene], target[1], target[2]), az=mix(az, az2, u), el=mix(el, el2, u),
                h=math.exp(mix(math.log(h), math.log(h2), u)), at=mix(at, at2, u), lens=lens, fstop=fstop)

def state(t):
    s, k = shot_at(t)
    return dict(t=t, shot=s[0], scene=s[1], k=k, cam=cam(t))
