"""Dòng thời gian Micro 6: state(t) -> thông số một khung. Thuần Python (post.py dùng chung).
Mỗi góc máy một cảnh, gốc toạ độ cách nhau theo trục x."""
import json, math, os
import paths

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 inside gut,1 stabbing,2 each other,3 needles / 4 needle waits,5 inside cell,6 spring / 7 touches,8 fires,
# 9 in about,10 5000th,11 second / 12 toxin,13 neighbor,14 die / 15 fight back,16 waits,17 stabbed,18 fires,19 again /
# 20 family,21 safe,22 carry,23 antidote / 24 war,25 keep,26 invaders / 27 now
NAMES = ("hook", "poison", "waits", "touch", "fire", "die", "stab", "counter", "family", "cure", "city", "body", "back")
START = [0.0, C[3] - .08, C[4] - .10, C[7] - .12, C[9] - .08, C[12] - .10, C[15] - .12, C[18] - .10,
         C[20] - .65, C[22] - .10, C[24] - .12, C[25] + .55, C[27] - .12]
END = dict(zip(NAMES, START[1:] + [DUR - 1 / 30]))
ST = dict(zip(NAMES, START))
OFF = {n: 100.0 * i for i, n in enumerate(NAMES[:-1])}; OFF["back"] = OFF["hook"]
FIRE = C[8] + .02          # kim bắn ở cảnh chạm
STAB = C[17] - .05         # con tím bị đâm
SHOTS_BACK = (C[18] + .12, C[18] + .72, C[18] + 1.32)   # ba cú bắn trả
NICK = C[20] + .55         # kim vào con cùng màu

# cảnh mở: tâm hai con, hướng kim (pháp tuyến của trục nghiêng 25 độ), điểm đâm vào con xanh
NORM = (.4226, 0.0, -.9063)
HOOK_A, HOOK_B = (-.25, 0.0, 1.22), (.25, 0.0, -.68)
HOOK_BASE = tuple(a - n * .35 for a, n in zip(HOOK_A, NORM))
def _along(p, d, k): return tuple(a + b * k for a, b in zip(p, d))
HOOK_HIT = _along(HOOK_BASE, NORM, .35 + 1.90 - .55)

def jabs(t):
    """Độ bắn của kim cảnh mở: đâm sẵn ở khung đầu, rút, đâm lại đúng chữ 'stabbing' và 'each other'."""
    if t >= DUR - .5: return 1.0
    v = 1.0
    for out, hit in ((.95, C[1] + .05), (C[1] + .9, C[2] + .12)):
        if out <= t < hit + .1:
            v = 1 - .7 * ss((t - out) / .25) if t < hit else .3 + .7 * ss((t - hit) / .09)
    return v

def jab_flash(t):
    k = 0.0
    for h in (0.0, C[1] + .12, C[2] + .19, DUR - .12):
        d = t - h
        if 0 <= d < .7: k = max(k, math.exp(-d * 5.5))
        elif h > 1 and -.08 < d < 0: k = max(k, 1 + d / .08)
    return k

def flashes(shot, t):
    """Loé sáng 2D (hậu kỳ): [(điểm cục bộ của cảnh, độ mạnh, bán kính px, màu)]."""
    def hit(a, p, r, col, dur=.55):
        d = t - a
        return [(p, math.exp(-d * 6), r, col)] if 0 <= d < dur else []
    warm, cool = (255, 214, 140), (170, 225, 255)
    if shot in ("hook", "back"):
        k = jab_flash(t)
        return [(HOOK_HIT, k, 420, warm)] if k > .02 else []
    if shot == "poison": return [((.22, 0, .22), .55 + .12 * math.sin(t * 9), 230, warm)]
    if shot == "touch": return hit(FIRE + .08, (-.12, 0, 0), 380, warm)
    if shot == "fire": return hit(C[9] + .15, (-.45, 0, .05), 300, cool, .8) + hit(C[10] + .55, (.45, 0, .05), 420, warm, .9)
    if shot == "stab": return hit(STAB + .08, (.18, 0, .20), 360, warm)
    if shot == "counter":
        return [x for a, p in zip(SHOTS_BACK, COUNTER) for x in hit(a + .1, (p[0] * .72, p[1] * .72, 0), 300, (255, 150, 240))]
    if shot == "family": return hit(NICK + .1, (.32, 0, .33), 240, warm)
    return []

COUNTER = ((-1.05, 2.05), (1.65, -.25), (-1.05, -1.40))

HOOK = ((.0, 0, .24), 8, 6, 5.25, .40)

def shots():
    K = lambda i, keys, lens, f: (NAMES[i], "hook" if NAMES[i] == "back" else NAMES[i], START[i], lens, f, keys)
    return [
        K(0, [HOOK, ((.05, 0, .0), 2, 3, 4.9, .45)], 70, 1.6),
        K(1, [((.12, 0, .12), -16, 8, 3.7, .45), ((.32, 0, .28), -8, 6, 2.9, .45)], 80, 1.0),
        K(2, [((.0, 0, .05), -20, 8, 4.8, .41), ((.0, 0, -.1), 4, 6, 4.1, .41), ((.0, 0, -.18), 15, 5, 3.8, .41)], 75, 2.4),
        K(3, [((-.25, 0, .15), 6, 40, 6.6, .45), ((.25, 0, .0), -5, 30, 4.8, .45)], 60, 1.6),
        K(4, [((-.22, 0, .05), -30, 9, 3.8, .43), ((.0, 0, .0), -8, 6, 3.25, .43)], 70, 1.2),
        K(5, [((-.1, 0, .05), 16, 8, 3.3, .44), ((.1, 0, .0), 2, 6, 5.0, .44)], 60, 2.0),
        K(6, [((.0, 0, .45), -10, 4, 6.0, .39), ((.0, 0, .15), 6, 3, 5.0, .39)], 65, 1.8),
        K(7, [((.1, 0, .0), 14, 48, 8.2, .41), ((.1, 0, .0), -10, 58, 7.4, .41)], 55, 2.6),
        K(8, [((.0, 0, .02), -8, 4, 5.4, .40), ((.06, 0, .06), -2, 3, 4.6, .39)], 85, 1.4),
        K(9, [((.0, 0, .0), 22, 14, 3.1, .44), ((.05, 0, .0), 6, 9, 2.6, .44)], 70, 1.6),
        K(10, [((.0, 2.0, .3), -6, 50, 9.0, .47), ((.0, 4.0, .3), 5, 38, 13.0, .45)], 35, 4.0),
        K(11, [((.0, -.1, 1.00), -14, 3, .95, .45), ((.0, -.1, 1.09), 6, 2, 1.42, .45)], 70, 6.0),
        K(12, [((.05, 0, .05), 22, 10, 2.6, .44), ((.0, 0, .05), 10, 7, 4.3, .45), HOOK], 70, 1.6),
    ]

def cam_of(key, lens):
    tg, az, el, h, at = key
    return dict(target=tg, az=az, el=el, h=h, at=at, lens=lens)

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
