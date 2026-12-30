"""Dòng thời gian: state(clip, t) -> mọi thông số của một khung. clip = 'intro' | 'body' (mốc theo cụm chữ đo được)."""
import json, math, os

WORK = "/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/b2"
T = json.load(open(os.path.join(WORK, "timing.json")))

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a)) if b > a else float(t >= a)
def track(t, keys):
    """keys = [(t, v), ...]; chuyển mượt giữa hai mốc liền nhau."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

def cam(t, keys):
    """keys = [(t, (tx, ty, tz), az, el, h, at)]; pha tuyến tính + mượt để máy không bao giờ đứng hẳn."""
    flat = [(k[0], (*k[1], *k[2:])) for k in keys]
    v = flat[-1][1]
    if t <= flat[0][0]: v = flat[0][1]
    else:
        for (a, va), (b, vb) in zip(flat, flat[1:]):
            if t <= b:
                x = (t - a) / (b - a); x = .3 * x + .7 * ss(x); v = [p + (q - p) * x for p, q in zip(va, vb)]; break
    return dict(target=tuple(v[:3]), az=v[3], el=v[4], h=v[5], at=v[6])

def marks(clip, seg):
    """(đầu, cuối) của từng cụm chữ trong một đoạn."""
    c = [x for x in T[clip]["chunks"] if x["seg"] == seg]
    return [x["start"] for x in c], [x["end"] for x in c]

# h: chiều cao khung hình nhìn được (m); at: vị trí điểm ngắm tính từ mép trên
HOOK = ((0, -.050, 1.462), 66, 3, .66, .42)  # khung 0 và cũng là khung cuối (lặp)
OFF = dict(close=0.0, lung=.5, neck=(0, 1), nose=(0, 1), mouth=(0, 1), br=0.0, ring=0.0, beam=0.0, flash=0.0,
           phi=0.0, tube=0.0, valve=1.0, valve_a=0.0, amber=0.0, dim=0.0, waves=0.0, scar=0.0, bounce=0.0)

def intro(t):
    d = T["intro"]["dur"]; a, e = marks("intro", 1)
    s = dict(OFF)
    s["cam"] = cam(t, [(0, *HOOK), (1.25, (0, -.040, 1.468), 58, 2, .33, .42), (a[1], (0, -.040, 1.466), 54, 2, .31, .42),
                       (e[1] + .15, (0, -.030, 1.350), 40, 3, .70, .42), (a[2] + .2, (0, -.035, 1.360), 44, 3, .66, .42),
                       (a[4], (0, -.060, 1.405), 58, 4, .42, .43), (d, (0, -.066, 1.400), 64, 4, .36, .43)])
    s["close"] = track(t, [(0, .30), (.95, 1.0)])
    stop = a[1] - .05  # "You can't breathe": khí tắt
    s["nose"] = (1.15, track(t, [(stop, 1.0), (stop + .55, 0.0)]))
    s["bounce"] = track(t, [(.3, 0), (.6, 1), (stop, 1), (stop + .35, 0)])
    s["br"] = track(t, [(0, .45), (stop, .45), (stop + .7, 0)])
    s["lung"] = track(t, [(0, .45), (stop, .42), (stop + .9, 0.0)])
    # "But there's a way...": vòng sáng nhỏ loé trước cổ, chưa thấy ống
    s["flash"] = track(t, [(a[2] + .15, 0), (a[2] + .45, .45), (a[3], .3), (a[4], 1.0), (e[4], .8)])
    return s

def body(t):
    d = T["body"]["dur"]
    a2, e2 = marks("body", 2); a3, e3 = marks("body", 3); a4, e4 = marks("body", 4)
    a5, e5 = marks("body", 5); a6, e6 = marks("body", 6); a7, e7 = marks("body", 7)
    s = dict(OFF)
    s["cam"] = cam(t, [
        (0, (0, -.050, 1.450), 76, 2, .60, .42), (a2[2], (0, -.040, 1.425), 72, 2, .66, .42),
        (e2[3], (0, -.035, 1.355), 62, 3, .68, .42), (a3[0] + 1.1, (0, -.040, 1.455), 58, 3, .46, .43),
        (e3[2], (0, -.030, 1.350), 46, 3, .68, .42), (a4[0] + 1.3, (0, -.045, 1.420), 54, 4, .52, .43),
        (a4[1] + .5, (0, -.055, 1.405), 60, 5, .40, .43), (e4[2], (0, -.058, 1.400), 66, 5, .36, .43),
        (a5[0] + .5, (0, -.085, 1.398), 80, 3, .37, .40), (e5[0] + .4, (0, -.080, 1.395), 76, 3, .35, .40),
        (a5[1] + .9, (0, -.050, 1.355), 56, 3, .60, .42), (e5[1], (0, -.045, 1.345), 46, 3, .66, .42),
        (a6[1] + .3, (0, -.065, 1.445), 70, 3, .48, .39), (e6[2], (0, -.070, 1.452), 76, 3, .45, .39),
        (a6[4], (0, -.075, 1.440), 68, 3, .46, .39), (e6[5], (0, -.080, 1.455), 74, 3, .50, .39),
        (a7[0] + 1.2, (0, -.075, 1.405), 70, 4, .50, .39), (d - .12, *HOOK)])
    # đường mũi bình thường: mũi -> họng -> phổi
    head = track(t, [(0, .02), (a2[1], .24), (a2[2], .50), (a2[3], .72), (e2[3] - .25, 1.15)])
    s["nose"] = (head, track(t, [(0, 1), (a4[0], 1), (a4[0] + 1.2, 0)]))
    s["br"] = track(t, [(a2[3], 0), (e2[3], 1), (a3[1], 1), (e3[2] - .2, 0)])
    s["lung"] = track(t, [(0, .42), (a2[3], .42), (e2[3], .72), (a3[1], .5), (e3[2], 0)])
    s["close"] = track(t, [(a3[0] + .1, 0), (a3[1], 1), (a6[3] + .1, 1), (e6[3] - .1, 0)])
    s["bounce"] = track(t, [(a3[0] + .7, 0), (a3[1], .8), (a4[0], .8), (a4[0] + .8, 0)])
    s["ring"] = track(t, [(a4[0] + .7, 0), (a4[1], 1), (e5[0] - .5, 1), (e5[0] + .2, 0)])
    s["beam"] = track(t, [(a4[2] - .2, 0), (a4[2] + .7, 1), (a5[0] + .6, 1), (a5[0] + 1.2, 0)])
    # ống trượt vào (đoạn 5), rút ra (đoạn 7)
    s["phi"] = track(t, [(a5[0] + .1, 115), (e5[0] - .05, 0), (a7[0] + .7, 0), (a7[1] + .7, 118)])
    s["tube"] = track(t, [(a5[0], 0), (a5[0] + .3, 1), (a7[1] + .2, 1), (a7[1] + 1.0, 0)])
    if t >= a5[1]:  # cao trào: sau nhịp im, khí ùa xuống và phổi sáng
        s["neck"] = (track(t, [(a5[1], 0), (a5[1] + 1.0, 1.15)]), track(t, [(a7[0], 1), (a7[0] + .8, 0)]))
        s["br"] = track(t, [(a5[1] + .6, 0), (a5[1] + 1.1, 1), (a7[0], 1), (a7[0] + .7, 0)])
        s["lung"] = track(t, [(a5[1] + .5, 0), (a5[1] + 1.25, 1.0), (e5[1] + .3, 1.0), (a6[1], .52)])
    s["dim"] = track(t, [(a6[1] - .2, 0), (a6[1] + .5, 1), (a6[4], 1), (a6[5], 0)])
    s["valve"] = track(t, [(a6[4], 1), (a6[4] + 1.1, 0)])
    s["valve_a"] = track(t, [(a6[4] - .1, 0), (a6[4] + .2, 1), (a7[1] + .2, 1), (a7[1] + 1.0, 0)])
    back = a6[5]
    s["mouth"] = (track(t, [(back - .35, 0), (back + .55, 1.15)]),
                  track(t, [(back - .35, 0), (back - .2, 1), (a7[0], 1), (a7[0] + .5, 0)]))
    s["waves"] = track(t, [(back + .2, 0), (back + .7, 1), (a7[0], 1), (a7[0] + .5, 0)])
    s["amber"] = track(t, [(back - .2, 0), (back + .4, 1), (a7[0], 1), (a7[0] + .6, 0)])
    if t >= a7[1]:  # khí trở lại đường mũi, họng thông: nối về khung đầu
        s["nose"] = (track(t, [(a7[1], 0), (a7[1] + 1.3, 1.15)]), 1.0)
        s["br"] = track(t, [(a7[1] + .9, 0), (e7[1], .7)])
        s["lung"] = track(t, [(a7[1] + .7, .5), (e7[1], .72), (d, .45)])
    s["scar"] = track(t, [(a7[1] + .5, 0), (a7[1] + 1.1, 1), (d - .6, 1), (d - .1, 0)])
    return s

def state(clip, t):
    s = intro(t) if clip == "intro" else body(t)
    s["t"] = t + (0 if clip == "intro" else 20.0)  # pha chuyển động khí/thở
    return s
