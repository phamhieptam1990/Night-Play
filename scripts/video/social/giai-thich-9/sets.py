"""Cảnh C (mười người), D (viên sỏi lớn có vi khuẩn bám mặt)."""
import paths, bpy, math, random
import numpy as np
from mathutils import Vector, noise
import kit, mats, mouth, head, timeline as tl
from mats import knob

class People:
    ROWS = ((3, 33.0), (2, 0.0), (3, -33.0), (2, -66.0))
    LIT = (3, 5, 7)          # hàng 2 và 3: không nằm dưới chữ 3 IN 10 hay phụ đề

    def __init__(self, col):
        me, _ = head.base_mesh()
        o = bpy.data.objects.new("tmp", me); bpy.context.scene.collection.objects.link(o)
        d = o.modifiers.new("d", "DECIMATE"); d.ratio = .22
        low = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        bpy.data.objects.remove(o)
        import bmesh
        bm = bmesh.new(); bm.from_mesh(low)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if abs(v.co.x) > 14.5 or v.co.z < -21], context="VERTS")
        bm.to_mesh(low); bm.free()
        for p in low.polygons: p.use_smooth = True
        self.items = []; i = 0; rr = random.Random(2)
        for n, z in self.ROWS:
            for k in range(n):
                x = (k - (n - 1) / 2) * 30.0
                m = self.glass(f"bust{i}", i in self.LIT)
                me = low.copy(); me.materials.clear(); me.materials.append(m)
                ob = kit.inst(f"bust{i}", me, col, (tl.XC + x, 0, z + 13), 1.0, (0, 0, rr.uniform(-.2, .2)))
                self.items.append((ob, m, i in self.LIT, (tl.XC + x, -4.0, z + 13 - 8.5))); i += 1
        stone = mouth.stone_mat("stoneC"); sm = mouth.stone_mesh("sc", stone)
        self.glow = mats.glow("throatglow", "ffd870", 1.0, soft=2.4)
        self.dots = []
        for ob, m, lit, p in self.items:
            if not lit: continue
            a = []
            for sx in (-1.7,):
                q = (p[0] + sx, p[1] - 2.0, p[2])
                a.append(kit.inst("pstone", sm, col, q, 1.55))
                gm = kit.blob_mesh("halo", 1.0, self.glow, sub=3); a.append(kit.inst("phalo", gm, col, q, 4.6))
            self.dots.append(a)

    def glass(self, name, lit):
        g = mats.G(name); f = g.facing()
        cold = g.mix("3a9cd8", "5c74e8", g.range(g.position(normal=True)["X"], -.6, .6))
        col = g.mix(cold, "ffc46a", g.val("warm", 0.0))
        total = g.add(g.mul(g.math("POWER", f, 2.0), .50), .016)
        total = g.add(total, g.mul(g.math("POWER", g.lambert((-.55, -.62, .56)), 24), .14))
        tc = g.n("ShaderNodeTexCoord"); sep = g.n("ShaderNodeSeparateXYZ"); g.link(tc.outputs["Object"], sep.inputs[0])
        total = g.mul(total, g.range(sep.outputs["Z"], -20.0, -11.0),
                      g.range(g.math("ABSOLUTE", sep.outputs["X"]), 9.5, 14.3, 1.0, 0.0))
        return g.additive(col, g.mul(total, g.val("gain", 1.0)), .9)

    def apply(self, s):
        t = s["t"]; C = tl.C; w = tl.ramp(t, C[18] - .15, C[18] + .25)
        for i, (ob, m, lit, p) in enumerate(self.items):
            pop = tl.ramp(t, s["t0"] + .03 * i, s["t0"] + .25 + .03 * i)
            ob.scale = (.92 + .08 * pop,) * 3
            ob.rotation_euler = (0, 0, .22 * math.sin(1.7 * t + i * 1.3))
            knob(m, "warm", w if lit else 0.0); knob(m, "gain", (1.0 + .35 * w) if lit else 1.0 - .45 * w)
        for k, objs in enumerate(self.dots):
            a = tl.ramp(t, C[18] - .1 + .1 * k, C[18] + .2 + .1 * k)
            for j, o in enumerate(objs):
                o.hide_render = a <= .02
                o.scale = ((1.55 if j % 2 == 0 else 4.6 + .5 * s["breath"]) * a,) * 3
        knob(self.glow, "gain", .8 * w)

