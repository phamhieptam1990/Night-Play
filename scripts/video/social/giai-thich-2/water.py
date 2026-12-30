"""Nước: metaball nối liền (dựng ở tỉ lệ x20 rồi thu nhỏ), đường miệng -> vòng HAI BÊN nắp -> thực quản."""
import bpy, math, random
from mathutils import Vector
import geo, mats
from timeline import XC

# x tính theo trục thanh quản khi qua nắp; dx = nửa khoảng tách hai dòng
PATH = [(0, -.152, 1.512, 0), (0, -.112, 1.514, 0), (0, -.074, 1.519, 0), (0, -.046, 1.513, 0), (0, -.030, 1.497, 0),
        (XC, -.028, 1.482, .010), (XC, -.028, 1.466, .021), (XC, -.026, 1.450, .022), (XC, -.020, 1.432, .017),
        (XC * .6, -.012, 1.414, .006), (0, -.006, 1.392, 0), (0, .006, 1.355, 0), (.004, .009, 1.30, 0),
        (.010, .010, 1.22, 0)]
K = 20.0

def water_mat():
    g = mats.G("water")
    face = g.facing()
    n = g.n("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 95; n.inputs["Detail"].default_value = 1.5
    n.inputs["Distortion"].default_value = .9
    pos = g.n("ShaderNodeNewGeometry"); move = g.n("ShaderNodeVectorMath", operation="ADD")
    flow = g.n("ShaderNodeCombineXYZ"); g.link(g.val("flow", 0.0), flow.inputs["Z"])
    g.link(pos.outputs["Position"], move.inputs[0]); g.link(flow.outputs[0], move.inputs[1])
    g.link(move.outputs[0], n.inputs["Vector"])
    caustic = g.math("POWER", g.range(g.math("ABSOLUTE", g.math("SUBTRACT", n.outputs["Fac"], .5)), 0.0, .05, 1, 0), 1.5)
    col = g.mix("0a63d6", "63cdff", g.range(face, .05, .65))
    col = g.mix(col, "ecfeff", g.range(face, .62, .95))
    spec = 0.0
    for d, sharp, k in (((-.5, -.55, .66), 40, 2.4), ((.75, -.2, .35), 70, 1.6), ((.1, .5, .85), 30, .9)):
        spec = g.add(spec, g.mul(g.math("POWER", g.lambert(d), sharp), k))
    light = g.add(g.add(.50, g.mul(caustic, 1.1)), g.add(spec, g.mul(g.math("POWER", face, 3.0), .9)))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(light, em.inputs["Strength"])
    alpha = g.math("MINIMUM", g.add(g.add(g.add(.13, g.mul(caustic, .35)), g.mul(g.math("POWER", face, 1.8), .85)), spec), 1.0)
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.mul(alpha, g.val("alpha", 1.0)), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1])
    g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True; g.m.use_transparency_overlap = False
    return g.m

