"""Dòng thời gian Video Micro 2 (DNA): mốc phụ đề đo thật (timing.json), cửa sổ từng cảnh, hàm nội suy. Không cần Blender."""
import paths, json, math, os

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]; C = [c.get("sub", c["start"]) for c in T["chunks"]]
(TWO, INSIDE, SMALL, STRETCH, TALLER, FITS, HUNDREDTH, FIRST, SPOOLS, COIL, GATHER, SPECK, NEED, UNWIND, READS,
 STRANGE, NEARLY, SAME, EYE, PAGES, BOOK, FOLDED) = C

# (cảnh, bắt đầu, hết). Hai cảnh liền nhau chồng lên nhau = đoạn mờ chuyển.
SHOTS = [("cell", 0.0, STRETCH + .12), ("tall", STRETCH - .28, FIRST + .12), ("dna", FIRST - .28, COIL + .22),
         ("fold", COIL - .18, NEED + .12), ("dna", NEED - .28, STRANGE + .12), ("twins", STRANGE - .28, BOOK + 1.05),
         ("cell", BOOK + .45, DUR)]

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def lerp(a, b, k): return a + (b - a) * k
def track(t, keys, log=False):
    """Khoá (t, giá trị); log: nội suy theo tỉ lệ (dùng cho độ phóng)."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b:
            k = ramp(t, a, b)
            return va * (vb / va) ** k if log else va + (vb - va) * k
    return keys[-1][1]

# ---------- tế bào đầu / cuối phim ----------
H0, V = 3.85, .2         # độ cao khung nhìn lúc t=0 và tốc độ lao vào (ln/giây) -> cuối phim khớp đầu phim
def cell_h(t):
    if t > DUR / 2: return H0 * math.exp(V * (DUR - t))
    a = max(0.0, t - .4)                      # lao nhanh dần, liên tục từ khung 0
    return max(.92, H0 * math.exp(-V * t - .036 * a ** 2.1))

def frames(clip, fps):
    n = int(round(DUR * fps))
    return [i for i in range(n) if any(c == clip and a <= i / fps < b for c, a, b in SHOTS)]

# ---------- hai tế bào lớn: vị trí và máy quay (crowd.py dựng hình, post.py dán nhãn theo) ----------
HERO = {"eye": (-.694, 0.0, .568), "liver": (.694, 0.0, -.577)}
TWIN_LENS = 50

def hero_pos(key, t):
    merge = ramp(t, BOOK - .05, BOOK + .85); n = list(HERO).index(key); x, y, z = HERO[key]
    return (x * (1 - merge), y * (1 - merge) + n * .03, z * (1 - merge) + .03 * math.sin(t * 1.7 + n * 2) * (1 - merge))

def twins_cam(t):
    """(x, z, h, az, el): bắt đầu gần một tế bào, lùi lướt qua cả đám, rồi áp vào hai tế bào."""
    merge = ramp(t, BOOK - .05, BOOK + .85); push = ramp(t, EYE - .5, EYE + .55)
    wide = track(t, [(STRANGE - .3, 5.6), (NEARLY, 8.6), (EYE - .5, 15.5)], log=True)
    h = wide * (6.19 / wide) ** push
    h *= 1 - .035 * ramp(t, EYE + .5, BOOK)
    k = 1 - push
    x = track(t, [(STRANGE - .3, -.6), (NEARLY, -.3), (EYE - .4, .7)]) * k
    z = track(t, [(STRANGE - .3, .5), (NEARLY, .2), (EYE - .4, -.8)]) * k
    if merge > 0: h = h * (cell_h(t) / h) ** merge
    return x, z, h, 7 * math.sin((t - STRANGE) * .55) * (1 - merge), 2.0 * math.sin(t * .8) * (1 - merge)
