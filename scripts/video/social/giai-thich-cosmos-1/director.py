#!/usr/bin/env python3
"""Đạo diễn: từ mốc giọng (timing.json) sinh tham số từng khung cho máy dựng hố đen (web) và diễn viên (Blender).
  python director.py <fps> <frames.json>"""
import json, math, os, random, sys
from scipy.interpolate import PchipInterpolator
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = {c["text"]: c["sub"] for c in T["chunks"]}
def at(k): return C[k]
CUT2 = at("It weighs") - .18
CUT3 = at("But you") - .17
CUT4 = at("In NASA's simulation,") - .16
CUT5 = at("Gravity pulls your feet") - .18
END = {c["text"]: c["end"] for c in T["chunks"]}
CUT6 = END["spaghettification."] + .27
CUT7 = at("But anyone watching") - .06
CUT8 = at("To them,") - .1
PER = DUR / 4                                  # chu kỳ dòng khí: nối vòng đúng khung đầu
BEATS = [at("You stretch."), at("Longer."), at("Thinner."), at("Scientists call it")]
FREEZE = at("and freeze at the edge.") + .22       # lúc đọc tới chữ "freeze"

def clamp(x): return max(0.0, min(1.0, x))
def smooth(x): x = clamp(x); return x * x * (3 - 2 * x)
def ramp(t, a, b): return smooth((t - a) / (b - a))
def ease_out(x): return 1 - (1 - clamp(x)) ** 3
def lerp(a, b, k):
    if isinstance(a, (list, tuple)): return [lerp(x, y, k) for x, y in zip(a, b)]
    if isinstance(a, dict): return {key: lerp(a[key], b[key], k) for key in a}
    return a + (b - a) * k

def lerp_log(a, b, k): return math.exp(lerp(math.log(a), math.log(b), k))

def cam(r, el, fov, roll, cx=.5, cy=.42, az=0): return dict(r=r, az=az, el=el, roll=roll, fov=fov, cx=cx, cy=cy)

def shadow_h(c):
    """Bán kính bóng đen theo phần chiều cao khung."""
    a = math.asin(min(.99, 2.598 * math.sqrt(1 - 1 / c["r"]) / c["r"]))
    return math.tan(a) / math.tan(math.radians(c["fov"]) / 2) / 2

def shake(t, k=1.0):
    f = lambda a, b, p: math.sin(t * a + p) * .6 + math.sin(t * b + p * 2.3) * .4
    return f(2.1, 3.7, 1.0) * .0035 * k, f(1.7, 4.3, 2.0) * .0028 * k

def actor(sx, sy, h, rot, pose="drift", pose2=None, mix=0.0, **kw):
    a = dict(show=1, sx=sx, sy=sy, h=h, rot=list(rot), pose=pose, pose2=pose2 or pose, mix=mix, stretch=0.0, front=1.3,
             gain=1.0, tint=[1, 1, 1], red=0.0, parts="all", trail=0.0, pull=0.0, halo=0.0, depth=3.0, spin=0.0, path=None, key=None,
             knobs={})
    a.update(kw); return a

BASE = dict(disk=1.0, star=1.0, ring=.45, pov=0, povAng=1.0, exp=1.0, bloom=.55, defocus=0.0, fgGain=1.0, fgTint=[1, 1, 1],
            dust=.5, dustV=.25, dustDir=[1.0, .35], flash=0.0, fade=1.0, streak=.32,
            thin=1.0, burst=-1.0, burstAt=[.5, .5], rush=0.0, glint=[0.0, 0.0, 0.0])

A0 = cam(44, 6.2, 33.5, -30, .52, .40, 0)     # khung đầu = khung cuối
A0_ACT = dict(sx=.30, sy=.545, h=.31, rot=[-30, 22, 165])

def s1(t):
    u = t / CUT2
    k = .22 * u + .78 * u ** 2.2                                   # máy lao tới, càng lúc càng nhanh
    c = lerp(A0, cam(18.5, 8.8, 38, -17, .50, .405, 16), k)
    c["r"] = lerp_log(A0["r"], 18.5, k)
    m = .35 * u + .65 * u ** 1.6                                   # người rơi: từ gần máy quay lao vào hố
    a = actor(lerp(A0_ACT["sx"], .45, m), lerp(A0_ACT["sy"], .425, m), lerp_log(A0_ACT["h"], .19, m),
              lerp(A0_ACT["rot"], [-42, 52, 188], m), trail=1.0, halo=.5)
    return c, a, dict(dust=.6 + .4 * u, dustV=.6 + 1.9 * u, dustDir=[1, .9], rush=.8 + .7 * u)

def s2(t):
    u = (t - CUT2) / (CUT3 - CUT2); k = u * .65 + smooth(u) * .35   # lướt một vòng lớn sát mặt đĩa
    c = lerp(cam(17, 9.5, 64, -19, .70, .275, 5), cam(7.6, 4.8, 80, -2, .52, .25, 88), k)
    c["r"] = lerp_log(17, 7.6, k)
    a = actor(.33 + .15 * k, .535 - .02 * k, .54 + .12 * k, [6 - 10 * k, -77 + 7 * k, 180 + 16 * k])
    return c, a, dict(dust=1.0, dustV=2.3, dustDir=[-1, -.16], streak=.4, exp=.98, bloom=.55, thin=.2, rush=.55)

