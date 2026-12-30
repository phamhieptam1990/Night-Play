"""Dòng thời gian Video 2: state(t) -> mọi thông số một khung. Thuần Python (post.py cũng dùng để chiếu nhãn 3D).
Mốc bám theo cụm chữ đo được trong timing.json; state(DUR) == state(0) để xem lặp."""
import json, math, os
import paths

T = json.load(open(os.path.join(paths.WORK, "timing.json")))
DUR = T["dur"]
C = [c["start"] for c in T["chunks"]]  # đầu từng cụm chữ
# C: 0 drink,1 water,2 way / 3 drown,4 slams,5 expect / 6 deep,7 splits,8 lungs,9 stomach / 10 swallow,11 jumps,
#    12 flap,13 steering / 14 touch,15 feel,16 second,17 stop / 18 flap,19 alone,20 lock,21 cords,22 talk / 23 voice,24 guard

def ss(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def ramp(t, a, b): return ss((t - a) / (b - a))
def track(t, keys):
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b: return va + (vb - va) * ramp(t, a, b)
    return keys[-1][1]

XC = -.0073  # trục giữa thanh quản của mô hình
# (t, (tx, ty, tz), az, el, h, at)
HOOK = ((0, -.045, 1.425), 66, 6, .52, .40)
CAM = [(0, *HOOK), (1.5, (0, -.042, 1.452), 68, 7, .34, .40), (C[2] + .3, (0, -.034, 1.430), 74, 10, .31, .40),
       (C[3] + .2, (XC, -.060, 1.482), 108, 22, .230, .42), (C[5], (XC, -.056, 1.476), 116, 30, .192, .42),
       (C[6] + .1, (XC, -.054, 1.476), 112, 26, .200, .42),
       (C[6] + 1.25, (XC, -.022, 1.425), 88, 2, .30, .40), (C[10] + .65, (XC, -.020, 1.405), 92, 1, .27, .40),
       (C[11] + .6, (XC, -.040, 1.452), 78, 6, .165, .40), (C[12] + .2, (XC, -.036, 1.458), 108, 16, .15, .40),
       (C[13] + .5, (XC, -.028, 1.452), 132, 38, .158, .40), (C[14] - .2, (XC, -.028, 1.448), 126, 32, .175, .40),
       (C[14] + .9, (0, -.112, 1.420), 74, 2, .47, .40), (C[16] + .3, (0, -.104, 1.425), 70, 2, .40, .40),
       (C[18] - .55, (0, -.092, 1.432), 62, 4, .35, .40), (C[18] + .5, (XC, -.048, 1.455), 16, 48, .17, .40),
       (C[20], (XC, -.054, 1.448), 0, 72, .115, .41), (C[21] + .5, (XC, -.056, 1.443), 0, 80, .088, .41),
       (C[22] + .9, (XC, -.056, 1.443), 0, 81, .097, .41), (C[23] + .1, (XC, -.054, 1.443), 0, 76, .100, .41),
       (C[24] + .4, (XC, -.045, 1.444), 36, 34, .22, .40), (DUR - .04, *HOOK)]

def cam(t):
    keys = [(k[0], (*k[1], *k[2:])) for k in CAM]
    v = keys[-1][1]
    if t <= 0: v = keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if a <= t <= b:
            x = (t - a) / (b - a); x = .3 * x + .7 * ss(x); v = [p + (q - p) * x for p, q in zip(va, vb)]; break
    return dict(target=tuple(v[:3]), az=v[3], el=v[4], h=v[5], at=v[6])

def cam_pos(c):
    az, el, d = math.radians(c["az"]), math.radians(c["el"]), c["h"] * 85 / 36
    o = (math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))
    return [t + k * d for t, k in zip(c["target"], o)]

def project(c, p, W=1080, H=1920):
    """Điểm 3D -> điểm ảnh (khớp máy quay của scene.py)."""
    pos = cam_pos(c)
    f = [t - q for t, q in zip(c["target"], pos)]; n = math.sqrt(sum(x * x for x in f)); f = [x / n for x in f]
    az = math.radians(c["az"]); r = (math.cos(az), math.sin(az), 0.0)
    u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
    d = [a - b for a, b in zip(p, pos)]
    z = sum(a * b for a, b in zip(d, f)); k = 85 / 36 * H / z
    return W / 2 + k * sum(a * b for a, b in zip(d, r)), c["at"] * H - k * sum(a * b for a, b in zip(d, u))