class Stone:
    """D: viên sỏi nằm trong hốc; vi khuẩn hiện dần trên bề mặt khi 'có sự sống'."""
    R = 5.0
    def __init__(self, col, bac):
        m = mouth.stone_mat("stoneD"); self.m = m
        me = kit.blob_mesh("bigstone", self.R, m, sub=7, bump=.17, freq=.48, scale=(1.0, .92, 1.1), seed=2)
        for v in me.vertices:
            v.co *= 1 + .035 * noise.noise(v.co * 1.6) + .016 * noise.noise(v.co * 4.5)
        self.stone = kit.inst("bigstone", me, col, (tl.XD, 0, 0))
        wall = kit.tissue("crypt", "14082a", "521e56", "9a4a7c", "5c90d8", rimk=.4, mottle=.7, spec=.3)
        n, mm = 96, 40; rings = []
        for j in range(mm + 1):
            q = j / mm; rad = 4.2 + 15 * q ** 1.1; y = 8.0 - 9.5 * math.sin(min(1, q * 1.1) * math.pi / 2)
            r = []
            for i in range(n):
                a = i / n * 6.2832; d = Vector((math.cos(a) * rad, y, math.sin(a) * rad * 1.35))
                k = noise.noise(d * .28)
                r.append(Vector((tl.XD + d.x * (1 + .14 * k), d.y + 2.2 * k, d.z * (1 + .1 * k))))
            rings.append(r)
        wall.use_backface_culling = False; kit.loft("crypt", rings, wall, col, sub=1)
        c = rings[0]; kit.mesh("cryptend", c + [Vector((tl.XD, 9, 0))], [(k, (k + 1) % n, n) for k in range(n)], wall, col)
        rr = random.Random(8); self.bugs = []
        pts = [(v.co.copy(), v.normal.copy()) for v in me.vertices if v.co.y < .5]
        rr.shuffle(pts); taken = []                            # rải cách nhau để không cắm vào nhau
        for p, nor in pts:
            if len(taken) >= 300: break
            if any((p - q).length_squared < .50 for q in taken): continue
            taken.append(p)
            kind = rr.random(); rod, coc, _ = bac[0 if rr.random() < .6 else 1]
            size = rr.uniform(.32, .52); is_rod = kind < .55
            o = kit.inst("sbug", rod if is_rod else coc, col, Vector((tl.XD, 0, 0)), .1)
            r = max((v.co.yz.length if is_rod else v.co.length) for v in o.data.vertices)
            o.location = Vector((tl.XD, 0, 0)) + p * 1.018 + nor * (r * size * 1.16 + .14)    # nổi hẳn trên mặt sỏi
            o.rotation_euler = nor.to_track_quat("Y", "Z").to_euler(); o.rotation_euler.rotate_axis("Y", rr.uniform(0, 3.1))
            d = (p - Vector((0, -4.6, 0))).length
            self.bugs.append((o, size, d, rr.random() * 6))

    def apply(self, s):
        t = s["t"]; C = tl.C
        self.stone.scale = (1 + .018 * s["breath"] * tl.ramp(t, C[23], C[25]),) * 3
        self.stone.rotation_euler = (0, .10 * (t - C[23]), .05 * (t - C[23]))
        for o, size, d, ph in self.bugs:
            a = tl.ramp(t, C[25] - .35 + d * .07, C[25] + .1 + d * .07)
            o.hide_render = a <= .02
            o.scale = (size * a * (1 + .09 * math.sin(t * 5 + ph)),) * 3
