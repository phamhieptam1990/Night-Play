"""Cảnh E: bên trong viên sỏi. Vi khuẩn chen kín trong chất nền nhầy, ba lớp chuyển dần không đều; ôxy, đường, axit."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, noise
import kit, mats, mouth, timeline as tl
from mats import knob

def height(r):                              # lòng bát thoải: lõi sâu nhất (Y dương = sâu), không còn bậc trống
    return 6.0 * (1 - tl.ramp(r, .5, 11.5))

def warp(a):                                # méo đều các vòng để không thành hình bia tròn
    return 1 + .24 * noise.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, 4.2))) + .09 * math.sin(3 * a + 1)

def relief(x, z):
    return noise.noise(Vector((x * .55, z * .55, 1))) * .6 + noise.noise(Vector((x * 1.7, z * 1.7, 3))) * .2

def layer(r, x, z):
    """Lớp chuyển dần: bán kính bị xô bởi nhiễu -> 0 ngoài, 1 giữa, 2 lõi."""
    q = r + 1.9 * noise.noise(Vector((x * .42, z * .42, 7))) + .9 * noise.noise(Vector((x * 1.3, z * 1.3, 2)))
    return 0 if q > 6.0 else 1 if q > 2.9 else 2

class Inside:
    def __init__(self, col, bac):
        self.c = Vector((tl.XE, 0, 0)); self.height = height
        self.matrix(col)
        acid = kit.tissue("acid", "4c6a00", "c4e020", "fcff90", "ffffd0", rimk=.8, mottle=2.4, alpha=True); self.acid_m = acid
        self.acid = self.disc("acidm", col, .05, 2.9, acid, .25, 24)
        rr = random.Random(21); self.bugs = []
        step = .60
        nx, nz = int(30 / step), int(36 / step)
        for j in range(nz):                                   # lưới xô lệch: phủ kín đều, không hở mảng
            for i in range(nx):
                x = -15 + step * (i + rr.random()); z = -18 + step * (j + rr.random())
                a = math.atan2(z / 1.18, x); r = math.hypot(x, z / 1.18) / warp(a)
                if r > 14.0: continue
                k = layer(r, x, z); rod, coc, _ = bac[k]
                y = height(r) - rr.uniform(.05, .95) + relief(x, z)
                self.bug(col, rr, rod if rr.random() < (.62 if k < 2 else .4) else coc, (x, y, z), rr.uniform(.34, .66), r)
        for i in range(26):                                   # vài con to sát máy cho có chiều sâu
            rod, coc, _ = bac[0]; a = i * 2.4; r = rr.uniform(10.0, 14.0)
            self.bug(col, rr, rod if i % 3 else coc, (r * math.cos(a), rr.uniform(-5.5, -2.0), r * math.sin(a) * 1.25),
                     rr.uniform(.8, 1.3), r)
        self.tunnel_and_crust(col, bac, rr)
        self.extras(col, rr)

    def bug(self, col, rr, me, p, size, r):
        o = kit.inst("bug", me, col, self.c + Vector(p), .1, (rr.uniform(-.5, .5), rr.uniform(0, 6.28), rr.uniform(-.7, .7)))
        self.bugs.append((o, size, rr.random() * 6, r, o.location.copy()))

    def disc(self, name, col, r0, r1, mat, lift=0.0, nr=60, na=200):
        rings = []
        for j in range(nr + 1):
            r = r0 + (r1 - r0) * j / nr; ring = []
            for i in range(na):
                a = i / na * 6.2832; x, z = r * warp(a) * math.cos(a), r * warp(a) * math.sin(a) * 1.18
                ring.append(self.c + Vector((x, height(r + .5 * noise.noise(Vector((x * .7, z * .7, 9))))
                                             + relief(x, z) - lift, z)))
            rings.append(ring)
        return kit.loft(name, rings, mat, col, flip=True)

    def matrix(self, col):
        """Chất nền nhầy: mặt bát đổi màu dần theo lớp (thuộc tính 'band') và các cục nhầy mờ."""
        o = self.disc("matrix", col, .05, 26.0, None, -.15, 130, 240)
        me = o.data; vals = []
        for v in me.vertices:
            p = v.co - self.c; a = math.atan2(p.z / 1.18, p.x); r = math.hypot(p.x, p.z / 1.18) / warp(a)
            vals.append(r + 1.9 * noise.noise(Vector((p.x * .42, p.z * .42, 7))))
        me.attributes.new("band", "FLOAT", "POINT").data.foreach_set("value", vals)
        g = mats.G("gel"); band = g.attr("band")
        col_ = g.mix("32206c", "25604c", g.range(band, 2.0, 4.4))
        col_ = g.mix(col_, "185478", g.range(band, 5.0, 7.4))
        tc = g.n("ShaderNodeNewGeometry"); nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6
        nz.inputs["Detail"].default_value = 4.0; g.link(tc.outputs["Position"], nz.inputs["Vector"])
        col_ = g.mix(col_, "0e1436", g.range(nz.outputs["Fac"], .46, .64, 0.0, .55))
        col_ = g.mix(col_, "9cd8ec", g.mul(g.range(g.facing(), .3, .9), .35))
        em = g.n("ShaderNodeEmission"); g.link(col_, em.inputs["Color"])
        out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
        me.materials.append(g.m)

    def tunnel_and_crust(self, col, bac, rr):
        self.tunnel = []                                      # vi khuẩn trôi dọc đường lao vào (chỉ cảnh plunge)
        for i in range(260):
            rod, coc, _ = bac[0 if rr.random() < .6 else 1]; a = rr.random() * 6.283; r = rr.uniform(4.2, 11.0)
            o = kit.inst("tun", rod if rr.random() < .6 else coc, col,
                         self.c + Vector((r * math.cos(a), rr.uniform(-40, -9), r * math.sin(a) * 1.4 - 2)),
                         .1, (rr.uniform(-1, 1), rr.uniform(0, 6.28), rr.uniform(-1, 1)))
            self.tunnel.append((o, rr.uniform(.45, 1.05), rr.random() * 6))
        crust = mouth.stone_mat("crust"); crust.use_backface_culling = False; n = 90; rings = []
        for k, y in ((1.0, 0.0), (1.06, -.9), (1.35, -1.3), (1.9, -.4), (3.0, .8), (5.5, 2.0)):
            ring = []
            for i in range(n):
                a = i / n * 6.2832
                j = 1 + .26 * noise.noise(Vector((math.cos(a) * 2.6, math.sin(a) * 2.6, 2.0))) \
                    + .10 * noise.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, k)))
                r = 4.6 * j * k
                ring.append(self.c + Vector((-.6 + r * math.cos(a), -23 + y + .7 * noise.noise(Vector((a * 3, k * 4, 1))),
                                             -3.0 + r * 1.45 * math.sin(a))))
            rings.append(ring)
        self.crust = kit.loft("crust", rings, crust, col, sub=1)

    def extras(self, col, rr):
        self.o2m = mats.glass("o2", "a8f4ff", power=1.6, k=1.0, fill=.10, rim2="e0ffff", spec=1.0)
        om = kit.blob_mesh("o2m", 1.0, self.o2m, sub=4)
        self.o2 = []
        for i in range(54):
            a = rr.random() * 6.283; r0 = rr.uniform(5.0, 10.5); r1 = rr.uniform(.6, 5.0)
            self.o2.append((kit.inst("o2", om, col, self.c, .1), a, r0, r1, rr.random(), rr.uniform(.30, .60)))
        sm = kit.tissue("sugar", "8890b8", "e8ecff", "ffffff", "fff0c0", rimk=.6, spec=.9)
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.5)
        bmesh.ops.bevel(bm, geom=bm.edges, offset=.22, segments=2, affect="EDGES")
        me = bpy.data.meshes.new("cube"); bm.to_mesh(me); bm.free(); me.materials.append(sm)
        self.sugar = []
        for i in range(34):
            o = kit.inst("sugar", me, col, self.c, .1); a = rr.random() * 6.283; r = math.sqrt(rr.random()) * 3.4
            self.sugar.append((o, a, r, i / 34, rr.uniform(.34, .56), rr.random() * 6))
        self.dropm = mats.glow("drop", "e8ff40", 1.0, soft=1.2)
        dm = kit.blob_mesh("dropm", 1.0, self.dropm, sub=3)
        self.drops = [(kit.inst("drop", dm, col, self.c, .1), rr.random() * 6.283, rr.uniform(.2, 2.7), rr.random(),
                       rr.uniform(.14, .34)) for _ in range(70)]

    def apply(self, s):
        t = s["t"]; C = tl.C; c = self.c; plunge = s["name"] == "plunge"
        eat = tl.ramp(t, C[30] + .25, C[31]); sour = tl.ramp(t, C[31] - .05, C[31] + .9)
        knob(self.acid_m, "alpha", sour); self.acid.hide_render = sour <= .01
        for o, size, ph, r, home in self.bugs:
            o.scale = (size * (1 + .18 * math.sin(t * 4.6 + ph - r * .7) + (.25 * eat if r < 3 else 0)),) * 3
            o.location = home + Vector((math.sin(t * 2.1 + ph), math.sin(t * 1.3 + ph * 2) * .6, math.cos(t * 1.7 + ph))) * .09
        self.crust.hide_render = not plunge
        for o, size, ph in self.tunnel:
            o.hide_render = not plunge
            o.scale = (size * (1 + .2 * math.sin(t * 5 + ph)),) * 3
        for o, a, r0, r1, ph, size in self.o2:
            u = ((t - C[28]) * .55 + ph) % 1.0
            r = r0 + (r1 - r0) * tl.ss(u); y = -3.6 + (height(r1) - .9 + 3.6) * u ** 1.5
            k = min(1, u * 6) * (1 - tl.ramp(u, .72, 1.0)) * (1 - tl.ramp(t, C[30] - .1, C[30] + .5))
            o.hide_render = k <= .03 or t < C[28] - .3 or plunge
            o.location = c + Vector((r * math.cos(a + u * .7), y, r * math.sin(a + u * .7) * 1.18)); o.scale = (size * k,) * 3
        for o, a, r, ph, size, rot in self.sugar:
            u = (t - (C[30] - .05) - ph * .9) / .75
            o.hide_render = u <= 0 or u > 1.25
            if o.hide_render: continue
            k = min(1, u); R = 9.0 + (r - 9.0) * tl.ss(k)
            o.location = c + Vector((R * math.cos(a), -5.0 + (height(r) - 1.0 + 5.0) * k ** 1.3, R * math.sin(a) * 1.18))
            o.rotation_euler = (rot + t * 2.0, rot * 2 + t * 1.4, t)
            o.scale = (size * (1 - tl.ramp(u, .92, 1.25)),) * 3
        for o, a, r, ph, size in self.drops:
            u = ((t - C[31]) * .8 + ph) % 1.0
            o.hide_render = sour <= .05
            o.location = c + Vector((r * (1 + u * .9) * math.cos(a), height(r) - .8 - 4.2 * u, r * (1 + u * .9) * math.sin(a) * 1.18))
            o.scale = (size * sour * math.sin(math.pi * min(1, u * 1.05)) + .001,) * 3
        knob(self.dropm, "gain", .9)