# Ngụm nước: head = đầu khối đã đi được (mét dọc đường; qua nắp ở khoảng .145-.22), length = chiều dài khối
W0 = dict(head=.118, length=.075)

def water(t):
    if t < C[3] - .1:  # ngụm thứ nhất lao qua lối vào phổi
        head = track(t, [(0, W0["head"]), (.45, .134), (1.0, .150), (1.65, .166), (2.4, .196), (C[2], .220),
                         (C[3] - .1, .300)])
        return head, track(t, [(0, W0["length"]), (1.6, .085), (C[3] - .1, .070)]), 1 - ramp(t, C[3] - .45, C[3] - .1)
    if t < C[6] + 1.0:  # ngụm chậm lại phía trên ngã ba
        head = track(t, [(C[3] - .1, .055), (C[3] + .5, .108), (C[4] + .3, .123), (C[6], .131), (C[6] + 1.0, .150)])
        return head, .125, min(ramp(t, C[3] - .1, C[3] + .25), 1 - ramp(t, C[6] + .2, C[6] + .9))
    if t < C[14] + .3:  # nuốt: tách hai bên nắp
        head = track(t, [(C[11], .060), (C[12], .100), (C[12] + 1.0, .160), (C[13], .212), (C[13] + .8, .285), (C[14] + .3, .360)])
        return head, .085, min(ramp(t, C[11] + .3, C[11] + .9), 1 - ramp(t, C[14] - .2, C[14] + .3))
    a = ramp(t, DUR - 1.0, DUR - .45)  # ngụm mới, khớp khung đầu
    return track(t, [(DUR - 1.0, .030), (DUR, W0["head"])]), W0["length"], a

