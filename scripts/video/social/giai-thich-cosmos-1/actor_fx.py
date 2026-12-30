"""Kéo dài thân người thành dải sáng (biến đổi từng đỉnh) và các dòng hạt: tan vào hố, vệt sau lưng, hút quanh tay."""
import bpy, math
import numpy as np
import actor_mats as am

class Warp:
    def __init__(self, head, axis, length, stretch, front, far):
        self.head, self.axis, self.L, self.k, self.front = head, axis, length, stretch, front
        d = far - (head + axis * length); self.dir = d / (np.linalg.norm(d) + 1e-6)

    def __call__(self, co):
        rel = co - self.head
        s = rel @ self.axis / self.L                       # 0 = đỉnh mũ, 1 = gót chân (trước khi kéo)
        if self.k <= 0: return co, s
        sp = np.clip(s, 0, None)
        along = self.dir * (self.L * self.k * sp ** 2.3 * 1.35)[:, None]   # chân bị hút về phía xa trong hố
        perp = rel - np.outer(rel @ self.axis, self.axis)
        squeeze = np.exp(-self.k * 1.15 * sp ** 1.8)                        # thon dần thành một sợi sáng
        return co + along + perp * (squeeze - 1)[:, None], s

    def fade(self, co, s):
        if self.front > 1.25: return np.ones(len(co), np.float32)
        ripple = .06 * np.sin(co[:, 0] * 23 + co[:, 2] * 17) + .04 * np.sin(co[:, 0] * 61 - co[:, 2] * 43)
        return np.clip((self.front - (s + ripple)) / .09 + .5, 0, 1).astype(np.float32)

class Quads:
    """N vệt sáng = N tứ giác, cập nhật toạ độ mỗi khung."""
    def __init__(self, name, n, colors, mat):
        me = bpy.data.meshes.new(name)
        me.from_pydata([(0, 0, 0)] * (4 * n), [], [(4 * i, 4 * i + 1, 4 * i + 2, 4 * i + 3) for i in range(n)])
        col = me.attributes.new("col", "FLOAT_COLOR", "POINT")
        col.data.foreach_set("color", np.repeat(colors, 4, 0).astype(np.float32).ravel())
        self.fade = me.attributes.new("fade", "FLOAT", "POINT"); me.materials.append(mat)
        self.o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(self.o)
        self.n = n

    def set(self, a, b, width, fade):
        d = b - a
        nrm = np.stack([-d[:, 2], np.zeros(len(d)), d[:, 0]], 1)
        nrm /= np.linalg.norm(nrm, axis=1)[:, None] + 1e-9
        w = nrm * np.asarray(width)[..., None]
        v = np.stack([a + w * .25, b + w, b - w, a - w * .25], 1).astype(np.float32)
        self.o.data.vertices.foreach_set("co", v.ravel()); self.o.data.update()
        self.fade.data.foreach_set("value", np.repeat(np.clip(fade, 0, 1), 4).astype(np.float32))
        self.o.hide_render = not np.any(fade > .003)

def palette(rng, n, warm=.72):
    c = np.where(rng.random(n)[:, None] < warm, np.array([1.9, .72, .16, 1]), np.array([.30, .85, 2.1, 1]))
    c[rng.random(n) < .05] = (2.0, 1.5, 1.0, 1)
    return c

class Fx:
    def __init__(self):
        rng = np.random.default_rng(5); self.rng = rng
        mat = am.sparks("sparks")
        n = self.nd = 9000
        self.u = rng.random((n, 6)).astype(np.float32)
        self.d = Quads("dissolve", n, palette(rng, n), mat)
        self.t = Quads("trail", 700, palette(rng, 700, .6), mat)
        self.h = Quads("pull", 260, palette(rng, 260, .8), mat)

    def update(self, t, a, surface, warp, hole, far, pos, scale, hands):
        self.dissolve(surface, warp, far, scale, t)
        self.trail(t, a, hole, pos, scale)
        self.pull(t, a, hole, scale, hands)

    def dissolve(self, surface, warp, far, scale, t):
        u = self.u
        if warp.front > 1.2:
            self.d.set(np.zeros((self.nd, 3)), np.zeros((self.nd, 3)) + .001, 0, np.zeros(self.nd)); return
        pick = (u[:, 0] * 7919 % 1 * len(surface)).astype(int)         # điểm phát: ngay trên bề mặt thân
        p0, s = warp(surface[pick])
        age = np.clip((s - warp.front) * .85 + u[:, 0] * .10, 0, None)     # tuổi hạt theo mặt tan
        live = (s + u[:, 1] * .1 > warp.front) & (age > 0)
        axis = far - (warp.head + warp.axis * warp.L * .4); axis /= np.linalg.norm(axis)
        side = np.cross(axis, np.array([0, 1, 0], np.float32)); side /= np.linalg.norm(side) + 1e-6
        up = np.cross(axis, side)
        def at(tau):
            k = np.clip(tau / (.6 + u[:, 2] * .6), 0, 1) ** 1.25
            q = p0 + (far - p0) * (k * .34)[:, None]
            r = scale * (.10 + .45 * u[:, 3]) * np.sin(np.clip(k * 2.6, 0, 3.14))       # xoáy quanh trục hút
            ang = u[:, 4] * 6.28 + 7.0 * k + .5 * t
            return q + side * (np.cos(ang) * r)[:, None] + up * (np.sin(ang) * r)[:, None]
        head, tail = at(age), at(np.clip(age - .06, 0, None))
        fade = live * np.clip(age / .06, 0, 1) * (1 - np.clip(age / (.6 + u[:, 2] * .6), 0, 1) ** 2)
        self.d.set(tail, head, .0030 + .010 * u[:, 1] ** 5, fade * (.14 + .46 * u[:, 5] ** 2))

    def trail(self, t, a, hole, pos, scale):
        n = self.t.n; u = self.u[:n]
        d = hole - pos; d = d / (np.linalg.norm(d) + 1e-6)
        side = np.array([-d[2], 0, d[0]], np.float32)
        life = (u[:, 0] + t * (.35 + .25 * u[:, 1])) % 1.0
        off = (u[:, 2] - .5)[:, None] * side * scale * (1.0 + 2.2 * life)[:, None]
        p = pos - d * (scale * (.7 + 6.5 * life))[:, None] + off + np.array([0, 1, 0]) * ((u[:, 3] - .5) * scale)[:, None]
        tail = p - d * (scale * (.10 + .5 * u[:, 4] * life))[:, None]
        fade = a["trail"] * (1 - life) ** 1.6 * np.clip(life / .08, 0, 1) * (u[:, 5] < .75)
        self.t.set(tail, p, scale * (.006 + .016 * u[:, 1] ** 3), fade)

    def pull(self, t, a, hole, scale, hands):
        n = self.h.n; u = self.u[1000:1000 + n]
        base = np.where((u[:, 0] < .75)[:, None], hands[0], hands[1])
        d = hole - base; d = d / (np.linalg.norm(d, axis=1)[:, None] + 1e-6)
        life = (u[:, 1] + t * (.7 + .5 * u[:, 2])) % 1.0
        off = (u[:, 3:6] - .5) * scale * .55
        p = base + off * (1 + life)[:, None] + d * (scale * 4.2 * life ** 1.7)[:, None]
        tail = p - d * (min(scale, 1.4) * (.05 + .28 * life))[:, None]
        self.h.set(tail, p, min(scale, .7) * (.003 + .008 * u[:, 2] ** 3), a["pull"] * np.sin(np.pi * life) * .55)
