"""Con ve mặt Demodex folliculorum bằng thủy tinh, đúng giải phẫu: đầu miệng nhỏ ngắn (gnathosoma); ngực trước
(khoảng 1/3 thân) mang TÁM chân rất ngắn, mập, bốn đôi cách đều hai bên, mỗi chân ba đốt đầu tù, rời nhau đếm được;
thân sau thuôn dài có vân ngang, đuôi bo tròn. Ánh hổ phách mềm trong thân. Không mắt, không lông, không răng.
Trục thân: đầu +X, lưng +Z, dài 1.0; khi bò chân bước lần lượt, thân uốn nhẹ."""
import paths, bpy, math
from mathutils import Vector
import common, mats
from mats import knob
from shape import ss

SEG, RING = 32, 150
LEGS = (.135, .215, .295, .375)     # bốn đôi chân cách đều trên ngực trước (0 đầu .. 1 đuôi)

def radius(s):
    keys = ((0, 0), (.012, .036), (.040, .052), (.075, .056), (.098, .050), (.135, .098), (.215, .112), (.33, .114),
            (.40, .108), (.56, .098), (.74, .088), (.88, .078), (.945, .064), (.985, .040), (1.0, 0))
    for (a, ra), (b, rb) in zip(keys, keys[1:]):
        if a <= s <= b:
            k = (s - a) / (b - a); r = ra + (rb - ra) * k; break
    else: r = 0.0
    if s > .43: r *= 1 + .085 * (abs(math.sin((s - .43) * math.pi * 24)) - .65) * ss((s - .43) / .04)   # vân ngang
    r *= 1 - .08 * math.exp(-((s - .425) / .016) ** 2)                                                  # eo ngực - bụng
    return r * 1.08

def glass(tag, core, mid, rim, a0, a1):
    """Thủy tinh ngọc có ánh trăng viền một phía (trên - trái)."""
    g = mats.G(tag); f = g.facing()
    col = g.mix(core, mid, g.range(f, .0, .55))
    col = g.mix(col, rim, g.math("POWER", f, 2.8))
    lam = g.lambert((-.5, -.6, .62))
    col = g.mix(col, "ffffff", g.mul(g.math("POWER", lam, 22.0), .8))
    moon = g.mul(g.math("POWER", g.lambert((-.85, .15, .50)), 2.0), g.range(f, .25, .9))
    col = g.mix(col, "d8ecff", g.mul(moon, .9))
    al = g.add(g.add(g.range(g.math("POWER", f, 1.7), 0.0, .85, a0, a1), g.mul(g.math("POWER", lam, 22.0), .4)),
               g.mul(moon, .45))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", 1.0), em.inputs["Strength"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.math("MINIMUM", al, 1.0), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True; g.m.use_transparency_overlap = False
    return g.m

