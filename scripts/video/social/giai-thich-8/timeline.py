"""Dòng thời gian Video 8: state(t) -> thông số một khung. Thuần Python (post.py dùng chung để chiếu nhãn)."""
import json, math, os
import paths, rig
import numpy as np

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c.get("sub", c["start"]) for c in T["chunks"]]
# 0 freezing,1 jaw,2 and you're not,3 doing it,4 brain,5 over,6 deep,7 thermostat,8 senses,9 cold,10 orders,11 squeeze,
# 12 again,13 not move,14 heat,15 chest,16 hardest,17 full,18 makes,19 five,20 rest,21 fear,22 tremble,23 stress,24 ready,
# 25 tonight,26 cold,27 and

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def posed(p): return tuple(float(x) for x in rig.pose(np.array([p]))[0][0])
HYPO = posed((-.0006, -.1012, 1.5420))
MOUTH = posed((0.0, -.176, 1.462))

def v(x, y, z, az, el, h, at=.43, roll=0, lens=85): return (x, y, z, az, el, h, at, roll, lens)
HOOK = v(.005, -.14, 1.385, 17, 3, .80, .43, -3)
# (tên, bắt đầu, máy đầu, máy cuối): mỗi dòng một góc máy, không quá 4 giây
SHOTS = [
    ("hook", 0.0, HOOK, HOOK),
    ("jaw", C[1] - .05, v(0, -.15, 1.470, 22, 2, .37, .44, 5), v(0, -.15, 1.470, 22, 2, .37, .44, 5)),
    ("side", C[2] - .05, v(.0, -.13, 1.350, -48, 8, .90, .44, 3), v(.0, -.13, 1.350, -48, 8, .90, .44, 3)),
    ("brain", C[4] - .06, v(0, -.085, 1.500, 74, 4, .50, .42, -3), v(0, -.09, 1.515, 70, 4, .40, .42, -2)),
    ("dive", C[6] - .05, v(*HYPO, 46, 8, .30, .43, 6), v(*HYPO, 62, 4, .150, .43, 2)),
    ("hypo", C[8] - .05, v(*HYPO, 82, 0, .115, .43, -6), v(*HYPO, 74, 2, .090, .43, -3)),
    ("cord", C[10] - .06, v(0, -.02, 1.380, 146, 8, .62, .44, -4), v(0, -.03, 1.250, 158, 6, .66, .44, -2)),
    ("pec", C[12] - .10, v(.060, -.16, 1.270, 34, 6, .46, .46, -10), v(.062, -.16, 1.274, 20, 4, .38, .46, -7)),
    ("heat", C[14] - .05, v(0, -.15, 1.200, -34, -12, .66, .46, 6), v(0, -.15, 1.215, -26, -10, .57, .46, 5)),
    ("chest", C[15] - .05, v(0, -.12, 1.250, 24, 3, .72, .45, 0), v(0, -.11, 1.250, 62, 4, .72, .45, 0)),
    ("back", C[16] - .02, v(0, -.06, 1.250, 138, 7, .72, .45, 0), v(0, -.06, 1.255, 184, 8, .68, .45, 0)),
    ("quiet", C[16] + .92, v(0, -.12, 1.290, 0, 2, .90, .45, 0), v(0, -.12, 1.295, 0, 2, .84, .45, 0)),
    ("power", C[17] - .04, v(0, -.11, 1.310, -8, -3, 1.22, .625, 0), v(0, -.11, 1.310, -8, -3, 1.22, .625, 0)),
    ("glow", C[20] - .04, v(.0, -.14, 1.400, 26, -14, .68, .45, -5), v(.0, -.14, 1.400, 26, -14, .68, .45, -5)),
    ("fear", C[21] - .06, v(.02, -.11, 1.210, -22, 3, .64, .36, 4), v(.02, -.11, 1.210, -12, 3, .55, .36, 3)),
    ("adrenal", C[23] - .05, v(0, -.085, 1.075, 162, 12, .40, .44, -4), v(0, -.11, 1.190, 196, 6, .92, .44, 0)),
    ("tonight", C[25] - .05, HOOK, HOOK),
]
NAMES = [s[0] for s in SHOTS]

def start(name): return SHOTS[NAMES.index(name)][1]

def shot_at(t):
    i = max(k for k, s in enumerate(SHOTS) if t >= s[1] - 1e-6)
    a = SHOTS[i][1]; b = SHOTS[i + 1][1] if i + 1 < len(SHOTS) else DUR - 1 / 30
    return i, max(0.0, min(1.0, (t - a) / (b - a)))