def s3(t):
    u = (t - CUT3) / (CUT4 - CUT3); k = smooth(u) * .35 + u * .65
    c = lerp(cam(18, 9.5, 54, -28, .94, .27, 8), cam(9.6, 11.5, 50, -8, .66, .31, 66), k)
    a = actor(.462 - .02 * k, .448 - .01 * k, .575 + .05 * k, [0, -49 - 3 * k, -12 + 6 * k], "reach0", "reach",
              ramp(t, CUT3 + .1, at("Not even light") + .5), spin=22 + 12 * k,
              knobs=dict(vis=.55, env=1.25, facek=.55, pk=.30))
    return c, a, dict(defocus=.009, dust=.9, dustV=1.1, dustDir=[1, .55], exp=.85, bloom=.6, streak=.4, rush=.5)

def s4(t):
    u = (t - CUT4) / (CUT5 - CUT4)
    ang = lerp(.60, .215, smooth(u) * .6 + u * .4)
    c = cam(14, 9, 62, -14 + 30 * u, .5, .415, 0)
    a = actor(.5, 1.645 - .03 * smooth(u), 2.14 + .10 * u, [6 - 6 * u, 0, 180], "pov", parts="arms", gain=.95)
    return c, a, dict(pov=1, povAng=ang, dust=.35, dustV=.9, dustDir=[0, -1], streak=.55, bloom=.6, exp=.95)

def stretch_amount(t):
    """Số lần dài thêm (0 = người bình thường): đường cong đơn điệu trơn qua các mốc chữ, không khựng giữa hai chữ."""
    keys = [(CUT5, 0.0), (BEATS[0] - .15, .12), (BEATS[0] + .45, .52), (BEATS[1] + .42, 1.5), (BEATS[2] + .42, 3.0),
            (BEATS[3] + .5, 4.2), (at("spaghettification.") + .25, 5.7), (CUT6, 7.0)]
    return float(PchipInterpolator(*zip(*keys))(min(max(t, CUT5), CUT6)))

def s5(t):
    u = (t - CUT5) / (CUT6 - CUT5)
    pull = ramp(t, BEATS[0] - .3, BEATS[2] + .4)
    c = cam(13 - 2.6 * u, 9.5, 50 + 7 * u, -9 - 11 * u, .73, .515, 10 * u)    # bóng đen lệch phải: dòng kéo đi chéo
    front = 1.3 - 1.6 * ramp(t, at("spaghettification.") + .35, CUT6 - .1)
    L0 = .475 - .12 * pull
    head = [.175 + .008 * math.sin(t * 1.3), .225 - .012 * pull]
    path = dict(head=head, hole=[c["cx"], c["cy"]], r0=.150, r1=.028, turns=2.4, th0=142 - 8 * u, L0=L0,
                thin=ramp(t, BEATS[2] - .1, BEATS[2] + .5))
    a = actor(head[0], head[1], L0, [0, 0, 0], "drift", "flow", ramp(t, CUT5, BEATS[0] + .4), stretch=stretch_amount(t),
              front=front, spin=-52 + 8 * math.sin(u * 2.6), path=path, key=[.85, .45], knobs=dict(dense=.30, env=1.5, pk=.8, facek=.4, vis=.7))
    return c, a, dict(dust=.55, dustV=.9 + .8 * u, dustDir=[.55, .85], exp=.86 - .10 * ramp(t, CUT6 - .9, CUT6),
                      fade=1 - ramp(t, CUT6 - .25, CUT6), ring=.6, rush=0.0, bloom=.5)

def s6(t):
    u = (t - CUT6) / (CUT7 - CUT6)
    c = cam(24, 7, 30 - 1.5 * u, -27, .5, .40, 0)
    return c, dict(actor(.5, .5, .1, [0, 0, 0]), show=0), dict(disk=0.0, star=.06, ring=.55 + .55 * u, dust=0.0, bloom=.75,
                                                              streak=.2, fade=ramp(t, CUT6, CUT6 + .3) * .75 + .25)

def figure_pos(c, ang, frac=1.0):
    """Vị trí đúng MÉP bóng đen (frac 1 = trên vành photon)."""
    R = shadow_h(c); a = math.radians(ang)
    return c["cx"] + math.cos(a) * R * frac * 16 / 9, c["cy"] - math.sin(a) * R * frac