class Mite:
    def __init__(self, tag, scale=1.0):
        self.tag = tag
        self.skin = glass(tag + "s", "12486c", "3f9cba", "d4f6ff", .24, .90)
        self.limb = glass(tag + "k", "3a8cb0", "8cdcea", "ffffff", .66, 1.0)
        self.gut = mats.glow(tag + "g", "ffb45a", .5, soft=3.2)
        self.seed = mats.glow(tag + "q", "ffc878", .15, soft=1.8)
        self.root = bpy.data.objects.new(tag, None); bpy.context.scene.collection.objects.link(self.root)
        self.root.scale = (scale,) * 3
        self.body = self.grid(tag + "b", RING, SEG, self.skin)
        self.legs = [self.grid(f"{tag}l{i}", 22, 14, self.limb) for i in range(8)]
        self.palps = [common.inst(f"{tag}p{k}", common.ico(f"{tag}pm{k}", 3, 1.0, self.limb), scale=(.024, .013, .008))
                      for k in range(2)]
        self.core = self.grid(tag + "core", 40, 16, self.gut)
        ball = common.ico(tag + "q", 2, 1.0, self.seed)
        self.seeds = [common.inst(f"{tag}q{i}", ball) for i in range(16)]
        parts = [self.body, self.core] + self.legs + self.palps + self.seeds
        for o in parts: o.parent = self.root
        self.objects = [self.root] + parts

    def grid(self, name, rows, seg, mat):
        faces = []
        for i in range(rows - 1):
            for k in range(seg):
                a, b = i * seg + k, i * seg + (k + 1) % seg
                faces.append((a, b, b + seg, a + seg))
        me = bpy.data.meshes.new(name); me.from_pydata([(0, 0, 0)] * (rows * seg), [], faces)
        for p in me.polygons: p.use_smooth = True
        me.materials.append(mat)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o

    def spine(self, s, phase, bend, lift):
        x = .5 - s
        y = bend * ((s - .35) ** 2 - .08) + .030 * math.sin(s * 4.5 - phase) * ss((s - .35) / .4)
        z = lift * max(0.0, .45 - s) ** 2 * 1.6
        return Vector((x, y, z))

    def tube(self, o, sp, s0, s1, rows, seg, rad, flat=.9):
        co = []
        for i in range(rows):
            u = i / (rows - 1); s = s0 + (s1 - s0) * u
            p = sp(s); t = (sp(s - .008) - sp(s + .008)).normalized()
            side = Vector((0, 0, 1)).cross(t).normalized(); up = t.cross(side)
            r = rad(u, s)
            for k in range(seg):
                a = k / seg * 6.2832
                co += list(p + side * (math.cos(a) * r) + up * (math.sin(a) * r * flat))
        o.data.vertices.foreach_set("co", co); o.data.update()

    def set(self, phase, bend=0.0, lift=0.0, fed=0.0, glow=1.0, eat_hot=0.0):
        sp = lambda s: self.spine(s, phase, bend, lift)
        self.tube(self.body, sp, 0.0, 1.0, RING, SEG, lambda u, s: radius(s))
        self.tube(self.core, sp, .15, .88, 40, 16,
                  lambda u, s: radius(s) * (.66 + .16 * fed) * math.sin(math.pi * min(.99, max(.01, u))) ** .6)
        for i, o in enumerate(self.seeds):                  # hạt thức ăn mờ, rải trong thân
            s = .17 + .68 * i / 15; r = radius(s)
            p = sp(s)
            o.location = p + Vector((0, math.sin(i * 2.4) * r * .40, math.cos(i * 1.7) * r * .30))
            on = ss(fed * 1.6 + .45 - i / 20)
            o.scale = (r * (.13 + .08 * on) * (1.2 + .3 * math.sin(i * 5.1)),) * 3
        for n, o in enumerate(self.legs):
            pair, sign = n // 2, 1 if n % 2 == 0 else -1
            step = phase * 1.6 - pair * 1.5708 + (0 if sign > 0 else math.pi)     # bước lần lượt, hai bên so le
            self.leg(o, sp(LEGS[pair]), radius(LEGS[pair]), sign, pair, step)
        head = sp(.015)
        for k, o in enumerate(self.palps):
            o.location = head + Vector((.008, (.007 if k else -.007), -.030 + .004 * math.sin(phase * 3 + k * 3)))
        knob(self.gut, "gain", glow * (.30 + .30 * fed + .20 * eat_hot))
        knob(self.seed, "gain", glow * (.14 + .06 * fed))
        knob(self.skin, "gain", glow); knob(self.limb, "gain", glow)

    def leg(self, o, base, r, sign, pair, ph):
        """Mấu chân tù ba đốt, ngắn và mập, chĩa ngang ra; hai đôi đầu hơi hướng trước, đôi cuối hơi hướng sau."""
        fan = (.030, .012, -.004, -.022)[pair]
        swing, up = .026 * math.sin(ph), .030 * max(0.0, math.cos(ph))
        a = base + Vector((0, sign * r * .72, -r * .42))
        b = base + Vector((fan + swing, sign * (r + .098), -r * .78 + up))
        co = []
        axis = (b - a); length = axis.length; t = axis / length
        n1 = t.cross(Vector((1, 0, 0))).normalized(); n2 = t.cross(n1)
        for i in range(22):
            u = i / 21
            rad = .033 - .010 * u
            rad *= 1 - .30 * math.exp(-((u - .40) / .045) ** 2) - .30 * math.exp(-((u - .70) / .045) ** 2)   # ngấn đốt
            p = a + axis * u
            if u > .86:                                    # đầu tù bo tròn
                k = (u - .86) / .14; rad *= math.sqrt(max(0.02, 1 - k * k)); p = a + axis * (.86 + .14 * k)
            for j in range(14):
                ang = j / 14 * 6.2832
                co += list(p + (n1 * math.cos(ang) + n2 * math.sin(ang)) * rad)
        o.data.vertices.foreach_set("co", co); o.data.update()
