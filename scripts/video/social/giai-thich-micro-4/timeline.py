"""Dòng thời gian Micro 4: state(t) -> thông số một khung. Thuần Python (post.py dùng chung).
Cảnh: 'face' (mặt thủy tinh, x=0), 'follicle' (nang lông nửa bổ, x=40), 'night' (mặt da ban đêm, x=80),
'mother' (mẹ và bé, x=120)."""
import json, math, os
import paths
from shape import ss

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["sub"] if "sub" in c else c["start"] for c in T["chunks"]]
# 0 something,1 face,2 now / 3 mites,4 third,5 millimeter,6 beside,7 hairs / 8 oil,9 makes /
# 10 night,11 wake,12 crawl,13 pore,14 mate / 15 run,16 melatonin,17 yours /
# 18 probably,19 mother,20 birth / 21 adult,22 has,23 harmless,24 still there
CUT1, CUT2, CUT3, CUT4 = C[3] - .12, C[10] - .22, C[18] - .22, C[21] - .14
FOL, NIGHT, MOM = 40.0, 80.0, 120.0
# đo trên lưới đầu (face.py): cánh mũi phải của người xem thấy bên phải khung
ALA = (.0165, -.1310, 1.5215)

def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def scene_of(t):
    return "face" if t < CUT1 or t >= CUT4 else "follicle" if t < CUT2 else "night" if t < CUT3 else "mother"

# (tx, ty, tz, az, el, h, at)
HOOK = (0.0, -.03, 1.548, 20, 4, .385, .40)

def cam_keys():
    X, Y, M = FOL, NIGHT, MOM
    ax, ay, az = ALA
    return {
        "open": [(0, *HOOK), (C[1], .002, -.05, 1.546, 22, 4, .33, .41), (C[2], ax * .7, -.11, 1.530, 26, 5, .17, .42),
                 (C[2] + .55, ax, ay, az, 30, 6, .075, .42), (CUT1 + .3, ax, ay, az, 32, 7, .012, .42)],
        "follicle": [(CUT1 - .2, X, 0, -.55, -16, 20, 5.6, .42), (C[4], X, 0, -1.02, -11, 14, 3.3, .41),
                     (C[6], X, 0, -1.10, -6, 12, 3.0, .41), (C[8] - .2, X + .05, 0, -1.12, 2, 12, 3.0, .41),
                     (C[9], X + .22, 0, -1.12, 8, 13, 2.95, .41), (CUT2 + .3, X + .18, 0, -1.08, 12, 15, 3.2, .41)],
        "night": [(CUT2 - .2, Y + .25, .25, 0, -10, 33, 4.2, .44), (C[11], Y + .66, .25, .05, -8, 27, 3.1, .47),
                  (C[13], Y + .62, .04, .08, -3, 25, 2.75, .47), (C[14] + .6, Y + .20, -.08, .10, 3, 24, 2.65, .47),
                  (C[16], Y + .02, -.12, .12, 4, 25, 2.65, .47), (C[17] - .2, Y, -.14, .18, 0, 26, 2.45, .47),
                  (CUT3 + .3, Y - .02, -.18, .22, -2, 25, 2.15, .47)],
        # mẹ cúi áp môi vào đỉnh đầu bé: thấy trọn mặt nghiêng của mẹ và đầu - thân bé
        "mother": [(CUT3 - .2, M + .018, -.02, 1.458, -4, 2, .55, .39), (C[19], M + .022, -.03, 1.460, -1, 2, .52, .39),
                   (CUT4 + .3, M + .027, -.04, 1.460, 2, 2, .475, .39)],
        "close": [(CUT4 - .1, .004, -.09, 1.535, 30, 5, .17, .41), (C[23], 0, -.05, 1.545, 24, 4, .31, .40),
                  (DUR - .06, *HOOK)],
    }

CAMS = cam_keys()

def cam(t):
    name = scene_of(t)
    if name == "face": name = "open" if t < CUT1 else "close"
    keys = CAMS[name]
    v = list(keys[-1][1:]) if t >= keys[-1][0] else list(keys[0][1:])
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            x = (t - a[0]) / (b[0] - a[0]); x = .35 * x + .65 * ss(x)
            v = [p + (q - p) * x for p, q in zip(a[1:], b[1:])]
            if name in ("open", "close"): v[5] = math.exp(math.log(a[6]) + (math.log(b[6]) - math.log(a[6])) * x)
            break
    lens = {"follicle": 65, "night": 60, "mother": 75}.get(name, 75)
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

# ---- mite: vị trí trong từng cảnh (thuần Python để nhãn bám theo)
# (x, y, z, lắc) trong nang, đầu chúc xuống
FOL_MITES = ((-.45, -.24, -1.18, 0.0), (.40, -.20, -1.40, 2.1))

