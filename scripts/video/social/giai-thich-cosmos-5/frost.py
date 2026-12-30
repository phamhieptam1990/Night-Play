"""Tinh thể băng hình lá dương xỉ mọc từ viền kính mũ vào trong; bám đúng mặt cong của kính, theo đầu."""
import math
import numpy as np
import actor_mats as am, actor_model as md, wing
from mats import G

def surf(x, y, grow=1.006):
    az, el = x * math.radians(68), y * math.radians(36) - .03
    d = np.array((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))
    return np.array(md.HEAD_C) + d * np.array(md.HELM_R) * grow

def branches():
    rng, out = np.random.default_rng(8), []
    def grow(p, ang, length, w, order, depth):
        pts, od = [p.copy()], [order]
        step = length / 6
        for i in range(6):
            ang += rng.normal(0, .09)
            p = p + np.array((math.cos(ang), math.sin(ang) * 1.6)) * step
            pts.append(p.copy()); od.append(order + step * (i + 1))
            if depth < 2 and 0 < i < 5:
                for s in (-1, 1):
                    if rng.random() < .7:
                        grow(p, ang + s * rng.uniform(.55, 1.4), length * rng.uniform(.2, .55) * (1 - i / 7), w * .6, od[-1], depth + 1)
        if np.max(np.abs(np.array(pts))) < 1.04:
            out.append((np.array(pts), np.array(od), w))
    for k in range(70):
        th = k / 70 * 2 * math.pi + rng.normal(0, .06)
        c, s = math.cos(th), math.sin(th)
        p = np.array((math.copysign(abs(c) ** .5, c), math.copysign(abs(s) ** .5, s))) * .97
        low = 1.0 if s < .2 else .72
        grow(p, math.atan2(-p[1] / 1.6, -p[0]) + rng.normal(0, .3), (.12 + .30 * rng.random() ** 1.5) * low, .0017, rng.random() * .15, 0)
    return out

class Frost:
    def __init__(self):
        g = G("frost"); col = am._sum(g, [am._scale(g, "dff4ff", g.val("fk", 1.0))])
        mat = am._finish(g, col, g.val("fa", .9))
        co, faces, order, base = [], [], [], 0
        for pts, od, w in branches():
            line = np.array([surf(*p) for p in np.clip(pts, -1, 1)])
            co.append(wing.tube(line, np.linspace(w, w * .25, len(line)), 4))
            faces += [tuple(i + base for i in f) for f in wing.tube_faces(len(line), 4)]
            base += len(line) * 4; order.append(np.repeat(od, 4))
        self.rest = np.concatenate(co).astype(np.float32); self.order = np.concatenate(order).astype(np.float32)
        self.o = wing.mesh("frost", len(self.rest), faces, mat)
        h = G("haze"); edge = h.attr("he")                           # lớp sương trắng đọng quanh mép kính
        hm = am._finish(h, am._sum(h, [am._scale(h, "bfe6ff", h.val("hk", .95))]), h.mul(h.math("POWER", edge, 1.5), h.val("ha", .95)))
        n = 48; ax = np.linspace(-1, 1, n)
        pts = np.array([surf(x, y, 1.004) for y in ax for x in ax], np.float32)
        r = np.array([(x ** 4 + y ** 4) ** .25 for y in ax for x in ax], np.float32)
        noise = np.random.default_rng(3).random(len(r)).astype(np.float32)
        self.haze_e = np.clip(r + (noise - .5) * .10 + .07 * np.sin(np.arctan2(pts[:, 2] - md.HEAD_C[2], pts[:, 0]) * 17), 0, 1.1)
        quads = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)]
        self.haze_rest = pts
        self.haze = wing.mesh("hazecap", len(pts), quads, hm, (("he", self.haze_e),))

    def update(self, mats, a, place):
        k = a.get("frost", 0.0); self.o.hide_render = self.haze.hide_render = k <= .01
        if k <= .01: return
        R, t = mats["head"]
        co = self.rest @ np.array(R, np.float32).T + np.array(t, np.float32)
        self.o.data.vertices.foreach_set("co", place(co).ravel())
        vis = np.clip((k * 1.05 - self.order) / .08, 0, 1)
        self.o.data.attributes["fade"].data.foreach_set("value", vis.astype(np.float32)); self.o.data.update()
        hz = self.haze_rest @ np.array(R, np.float32).T + np.array(t, np.float32)
        self.haze.data.vertices.foreach_set("co", place(hz).ravel())
        front = 1.06 - .50 * min(1.0, k)                           # băng bò dần từ mép vào giữa
        vis = np.clip((self.haze_e - front) / .10, 0, 1)
        self.haze.data.attributes["fade"].data.foreach_set("value", vis.astype(np.float32)); self.haze.data.update()