def cam(t):
    i, u = shot_at(t); a, b = SHOTS[i][2], SHOTS[i][3]
    x = .5 * u + .5 * ss(u)
    if i == len(SHOTS) - 1: x = ss(u / .92)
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

def contraction(t, rate=3.3):
    """Co dồn dập: lên nhanh, nhả chậm; 0..1."""
    u = (t * rate) % 1.0
    return ss(u / .22) if u < .22 else 1 - ss((u - .22) / .6)

def heartbeat(t, rate=2.3):
    u = (t * rate) % 1.0
    return math.exp(-((u - .12) / .08) ** 2) + .6 * math.exp(-((u - .36) / .07) ** 2)

# những gì hiện trong mỗi góc máy (không nêu = 0)
PERSON = dict(skin=1.0, shirt=1.0, pants=1.0, eyes=1.0)
INSIDE = dict(skin=.55, pants=.6, eyes=.6)
MUS = dict(m_pec=1.0, m_trunk=1.0, m_back=1.0, m_lats=1.0, m_arm=1.0, m_other=1.0, m_head=.3)
def look(*d, **kw):
    out = {}
    for x in d: out.update(x)
    out.update(kw); return out
CLEAN = dict(skin=.6, pants=.6, eyes=.6, solid=1.0, m_pec=1.0, m_trap=.45, m_delt=1.0, m_lats=.3)
SNOW4 = ("hook", "jaw", "side", "tonight")           # người run trong tuyết: cơ chớp cam bên trong
COLD = look(PERSON, m_pec=2.4, m_delt=1.9, m_arm=.5, m_trap=.6, teeth=.16)
LOOKS = {
    "hook": look(COLD), "jaw": look(COLD, teeth=.5, m_arm=.4), "side": look(COLD), "tonight": look(COLD),
    "brain": look(skin=.8, eyes=.8, shirt=.25, pants=.25, brain=.75, halo=.8, hypo=.8),
    "dive": look(skin=.30, brain=.62, hypo=1.0, halo=.85, bone=.12),
    "hypo": look(brain=.30, hypo=1.0, halo=.55),
    "cord": look(skin=.45, pants=.4, bone=.85, cord=1.0, brain=.55, m_back=.22, m_lats=.18, m_pec=.25, m_trunk=.14),
    "pec": look(CLEAN, m_back=0.0), "heat": look(CLEAN, INSIDE, skin=.65, m_trap=0.0),
    "chest": look(CLEAN, INSIDE, skin=.62, m_trap=0.0), "back": look(CLEAN, INSIDE, skin=.66, m_back=.05, m_pec=.7, m_trap=1.0, m_lats=.85),
    "quiet": look(MUS, skin=.14, pants=.1, m_pec=.55, m_trunk=.6, m_back=.3, m_lats=.3, m_arm=.25, m_other=.15, m_head=0.0),
    "power": look(PERSON, MUS, m_pec=.75, m_trunk=.6, m_back=.6, m_lats=.6, m_arm=.45, m_other=.3, shirt=.5, skin=.7, m_head=0.0),
    "glow": look(PERSON, MUS, m_pec=.6, m_trunk=.5, m_back=.5, m_lats=.5, m_arm=.4, m_other=.3, shirt=.55, skin=.75, m_head=.05),
    "fear": look(skin=.5, shirt=.25, pants=.5, eyes=.6, heart=1.0, bone=.35, horm=.8, adrenal=.8, kidney=.5, m_pec=.14, m_trunk=.1),
    "adrenal": look(skin=.42, pants=.4, bone=.25, kidney=1.0, adrenal=1.0, horm=1.0, m_pec=.5, m_trunk=.4, m_back=.25,
                    m_lats=.22, m_arm=.45, m_other=.3, heart=.45),
}
KEYS = ("skin", "shirt", "pants", "eyes", "solid", "brain", "bone", "hypo", "halo", "cord", "kidney", "adrenal", "heart", "horm",
        "m_pec", "m_trunk", "m_back", "m_lats", "m_arm", "m_other", "m_head",
        "m_trap", "m_delt", "teeth")

