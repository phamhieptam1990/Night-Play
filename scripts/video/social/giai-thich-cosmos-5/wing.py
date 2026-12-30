"""Đôi cánh đeo tay: màng trong có độ cong + gân, dựng lại mỗi khung theo xương vai-khuỷu-cổ tay (không phải tấm dán lưng),
và các dải không khí uốn quanh cánh. Toạ độ mét của lưới gốc, md.unit đổi sang đơn vị cảnh."""
import math
import numpy as np
import bpy
from mathutils import Vector
import actor_mats as am, actor_model as md, actor_rig as rig
from mats import G

NU, NV, TIP = 72, 14, 1.12
RIBS = [.14, .30, .46, .62, .78, .90]

def arm_dir(th, side, ax):
    th, ax = math.radians(th), math.radians(ax)
    return Vector((side * math.cos(th), math.sin(th) * math.sin(ax), math.sin(th) * math.cos(ax))).normalized()

def pose(a):
    """Dáng tay chân của khung này: tay đập (vai -> khuỷu -> đầu cánh trễ pha), chân chạy / duỗi."""
    p, (u, f, t), ax = {}, a["arm"], a["ax"]
    for side, s in ((1, ".R"), (-1, ".L")):
        p["up" + s] = tuple(arm_dir(u, side, ax) + Vector((0, -.06, 0)))
        p["fore" + s] = tuple(arm_dir(f, side, ax) + Vector((0, -.10, .02)))
        p["hand" + s] = tuple(arm_dir(t, side, ax))
        hip, knee = a["legs"][0:2] if side > 0 else a["legs"][2:4]
        h, k = math.radians(hip), math.radians(hip - knee)
        p["thigh" + s] = (side * .09, -math.sin(h), -math.cos(h))
        p["shin" + s] = (side * .05, -math.sin(k), -math.cos(k))
    q = math.radians(a["head"])
    p["head"] = (0, math.sin(q), math.cos(q))
    rig.POSES["_w"] = p
    return rig.matrices("_w", "_w", 0.0)

def tube(pts, radii, seg=6):
    pts = np.asarray(pts, np.float32); n = len(pts)
    d = np.gradient(pts, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
    ref = np.where(np.abs(d[:, 1:2]) < .9, np.array((0, 1, 0), np.float32), np.array((1, 0, 0), np.float32))
    u = np.cross(d, ref); u /= np.linalg.norm(u, axis=1)[:, None] + 1e-9; v = np.cross(d, u)
    th = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    ring = u[:, None] * np.cos(th)[None, :, None] + v[:, None] * np.sin(th)[None, :, None]
    return (pts[:, None] + ring * np.asarray(radii, np.float32)[:, None, None]).reshape(-1, 3)

def tube_faces(n, seg=6):
    return [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k)
            for i in range(n - 1) for k in range(seg)]

def mesh(name, nv, faces, mat, attrs=()):
    me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)] * nv, [], faces)
    for k, vals in (("fade", np.ones(nv, np.float32)),) + tuple(attrs):
        me.attributes.new(k, "FLOAT", "POINT").data.foreach_set("value", np.asarray(vals, np.float32))
    for p in me.polygons: p.use_smooth = True
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    return o

def membrane_mat():
    g = G("wingskin"); f = g.facing()
    u, v = g.attr("wu"), g.attr("wv")
    edge = g.math("POWER", v, 7.0); tip = g.math("POWER", u, 2.0)
    col = am._sum(g, [
        am._scale(g, "1c86a8", g.add(.62, g.mul(tip, .5))),
        am._scale(g, "7fe6ff", g.add(g.mul(g.math("POWER", f, 2.2), 1.0), g.mul(edge, 1.2))),
        am._scale(g, "ffd9a0", g.mul(g.math("POWER", g.lambert((-.4, -.6, .7)), 14.0), 1.1))])
    alpha = g.add(.40, g.add(g.mul(g.math("POWER", f, 1.6), .35), g.mul(edge, .45)))
    m = am._finish(g, col, alpha); m.use_backface_culling = False
    return m