def fol_mite(i, t):
    x, y, z, ph = FOL_MITES[i]
    eat = ramp(t, C[8], C[9]) * (1 if i == 1 else 0)
    return (FOL + x + .015 * math.sin(t * 1.3 + ph) + .07 * eat, y, z + .045 * math.sin(t * .9 + ph) + .08 * eat)

PORES = ((-1.05, 1.10), (.00, 1.75), (-.85, -.95), (.25, -1.10), (1.00, .45), (-.08, -.15),
         (.72, -.62), (1.35, 1.7), (-1.9, .1), (2.0, -.3), (-1.2, 2.8), (1.0, 3.0), (-2.6, 1.8), (2.4, 1.8))
# đường bò: (lỗ đi, lỗ đến, lệch giữa đường, lúc đi, lúc tới). Con số 2 là con chính, ở giữa khung.
def night_paths():
    return [((-1.05, 1.10), (-.10, 1.65), (-.55, 1.05), C[11] + .2, C[14] + 2.0),
            ((-.85, -.95), (.12, -1.08), (-.40, -.75), C[11] + .6, C[16] + .8),
            ((1.00, .45), (.00, -.12), (.62, -.05), C[11] - .1, C[16]),
            ((.25, -1.10), (1.45, -.95), (.80, -.62), C[11] - .3, C[15])]

PATHS = night_paths()

def night_mite(i, t):
    """(vị trí đáy thân, hướng rad, độ trồi khỏi lỗ 0..1, quãng đã bò)."""
    a, b, m, t0, t1 = PATHS[i]
    out = 1.0                       # ve đã ở ngoài sẵn: chui từ lỗ sẽ bị tấm da cắt ngang thân, lộ vỏ hở
    u = ramp(t, t0, t1)
    def q(u): return [(1 - u) ** 2 * a[k] + 2 * u * (1 - u) * m[k] + u * u * b[k] for k in (0, 1)]
    p, p2 = q(u), q(min(1, u + .01)) if u < .99 else q(u)
    p1 = q(max(0, u - .01))
    head = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
    if i == 2:   # quay đầu về phía máy
        k = ramp(t, C[17] - .15, C[17] + .65)
        want = -math.pi / 2 - .60
        head += (math.atan2(math.sin(want - head), math.cos(want - head))) * k
    return (NIGHT + p[0], p[1], 0.0), head, out, u * 2.6 + .12 * t

def mel_hero(t):
    """Một giọt melatonin lớn để gắn nhãn: nhô khỏi da rồi trôi vào con ve gần nhất."""
    born, go = ramp(t, C[15], C[16]), ramp(t, C[17] - .1, C[17] + .6)
    a = (NIGHT - .46, .42, .15 + .42 * born); b = night_mite(2, t)[0]
    return tuple(p + (q - p) * go for p, q in zip(a, (b[0], b[1], .3))), born * (1 - ramp(go, .8, 1.0))

def state(t):
    s = dict(t=t, scene=scene_of(t), cam=cam(t))
    face_state(t, s); fol_state(t, s); night_state(t, s); mom_state(t, s)
    return s

def face_state(t, s):
    p = t / DUR * 6.2832
    s["turn"] = math.sin(p)
    s["dots"] = track(t, [(0, .55), (C[1], 1.0), (C[2] + .2, .8), (CUT1, .6), (CUT4, .6), (C[21] + .3, 1.0),
                          (C[24], 1.0), (DUR - .1, .55)])
    s["spread"] = track(t, [(CUT4 - .1, 1.0), (CUT4, .3), (C[22], 1.0)])             # đốm lan khắp mũi trán; khung cuối = khung đầu
    s["ala"] = track(t, [(0, 0), (C[2] - .5, 0), (C[2], 1.0), (CUT1 + .2, 1.0), (CUT1 + .3, 0)])

def fol_state(t, s):
    s["mite_hot"] = track(t, [(C[3] - .3, .45), (C[3] + .2, 1.0), (CUT2, 1.0)])
    s["hair_hot"] = track(t, [(C[6] - .2, .35), (C[7], 1.0), (C[8], .5)])
    s["fed"] = ramp(t, C[8] + .25, C[9] + .9)
    s["oil_hot"] = track(t, [(C[7] + .3, .35), (C[8] + .1, 1.0), (CUT2, 1.0)])
    s["flow"] = max(0.0, t - (C[8] - .5))

def night_state(t, s):
    s["moon"] = track(t, [(CUT2, .5), (C[11], 1.0)])
    s["wake"] = ramp(t, C[11] - .15, C[11] + .6)
    s["mel"] = ramp(t, C[15] - .1, C[16] + .4)
    s["absorb"] = ramp(t, C[15] + .6, C[17] + .2)
    s["look"] = ramp(t, C[17] - .15, C[17] + .65)

def mom_state(t, s):
    s["pass"] = max(0.0, t - (C[18] + .5))