def state(t):
    i, u = shot_at(t); name = NAMES[i]; t0 = SHOTS[i][1]
    s = dict(t=t, shot=i, name=name, u=u, cam=cam(t))
    for k in KEYS: s[k] = LOOKS[name].get(k, 0.0)
    if name not in SNOW4 + ("pec", "heat", "chest", "back"):
        s["m_trap"], s["m_delt"] = s["m_back"], s["m_arm"]
    s["solid_set"] = ("pec", "trap", "delt", "lats")
    s["fw"] = {"arm": .45, "other": .25, "head": .0}
    s["tau"], s["boost"], s["ff"] = t, 1.0, {}
    s["curl"] = 0.0 if name in ("cord", "pec", "heat", "chest", "back", "quiet", "adrenal", "fear") else 1.0
    s["warm"], s["owarm"], s["mwarm"] = 0.0, 0.0, 0.0
    s["shiver"], s["squeeze"], s["flash"], s["wave"], s["head"] = 1.35, 0.0, 0.0, 0.0, -1.0
    s["sig"], s["nerve"], s["beat"], s["hhead"] = 2.0, 0.0, 0.0, 2.0
    if name == "brain":
        s["halo"] = .9 * ramp(t, C[4] + .25, C[5] + .25); s["hypo"] = s["halo"]; s["shiver"] = .5
    if name in ("dive", "hypo"): s["shiver"] = 0.0
    if name == "cord":
        s["sig"] = track(t, [(t0, 0.02), (t0 + 1.25, 1.05), (t0 + 2.3, 1.6)]); s["nerve"] = ramp(t, C[11] - .1, C[11] + .4)
        s["flash"] = .5 * ramp(t, C[11] + .5, C[11] + .9) * contraction(t)
    if name in ("pec", "heat", "chest", "back", "quiet"):
        k = contraction(t, 2.8 if name != "quiet" else 1.5)
        s["squeeze"] = k; s["mwarm"] = 1.0; s["shiver"] = .45
        s["flash"] = k * {"pec": .12, "heat": .24, "chest": .16, "back": .16, "quiet": .65}[name]
        s["head"] = ((t * 2.8) % 1.0) * 1.4 - .2; s["wave"] = .55 if name != "quiet" else 0.0
        if name == "pec": s["mwarm"] = .55 + .45 * ramp(t, t0, C[13] + .3)
        if name == "heat": s["warm"] = .25 + .6 * ramp(t, t0, t0 + 1.0)
        if name in ("chest", "back"): s["warm"] = .0; s["fw"] = {"arm": .2, "other": .1, "head": 0.0, "delt": 1.0, "trap": 1.0}
        if name == "quiet": s["mwarm"] = .9; s["shiver"] = .6
    if name in ("power", "glow"):
        w = ramp(t, C[17] + .25, C[19] + .5)
        s["warm"] = s["mwarm"] = s["owarm"] = w
        k = contraction(t, 2.8); s["squeeze"] = k; s["flash"] = k * (.10 + .25 * w)
        s["shiver"] = 1.3
        for key in ("m_pec", "m_trunk", "m_back", "m_lats", "m_arm", "m_other", "m_head"): s[key] *= .35 + .65 * w
    if name == "fear":
        s["beat"] = heartbeat(t); s["shiver"] = .8; s["owarm"] = .3; s["mwarm"] = .3
        s["hhead"] = track(t, [(t0, 0.0), (t0 + 1.7, .55)])
    if name == "adrenal":
        s["beat"] = heartbeat(t); s["shiver"] = .9
        s["hhead"] = track(t, [(t0, 0.15), (t0 + 2.0, 1.15), (t0 + 2.6, 1.6)])
        s["mwarm"] = ramp(t, C[24] - .2, C[24] + .5); s["owarm"] = .4
        s["flash"] = .7 * ramp(t, C[24] + .1, C[24] + .5) * contraction(t, 3.0)
    if name in SNOW4:
        # tau liền mạch qua chỗ nối cuối -> đầu; cơ chớp lệch pha nhau (khoảng 3 lần/giây mỗi cơ), dồn theo đợt run
        tau = t - DUR if name == "tonight" else t
        s["tau"], s["boost"], s["mwarm"] = tau, 1.5, 1.0
        burst = .35 + .65 * max(0.0, math.sin(6.2832 * .72 * tau + 1.2)) ** .6
        for fam, ph in (("pec", -2.07), ("delt", -1.0), ("arm", .9), ("trap", -1.5)):
            f = burst * (.5 + .5 * math.sin(6.2832 * 2.9 * tau + ph)) ** 1.6
            s["ff"][fam] = f; s["m_" + fam] *= .25 + 2.0 * f
    return s
