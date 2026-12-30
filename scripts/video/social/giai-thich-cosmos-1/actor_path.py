"""Kéo dài người dọc một đường cong đặt theo toạ độ MÀN HÌNH (cảnh 5): đầu gần như giữ nguyên, chân bị hút nhiều nhất,
thân mảnh dần rồi thành một sợi xoắn vào bóng đen. Độ dài nhìn thấy = đúng số lần đạo diễn yêu cầu."""
import math
import numpy as np
import actor_mats as am

ASP, TOP, BODY, POW = 9 / 16, 2.14, 2.6, 2.8   # TOP: đỉnh mũ (đơn vị cảnh); BODY: cao cả người; POW: chân kéo mạnh hơn

def spline(pts, n=28):
    p = np.array([pts[0]] + pts + [pts[-1]], np.float64)
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out + [p[-2]])

class Path:
    """spec: head=(sx,sy), entry=(sx,sy), hole=(sx,sy), r0, r1, turns, th0 (độ) -> đường cong đầu -> xoáy vào hố."""
    def __init__(self, spec, dist, frame_h):
        self.D, self.H = dist, frame_h
        cx, cy = spec["hole"][0] * ASP, spec["hole"][1]
        head = np.array((spec["head"][0] * ASP, spec["head"][1], 1.0))
        spiral = []
        steps = int(spec["turns"] * 14)
        for i in range(steps + 1):
            u = i / steps
            th = math.radians(spec["th0"] - 360 * spec["turns"] * u)
            r = spec["r0"] + (spec["r1"] - spec["r0"]) * u ** .75
            spiral.append(np.array((cx + math.cos(th) * r, cy + math.sin(th) * r, 1.08 + .8 * u)))
        mid = head * .45 + spiral[0] * .55 + np.array((.012, -.008, 0))
        self.p = spline([head, mid] + spiral)
        seg = np.linalg.norm(np.diff(self.p[:, :2], axis=0), axis=1)
        self.s = np.concatenate([[0], np.cumsum(seg)])
        d = np.diff(self.p, axis=0) / np.maximum(seg, 1e-6)[:, None]
        self.d = np.concatenate([d, d[-1:]])

    def at(self, sig):
        """-> (điểm màn hình x,y; độ sâu; tiếp tuyến màn hình). sig âm: ngoại suy thẳng sau đầu."""
        c = np.clip(sig, 0, self.s[-1])
        q = np.stack([np.interp(c, self.s, self.p[:, k]) for k in range(3)], 1)
        t = np.stack([np.interp(c, self.s, self.d[:, k]) for k in range(2)], 1)
        t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
        neg = np.minimum(sig, 0)
        q[:, :2] += t * neg[:, None]
        return q[:, :2], q[:, 2], t

    def world(self, xy, dep, inward):
        """Toạ độ màn hình (x theo đơn vị chiều cao khung) + độ sâu -> thế giới Blender (máy tại -D)."""
        return np.stack([(xy[:, 0] - ASP / 2) * self.H * dep,
                         self.D * (dep - 1) + inward * self.H,
                         (.5 - xy[:, 1]) * self.H * dep], 1).astype(np.float32)