def solid_mat(name, color, k, a):
    g = G(name); f = g.facing()
    col = am._sum(g, [am._scale(g, color, g.add(k, g.mul(g.math("POWER", f, 2.0), .9)))])
    return am._finish(g, col, g.val("va", a))

class Wings:
    def __init__(self):
        skin, spar, vein = membrane_mat(), solid_mat("spar", "fff0d6", .85, .97), solid_mat("vein", "bff6ff", .8, .85)
        uu, vv = np.meshgrid(np.linspace(0, 1, NU + 1), np.linspace(0, 1, NV + 1))
        faces = [(j * (NU + 1) + i, j * (NU + 1) + i + 1, (j + 1) * (NU + 1) + i + 1, (j + 1) * (NU + 1) + i)
                 for j in range(NV) for i in range(NU)]
        self.side = {}
        for s in (1, -1):
            skin_o = mesh("wing", uu.size, faces, skin, (("wu", uu.ravel()), ("wv", vv.ravel())))
            tubes = [mesh("spar", (NU + 1) * 6, tube_faces(NU + 1), spar)]
            tubes += [mesh("rib", (NV + 1) * 6, tube_faces(NV + 1), vein) for _ in RIBS]
            tubes += [mesh("mid", (NU + 1) * 6, tube_faces(NU + 1), vein) for _ in range(2)]
            self.side[s] = (skin_o, tubes)
        self.uu, self.vv = uu, vv

    def surface(self, mats, a, s):
        sfx = ".R" if s > 0 else ".L"
        def at(n, p): R, t = mats[n + sfx]; return np.array(R @ Vector(p) + t)
        S = at("up", rig.BONES["up" + sfx][1]); E = at("fore", rig.BONES["fore" + sfx][1])
        W = at("hand", rig.BONES["hand" + sfx][1])
        d = np.array(arm_dir(a["arm"][2], s, a["ax"])); Rc = np.array(mats["chest"][0])
        down, back = Rc @ (0, 0, -1), Rc @ (0, 1, 0)
        T = W + d * TIP + down * .16
        ctr = np.array([S + back * .07 - down * .03, E + back * .05 - down * .05, W + back * .03 - down * .06, T])
        L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(ctr, axis=0), axis=1))]; L /= L[-1]
        u = self.uu[0]
        P = np.r_[[2 * ctr[0] - ctr[1]], ctr, [2 * ctr[3] - ctr[2]]]
        lead = np.zeros((len(u), 3))
        for k in range(3):
            pick = (u >= L[k] - 1e-9) & (u <= L[k + 1] + 1e-9)
            x = ((u[pick] - L[k]) / (L[k + 1] - L[k]))[:, None]
            p0, p1, p2, p3 = P[k:k + 4]
            lead[pick] = .5 * (2 * p1 + (p2 - p0) * x + (2 * p0 - 5 * p1 + 4 * p2 - p3) * x * x
                               + (3 * p1 - p0 - 3 * p2 + p3) * x ** 3)
        chord = np.interp(u, [0, .18, .42, .68, .86, 1], [.56, .82, .88, .66, .40, .01]) * a.get("chord", 1.0)
        knots = np.array([0] + RIBS + [1.0])
        i = np.clip(np.searchsorted(knots, u, "right") - 1, 0, len(knots) - 2)
        frac = (u - knots[i]) / (knots[i + 1] - knots[i])
        scal = 1 - .17 * np.sin(np.pi * np.clip(frac, 0, 1)) ** .8
        v = self.vv
        c = chord[None, :] * (1 - (1 - scal[None, :]) * v ** 3)
        camber = .17 * np.sin(np.pi * v ** .8) * (1 - .6 * u[None, :])
        flex = a["flex"] * v ** 1.6 * (.15 + u[None, :])
        g = lead[None] + down * (c * v)[..., None] + back * (camber + flex)[..., None]
        g[..., 0] -= s * .13 * v ** .7 * np.clip(1 - u[None, :] / .3, 0, 1) ** 1.3          # gốc cánh ôm vào hông, không để cạnh thẳng
        return g

    def update(self, mats, a, place):
        for s, (skin, tubes) in self.side.items():
            g = self.surface(mats, a, s)
            def put(o, co): o.data.vertices.foreach_set("co", place(co.astype(np.float32)).ravel()); o.data.update()
            put(skin, g.reshape(-1, 3))
            put(tubes[0], tube(g[0], np.linspace(.030, .007, NU + 1)))
            for k, u in enumerate(RIBS):
                i = int(round(u * NU)); put(tubes[1 + k], tube(g[:, i], np.linspace(.012, .0045, NV + 1)))
            for j, row in enumerate((NV // 2, NV)):
                put(tubes[1 + len(RIBS) + j], tube(g[row], np.full(NU + 1, .0042 if j == 0 else .0065)))

class Air:
    """Dòng khí uốn theo mặt cánh: lướt qua trên/dưới rồi quét xuống; ở hai đầu cánh cuộn thành xoáy."""
    FLOW, VORT, M = 8, 4, 34

    def __init__(self):
        g = G("airline"); m = g.additive("cfeeff", g.mul(g.val("airk", 0.0), g.attr("fade"))); am.ALL.append(m)
        n, faces = self.FLOW + self.VORT, []
        for k in range(n): faces += [tuple(i + k * self.M * 4 for i in f) for f in tube_faces(self.M, 4)]
        self.o = mesh("air", n * self.M * 4, faces, m)

    def lines(self, t):
        u = np.linspace(0, 1, self.M)
        for k in range(self.FLOW):                              # dòng trên và dưới cánh
            side, i = 1 if k % 2 == 0 else -1, k // 2
            x, over = .55 + .38 * i, 1 if i % 2 == 0 else -1
            z = 1.85 - u * 2.3
            bump = np.exp(-((z - 1.08) / .36) ** 2)
            y = over * (.07 + .24 * bump) - np.clip(.95 - z, 0, None) ** 1.4 * .42
            bend = .34 * bump + .30 * np.clip(.9 - z, 0, None) ** 1.4 + .07 * np.sin(z * 4.5 + k)     # tách ra vòng qua cánh
            yield np.stack([side * (x + bend), y, z], 1), u, (k * .37) % 1
        for k in range(self.VORT):                              # xoáy đầu cánh
            side, i = 1 if k % 2 == 0 else -1, k // 2
            z = 1.35 - u * 2.5
            w = np.clip((1.3 - z) / 2.2, 0, 1)
            ang = z * 5.0 - t * 9.0 + i * 3.14
            rad = .03 + .26 * w
            yield np.stack([side * (1.98 - .10 * w + rad * np.cos(ang)), .05 + rad * np.sin(ang) - .3 * w, z], 1), u, (k * .29) % 1

    def update(self, t, a, place):
        k = a.get("air", 0.0); self.o.hide_render = k <= .01
        if k <= .01: return
        am.knobs("airk", .55 * k)
        co, fade = [], []
        for line, u, ph in self.lines(t):
            pulse = np.clip(1 - ((u * 1.1 - t * 1.5 - ph * 3) % 1.0) * 1.45, 0, 1) * np.sin(np.pi * u) ** .7
            co.append(tube(line, .002 + .012 * pulse, 4)); fade.append(np.repeat(pulse, 4))
        self.o.data.vertices.foreach_set("co", place(np.concatenate(co).astype(np.float32)).ravel())
        self.o.data.attributes["fade"].data.foreach_set("value", np.concatenate(fade).astype(np.float32)); self.o.data.update()