def s7(t):
    u = (t - CUT7) / (CUT8 - CUT7)
    k = .34 * ease_out((t - CUT7) / 1.3) + .66 * (1 - (1 - u) ** 1.7)     # bung rồi lùi tiếp, có quán tính
    c = lerp(cam(10.5, 5, 40, -22, .55, .46, -34), cam(58, 17, 31, -50, .50, .415, 24), k)
    c["r"] = lerp_log(10.5, 58, k)
    p = clamp((t - CUT7) / (FREEZE - CUT7))
    left = (1 - p) ** 2.2                                                  # phần chuyển động còn lại: 0 ở "freeze"
    sx, sy = figure_pos(c, 150 - 62 * left)
    red = ramp(t, at("They see you"), FREEZE + .3)
    h = .14 * (10.5 / c["r"]) ** 1.08
    a = actor(sx, sy, h, [-24 - 95 * left, 34 + 80 * left, 150 + 70 * left], "still", "drift", clamp(left * 1.4),
              red=red, gain=1.9 - .4 * red, halo=1.0)
    g = ramp(c["r"], 17, 44) * (1 - .25 * red)
    return c, a, dict(flash=.55 * max(0.0, 1 - (t - CUT7) / .26), exp=1.05, bloom=.62, dust=.6, dustV=.3, streak=.45,
                      glint=[sx, 1 - sy, g],
                      burst=clamp((t - CUT7) / 2.0) if t - CUT7 < 2.0 else -1.0, burstAt=[c["cx"], 1 - c["cy"]])

def s8(t):
    u = clamp((t - CUT8) / (DUR - CUT8))
    c7, a7, f7 = s7(CUT8 - 1e-3)
    k = .10 * u + .90 * u * u * u * (u * (u * 6 - 15) + 10)
    c = lerp(c7, A0, k); c["r"] = lerp_log(c7["r"], A0["r"], k)
    rush = math.sin(math.pi * clamp(u))
    sx, sy = lerp([a7["sx"], a7["sy"]], [A0_ACT["sx"], A0_ACT["sy"]], k)
    a = actor(sx, sy, lerp_log(a7["h"], A0_ACT["h"], k), lerp(a7["rot"], A0_ACT["rot"], k), "still", "drift", k,
              red=1 - ramp(u, .1, .65), gain=lerp(a7["gain"], 1.0, k), halo=lerp(1.0, .5, k), trail=ramp(u, .55, 1))
    return c, a, dict(exp=lerp(1.05, 1.0, k), bloom=lerp(.62, .55, k), dust=lerp(.6, .6, k), dustV=.3 + .3 * k + .9 * rush,
                      dustDir=[1, .9], streak=lerp(.45, .32, k), rush=.8 * k + 1.2 * rush,
                      glint=[sx, 1 - sy, f7["glint"][2] * (1 - ramp(u, 0, .3))])

SHOTS = [(0, s1), (CUT2, s2), (CUT3, s3), (CUT4, s4), (CUT5, s5), (CUT6, s6), (CUT7, s7), (CUT8, s8)]

def shot_at(t):
    i = max(i for i, (a, _) in enumerate(SHOTS) if a <= t + 1e-6)
    return i

def state(t, i):
    c, a, p = SHOTS[i][1](t)
    f = dict(BASE); f.update(p)
    dx, dy = shake(t, 2.2 if i == 1 else 1.0)
    w = math.sin(math.pi * clamp((t - .0) / DUR)) ** .25 if DUR else 1      # tắt rung ở chỗ nối vòng
    c = dict(c, cx=c["cx"] + dx * w, cy=c["cy"] + dy * w)
    if i == 6: c["cy"] += math.sin(t * 47) * .006 * (1 - ramp(t, CUT7, CUT7 + .9))   # rung khi bung
    a = dict(a, sx=a["sx"] + dx * w * .6, sy=a["sy"] + dy * w * .6)
    return c, a, f

def frame(n, fps):
    t = n / fps; i = shot_at(t)
    c, a, f = state(t, i)
    tp = max(SHOTS[i][0], t - 1 / fps)
    prev = state(tp, i)[0] if t - tp > 1e-4 else c
    a["holeX"], a["holeY"] = c["cx"], c["cy"]
    r = a["red"]                                   # đỏ dần: ảnh người rơi bị dịch đỏ khi nhìn từ xa
    f["fgTint"] = [1.0, 1 - .48 * r, 1 - .72 * r]
    spin = 2 * PER * ramp(t, CUT7, DUR)            # đĩa quay nhanh ở cao trào; tròn chu kỳ nên nối vòng liền
    shadow = [c["cx"], 1 - c["cy"], 0.0 if f["pov"] else shadow_h(c)]
    f.update(cam=c, prev=prev, time=t + spin, per=PER, dur=DUR, shadow=shadow, seed=(n * 7) % 101, actor=a,
             t=round(t, 4), shot=i + 1)
    return f

def main():
    fps, out = float(sys.argv[1]), sys.argv[2]
    n = int(round(DUR * fps))
    data = dict(fps=fps, dur=DUR, cuts=[a for a, _ in SHOTS], frames=[frame(i, fps) for i in range(n)])
    json.dump(data, open(out, "w"))
    print("khung", n, "cảnh", [round(a, 2) for a, _ in SHOTS])

if __name__ == "__main__": main()