class Water:
    def __init__(self):
        self.path = geo.Path([p[:3] for p in PATH])
        self.marks = [(self.path.u_near(p[:3]) * self.path.l[-1], p[3]) for p in PATH]
        self.mat = water_mat()
        mb = bpy.data.metaballs.new("water"); mb.resolution = mb.render_resolution = .021; mb.threshold = .6
        mb.materials.append(self.mat); self.mb = mb
        self.o = bpy.data.objects.new("water", mb); bpy.context.scene.collection.objects.link(self.o)
        self.o.scale = (1 / K,) * 3
        # giọt bắn trước mặt sóng và bọt khí bên trong
        self.bub_mat = mats.glow("bubble", "e8fdff", .75, soft=.25)
        rim = mats.G("bubrim"); face = rim.facing()
        self.bub_mat = rim.additive("e8fdff", rim.mul(rim.math("POWER", face, 2.5), rim.val("gain", 1.3)))
        rng = random.Random(5)
        def ball(tag, mat, r):
            o = geo.sphere(tag, (0, 0, 0), r, mat, 2); return o
        self.drops = [(ball(f"drop{i}", self.mat, 1.0), rng.random(), rng.uniform(-1, 1), rng.uniform(-1, 1),
                       rng.uniform(.0009, .0024)) for i in range(16)]
        self.bubbles = []
        for i in range(22):
            o = ball(f"bub{i}", self.bub_mat, 1.0)
            self.bubbles.append((o, rng.random(), rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(.0006, .0016)))

    def split(self, s):
        m = self.marks
        if s <= m[0][0]: return 0.0
        for (a, va), (b, vb) in zip(m, m[1:]):
            if s <= b: x = (s - a) / max(1e-9, b - a); return va + (vb - va) * x * x * (3 - 2 * x)
        return 0.0

    def set(self, head, length, amp, t, dur, split=1.0):
        mb = self.mb; mb.elements.clear(); self.o.hide_render = amp < .02
        mats.knob(self.mat, "alpha", amp); mats.knob(self.mat, "flow", .035 * math.sin(6.2832 * t * 16 / dur))
        mats.knob(self.bub_mat, "gain", 1.3 * amp)
        for o, *_ in self.drops + self.bubbles: o.hide_render = amp < .5
        if amp < .02: return
        total = self.path.l[-1]; s = max(0.0, head - length); w = 6.2832 * t / dur
        while s <= min(head, total):
            x = (s - (head - length)) / length  # 0 đuôi, 1 đầu
            body = (.36 + .50 * x ** 1.5 + (.20 + .22 * split) * math.exp(-((x - .86) / .11) ** 2)) * min(1.0, .45 + x * 5)
            if not split:  # dòng đang đổ tới: thân đều, đầu tù lồi lõm (không thành nòng nọc)
                body = (.52 + .14 * x + .22 * math.exp(-((x - .90) / .09) ** 2)) * min(1.0, .5 + x * 4)
            body *= math.sqrt(max(.10, 1 - max(0, (x - .90) / .12) ** 2))
            calm = 1.0 if split else .35
            wave = 1 + calm * (.14 * math.sin(s * 205 - w * 90) + .08 * math.sin(s * 455 - w * 151))
            pos = self.path.at(s / total)[0]; dx = self.split(s) * split
            sides = (-1, 1) if dx > .0015 else (0,)
            r = .0069 * body * wave * (1 - .14 * min(1, dx / .018))
            for side in sides:
                off = Vector((side * dx + .0024 * math.sin(s * 170 - w * 70 + side), 0, .0022 * math.sin(s * 250 - w * 110)))
                e = mb.elements.new(); e.radius = r * 2.05 * K; e.co = (pos + off) * K
                if x > .84:  # mặt trước nhấp nhô: vài vấu nước lệch khỏi trục
                    for j in (0, 1):
                        a = w * 60 + j * 3.1 + s * 700
                        e = mb.elements.new(); e.radius = r * 1.25 * K
                        e.co = (pos + off + Vector((math.cos(a), 0, math.sin(a))) * r * .95) * K
            s += .0026
        def place(o, s0, u, v, size):
            s0 = max(0.0, min(total, s0)); pos, _, p, q = self.path.at(s0 / total)
            dx = self.split(s0) * split * (1 if u > 0 else -1)
            o.location = pos + Vector((dx, 0, 0)) + p * u + q * v
            o.scale = (size,) * 3
        for o, k, u, v, size in self.drops:  # tia nhỏ tách khỏi đầu sóng
            c = (k + t * round(2.3 * dur) / dur) % 1.0  # tuần hoàn theo phim để xem lặp
            place(o, head - .006 + c * .020, u * (.006 + .009 * c), v * (.006 + .009 * c) + .003 * math.sin(c * 3.1),
                  size * (1 - .55 * c))
        for o, k, u, v, size in self.bubbles:
            c = (k + t * round(.9 * dur) / dur) % 1.0
            place(o, head - length * (.06 + .80 * c), u * .0036, v * .0036, size * min(1, (1 - c) * 4))