def state(t):
    s = dict(t=t, cam=cam(t))
    s["w_head"], s["w_len"], s["w_amp"] = water(t)
    s["w_split"] = 0.0 if C[3] - .1 <= t < C[6] + 1.0 else 1.0
    # nuốt: thanh quản nâng (lift), nắp gập (flap). Đầu phim đang nuốt, cuối phim nuốt lại.
    swallow = [(0, 1), (C[2] + .5, 1), (C[3] + .2, 0), (C[11] - .1, 0), (C[11] + .7, 1), (C[14] - .2, 1), (C[14] + .5, 0),
               (C[15] - .05, 0), (C[15] + .5, 1), (C[17] + .75, 1), (C[18] - .1, .9), (C[21], 1), (C[23] + .2, 1),
               (C[24], 0), (DUR - 1.1, 0), (DUR - .15, 1)]
    s["lift"] = track(t, swallow)
    s["flap"] = track(t, [(0, 1), (C[2] + .7, 1), (C[3] + .5, 0), (C[12] - .1, 0), (C[12] + .8, 1), (C[14] - .1, 1),
                          (C[14] + .6, 0), (C[15], 0), (C[15] + .7, 1), (C[23], 1), (C[24], 0), (DUR - 1.1, 0), (DUR - .15, 1)])
    s["flap_a"] = track(t, [(0, 1), (C[3], 1), (C[3] + .8, .18), (C[6], .18), (C[6] + .8, 1), (C[19], 1),
                            (C[20] + .5, .0), (C[23] + .5, 0), (C[24] + .8, 1)])
    # dây thanh: open 1 = chữ V rộng, 0 = khép thành một khe
    s["open"] = track(t, [(0, 0), (C[3] + .3, 0), (C[3] + .8, 1), (C[4] + .85, 1), (C[4] + 1.05, 0), (C[6] + .5, 0),
                          (C[6] + 1.1, .8), (C[10], .8), (C[11] + .6, 0), (C[14] - .2, 0), (C[14] + .5, .8),
                          (C[15] - .1, .8), (C[15] + .4, 0), (C[18] - .5, 0), (C[18] + .2, 1), (C[21] + .15, 1),
                          (C[21] + .42, 0), (C[22], 0), (C[22] + .25, .10), (C[23], .10), (C[23] + .6, 1),
                          (DUR - .9, 1), (DUR - .2, 0)])
    s["vib"] = track(t, [(C[22], 0), (C[22] + .35, 1), (C[23] - .1, 1), (C[23] + .25, 0)])
    s["gold"] = track(t, [(0, .25), (C[3], .25), (C[4], .7), (C[4] + .8, 1.25), (C[6], 1.0), (C[6] + .8, .45),
                          (C[14], .3), (C[18], .5), (C[20], 1.0), (C[21] + .5, 1.3), (C[24] + .3, .9), (DUR - .2, .25)])
    s["flash"] = max(math.exp(-((t - C[4] - 1.08) / .2) ** 2), .7 * math.exp(-((t - C[5] - .9) / .35) ** 2),
                     math.exp(-((t - C[21] - .5) / .25) ** 2))
    s["waves"] = track(t, [(C[22] + .1, 0), (C[22] + .6, 1), (C[23] - .1, 1), (C[23] + .4, 0)])
    # cận trong lòng thanh quản: ẩn bớt thứ che
    s["top"] = track(t, [(C[3] + .2, 0), (C[4] + .3, 1), (C[6], 1), (C[6] + .7, 0), (C[18] - .1, 0), (C[20], 1),
                         (C[23] + .6, 1), (C[24] + .4, 0)])
    s["skin"] = track(t, [(0, 1), (C[2], 1), (C[3] + .4, .35), (C[6], .35), (C[6] + .9, .8), (C[10], .8),
                          (C[10] + .8, .45), (C[14] - .3, .45), (C[14] + .5, 1.15), (C[18] - .3, 1.1), (C[18] + .4, .4),
                          (C[20], .12), (C[23] + .5, .12), (DUR - .2, 1)])
    s["narrow"] = track(t, [(C[2] - .9, 0), (C[2] + .2, 1), (C[6], 1), (C[14] - .3, 1), (C[14] + .5, .85), (C[18] - .2, .85),
                            (C[18] + .5, 0)])
    s["lung"] = track(t, [(0, 1.0), (C[3], .45), (C[6], .3), (C[8], .28), (C[10], .4), (C[14], .45), (C[17], .25),
                          (C[18], .06), (C[23] + .4, .08), (DUR - .1, 1.0)])
    s["lung_gold"] = 1.0
    s["front"] = track(t, [(C[6] + .4, 0), (C[7] + .4, .7), (C[8], .7), (C[8] + .3, 1.2), (C[10] + .2, .8), (C[10] + .8, 0)])
    s["back"] = track(t, [(C[6] + .4, 0), (C[7] + .4, .7), (C[9], .7), (C[9] + .3, 1.2), (C[10] + .2, .8), (C[10] + .8, 0), (C[12], 0), (C[13], .75), (C[14] - .2, .75),
                          (C[14] + .2, 0)])
    s["lab_lung"] = ramp(t, C[8], C[8] + .25) * (1 - ramp(t, C[9] + 1.95, C[9] + 2.2))
    s["lab_stom"] = ramp(t, C[9] - .15, C[9] + .05) * (1 - ramp(t, C[9] + 1.95, C[9] + 2.2))
    # cảnh ngoài: bàn tay, chỗ nhô, luồng khí đứng lại
    s["hand"] = track(t, [(C[14] - .2, 0), (C[14] + .9, 1), (C[18] - 1.15, 1), (C[18] - .55, 0)])
    s["bump"] = track(t, [(C[14] - .3, 0), (C[14] + .4, 1), (C[18] - .3, 1), (C[18] + .2, 0)])
    stop = C[15] + .3  # nuốt là nín thở ngay
    s["feel"] = ramp(t, C[15] - .05, C[15] + .2) * (1 - ramp(t, C[16] - .2, C[16] + .2))
    s["air_in"] = track(t, [(C[14] + .3, 0), (C[14] + .9, 1), (C[18] - .5, .9), (C[18] - .05, 0)])
    s["air_clock"] = t if t < stop else stop + (.08 * (1 - math.exp(-(t - stop) * 6)))
    s["air_stop"] = ramp(t, stop, stop + .35)
    s["air_out"] = max(track(t, [(C[22], 0), (C[22] + .5, .65), (C[23], .65), (C[23] + .7, 1), (C[24] + .9, 1),
                                 (DUR - .8, 0)]), 0)
    return s
