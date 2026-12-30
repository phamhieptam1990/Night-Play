"""Dây thanh tự dựng: hai nếp mô thủy tinh vàng có độ dày, từ mép trước (sụn giáp) ra sau (sụn phễu).
open = 1: chữ V mở; open = 0: khép thành một khe; vib: rung khi nói."""
import bpy, math
from mathutils import Vector
import geo, mats
from timeline import XC

FRONT, BACK, Z = -.0665, -.0455, 1.4418
N, M = 40, 14  # dọc dây, quanh tiết diện

def fold_mat(name):
    g = mats.G(name); face = g.facing(); edge = g.attr("edge")
    col = g.mix("b08a00", "ffd000", g.range(edge, .1, .8))
    col = g.mix(col, "fff2a8", g.math("MAXIMUM", g.range(edge, .86, 1.0), g.range(face, .6, 1.0)))
    light = g.add(.16, g.mul(g.math("POWER", g.lambert((-.35, -.5, .8)), 3.0), .34))
    light = g.add(light, g.mul(g.math("POWER", g.lambert((.5, -.35, .75)), 30), .7))
    light = g.add(light, g.mul(g.math("POWER", edge, 6.0), 1.0))
    light = g.add(light, g.mul(face, .45))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    g.link(g.mul(light, g.val("gain", 1.0)), em.inputs["Strength"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.val("alpha", .97), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True; g.m.use_transparency_overlap = False
    return g.m

def profile(k):
    """Tiết diện theo k 0..1: (ngang từ mép tự do ra thành, cao, độ 'mép')."""
    a = 6.2832 * k
    c, s = math.cos(a), math.sin(a)
    lat = .5 - .5 * c  # 0 = mép tự do, 1 = bám thành
    up = s * (.55 + .45 * min(1, lat * 2.2))
    return lat, up, max(0.0, 1 - lat * 1.5) * (1.0 if s > -.2 else .5)

class Folds:
    def __init__(self):
        self.mat = fold_mat("fold"); self.objs = []
        faces = []
        for i in range(N):
            for k in range(M):
                a, b = i * M + k, i * M + (k + 1) % M
                faces.append((a, b, b + M, a + M))
        for side in (-1, 1):
            f = [tuple(reversed(x)) for x in faces] if side > 0 else faces
            caps = [tuple(range(M))[::-side], tuple(range(N * M, N * M + M))[::side]]
            o = geo.mesh_from(f"fold{side}", self.verts(side, 1, 0, 0), f + caps, self.mat)
            a = o.data.attributes.new("edge", "FLOAT", "POINT")
            a.data.foreach_set("value", [profile(k / M)[2] for i in range(N + 1) for k in range(M)])
            self.objs.append(o)
        # vạch sáng dọc mép tự do (nhận ra ở cảnh xa) + quầng vàng
        self.line_mat = mats.glow("seam", "ffd978", 1.0, soft=1.4)
        self.lines = [geo.tube(f"seam{s}", self.edge(s, 1, 0, 0), .00042, self.line_mat,
                               taper=lambda u: .35 + .65 * math.sin(math.pi * (.05 + .9 * u)), segs=8, n=60) for s in (-1, 1)]
        self.halo_mat = mats.glow("fhalo", "ffb02e", .1, soft=2.6)
        self.halo = geo.sphere("fhalo", (XC, (FRONT + BACK) / 2, Z), .0125, self.halo_mat, 3, (.75, 1.25, .45))

    def gap(self, s, open_, vib, phase):
        """Nửa khe tại s (0 trước .. 1 sau)."""
        g = .00022 + open_ * .0062 * s ** .95
        if vib > 0: g += vib * .00125 * math.sin(math.pi * s) * (.5 + .5 * math.sin(phase - s * 2.0))
        return g

    def edge(self, side, open_, vib, phase):
        return [(XC + side * self.gap(i / 24, open_, vib, phase), FRONT + (BACK - FRONT) * i / 24, Z + .0021)
                for i in range(25)]

    def verts(self, side, open_, vib, phase):
        out = []
        for i in range(N + 1):
            s = i / N; y = FRONT + (BACK - FRONT) * s
            width = .0030 + .0058 * math.sin(math.pi * (.10 + .62 * s))
            th = .0022 * (.55 + .45 * math.sin(math.pi * (.08 + .84 * s)))
            gap = self.gap(s, open_, vib, phase)
            for k in range(M):
                lat, up, _ = profile(k / M)
                x = XC + side * (gap + lat * width)
                out.append(Vector((x, y + lat * lat * .0016 * s, Z + up * th - lat * .0008)))
        return out

    def set(self, open_, vib, gold, flash, lift, t):
        phase = t * 6.2832 * 7.5
        off = Vector((0, -.004, .011)) * lift
        for side, o, line in zip((-1, 1), self.objs, self.lines):
            o.data.vertices.foreach_set("co", [c for v in self.verts(side, open_, vib, phase) for c in v])
            o.data.update(); o.location = off
            path = geo.Path(self.edge(side, open_, vib, phase))
            pts, frames = [], []
            for i in range(61):
                p, _, a, b = path.at(i / 60); pts.append(p); frames.append((a, b))
            rad = [.00042 * (.35 + .65 * math.sin(math.pi * (.05 + .9 * i / 60))) * (1 + flash * .9) for i in range(61)]
            line.data.vertices.foreach_set("co", [c for v in geo.rings(pts, frames, rad, 8) for c in v])
            line.data.update(); line.location = off
        mats.knob(self.mat, "gain", .46 + .26 * gold + .25 * flash)
        mats.knob(self.line_mat, "gain", .25 + .85 * gold + 1.6 * flash)
        mats.knob(self.halo_mat, "gain", .012 + .032 * gold + .07 * flash)
        self.halo.location = Vector((XC, (FRONT + BACK) / 2, Z)) + off
        k = 1 + .5 * flash; self.halo.scale = (.75 * k, 1.25 * k, .45 * k)