class PathWarp:
    def __init__(self, path, L0, stretch, thin, spin, front, legs=None):
        u = min(1.0, max(0.0, (stretch - .3) / 1.3))
        self.merge, self.legs = u * u * (3 - 2 * u), legs
        self.path, self.L0, self.k, self.thin, self.front = path, L0, stretch, thin, front
        self.c, self.sn = math.cos(spin), math.sin(spin)

    def sigma(self, s): return self.L0 * (s + self.k * np.clip(s, 0, None) ** POW)

    def __call__(self, co, leg=None, side=None):
        """co: toạ độ đơn vị cảnh của dáng đã đặt (chưa xoay). -> (thế giới, s)."""
        s = (TOP - co[:, 2]) / BODY
        px, py, m = co[:, 0].copy(), co[:, 1].copy(), 0
        if leg is not None and self.merge > 0:
            ease = lambda a: a * a * (3 - 2 * a)
            m = self.merge * np.clip(leg, 0, 1) * ease(np.clip((s - .47) / .24, 0, 1))
            for sd in (1, -1):                                      # dời tâm mỗi chân về trục người
                bins, cx, cy = self.legs[sd]
                pick = side == sd
                px[pick] -= (m * np.interp(s, bins, cx))[pick]; py[pick] -= (m * np.interp(s, bins, cy))[pick]
            tip = m * ease(np.clip((s - .66) / .34, 0, 1))
        else: tip = 0
        x = px * self.c - py * self.sn
        y = px * self.sn + py * self.c
        local = 1 + POW * self.k * np.clip(s, 0, None) ** (POW - 1)          # hệ số giãn tại chỗ
        w = local ** -.46 * (1 - .45 * self.thin * np.clip((s - .16) / .3, 0, 1))
        xy, dep, t = self.path.at(self.sigma(s))
        w = w * (1 - .93 * tip)
        w = w / dep ** 1.3                                                  # càng sâu trong hố càng nhỏ
        ox, oy = x / BODY * self.L0 * w, y / BODY * self.L0 * w
        xy = xy + np.stack([t[:, 1], -t[:, 0]], 1) * ox[:, None]
        return self.path.world(xy, dep, oy), s

    def fade(self, co, s):
        if self.front > 1.25: return np.ones(len(co), np.float32)
        ripple = .05 * np.sin(co[:, 0] * 23 + co[:, 2] * 17) + .03 * np.sin(co[:, 0] * 61 - co[:, 2] * 43)
        return np.clip((self.front - (s + ripple)) / .09 + .5, 0, 1).astype(np.float32)

def leg_lines(co, leg, side):
    """Đường tâm mỗi chân theo s (từ bộ đồ đã đặt dáng), để chập hai chân vào trục."""
    s = (TOP - co[:, 2]) / BODY; bins = np.linspace(.45, 1.0, 16); out = {}
    for sd in (1, -1):
        cen = []
        for b in bins:
            pick = (side == sd) & (leg > .5) & (np.abs(s - b) < .035)
            cen.append(co[pick, :2].mean(0) if pick.sum() > 8 else (cen[-1] if cen else np.zeros(2)))
        cen = np.array(cen); out[sd] = (bins, cen[:, 0], cen[:, 1])
    return out

def stream(fx, warp, t):
    """Một dòng xoắn duy nhất: hạt sinh ở mặt tan (và sợi mảnh phía sau) rồi trôi theo đường cong vào hố."""
    n, u = fx.nd, fx.u
    path = warp.path
    gone = np.clip((1.25 - warp.front) / 1.0, 0, 1)
    glow = min(1.0, max(0.0, (warp.k - 1.2) / 2.6))                   # sợi sáng khi đã rất dài
    if gone <= 0 and glow <= 0:
        fx.d.set(np.zeros((n, 3)), np.zeros((n, 3)) + .001, 0, np.zeros(n)); return
    lo = warp.sigma(np.array([min(1.0, max(.02, warp.front))]))[0] if gone > 0 else warp.L0 * .8
    end = path.s[-1]
    top = min(end, warp.sigma(np.array([1.0]))[0])
    start = lo if gone > 0 else warp.L0 * .8
    reach = np.maximum(top - start, .05) + gone * (end - start) * .9
    age = (u[:, 0] + t * (.55 + .5 * u[:, 1])) % 1.0
    sig = start + age ** 1.15 * reach
    ang = u[:, 4] * .9 + sig * 34 - t * 6                              # ba sợi bện xoắn
    ang = ang + np.floor(u[:, 2] * 3) * 2.094
    rad = (.003 + .013 * u[:, 3] ** 2 + .020 * gone * (1 - age) * u[:, 3]) * (1 - .55 * age)
    def at(sg, a):
        xy, dep, tg = path.at(sg)
        xy = xy + np.stack([tg[:, 1], -tg[:, 0]], 1) * (np.cos(a) * rad)[:, None]
        return path.world(xy, dep, np.sin(a) * rad)
    back = .010 + .030 * u[:, 5]
    head, tail = at(sig, ang), at(np.clip(sig - back, 0, None), ang - back * 34)
    fade = max(gone, glow * .24) * (1 - .45 * age) * np.clip(age / .05, 0, 1) * (1 - age ** 3) * (.20 + .55 * u[:, 5] ** 2)
    fx.d.set(tail, head, (.0030 + .010 * u[:, 1] ** 5) * (1 - .6 * age), fade)
