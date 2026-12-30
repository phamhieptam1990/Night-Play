"""Cảnh thuốc giải: phân tử kẹp màu ngọc (chuỗi hạt có khối) bay tới ngoạm hạt độc vàng, hạt tắt sáng."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, Matrix
import common, timeline as tl
from cells import Cell, Needle, emit
from act1 import Stage
from timeline import C, ramp
from mats import knob

# vị trí hạt độc (x, z, y, cỡ); hạt đầu là cặp chính, to và ở trước
SPOTS = ((-.05, -.02, -.55, 1.55), (.50, .55, -.25, 1.0), (-.20, .68, -.2, .9), (.62, -.12, -.3, .95),
         (.36, -.62, -.2, .85), (-.36, -.52, -.15, .8), (.12, .36, .1, .7))
R = .145          # bán kính vòng ngàm (cỡ 1)

def jaw(name, side, mat, seed):
    """Một hàm kẹp: hạt tròn xếp theo cung từ khớp (gốc toạ độ) lên đầu ngàm; side = -1 trái, 1 phải."""
    rng = random.Random(seed); bm = bmesh.new()
    def ball(p, r):
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(p))
    for i in range(12):
        u = i / 11; a = math.radians(-90 + side * (6 + 146 * u))
        p = Vector((math.cos(a) * R, 0, math.sin(a) * R + R))
        if side < 0: p.x = -abs(p.x)
        else: p.x = abs(p.x)
        r = R * (.34 - .10 * u + (.07 if i == 11 else 0))
        ball(p, r)
        for _ in range(2):
            v = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))).normalized()
            ball(p + v * r * .72, r * .55)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

class Cure(Stage):
    name = "cure"
    def build(self):
        self.b = Cell("qB", "orange", 4.6, 1.55, 71, a0=.14); self.n = Needle("qN", thick=1.15)
        jade = emit("qj", "18d8a8", 1.0, .75); tip = emit("qj2", "7affd8", 1.0, .75)
        jaws = (jaw("qjl", -1, jade, 1), jaw("qjr", 1, tip, 2))
        self.items = []
        for i in range(len(SPOTS)):
            m = emit(f"qt{i}", "ffc814", 1.5, .6)
            tox = common.inst(f"qT{i}", common.ico(f"qdot{i}", 3, 1.0, m, bump=.55, freq=2.2))
            pair = [common.inst(f"qJ{i}{k}", me) for k, me in enumerate(jaws)]
            self.items.append((tox, m, pair))

    def set(self, s):
        t = s["t"]
        self.b.place((.95, .9, 0), 80); self.b.glow(.62 + .25 * ramp(t, C[23] + .5, C[23] + 1.2))
        self.n.set((-2.05, -.05, .25), Vector((1, 0, -.14)), .8, .9, .72)
        entry = Vector((-.45, -.3, .03))
        for i, ((x, z, y, size), (tox, m, pair)) in enumerate(zip(SPOTS, self.items)):
            spread = ramp(t, tl.ST["cure"] - .3 + .05 * i, tl.ST["cure"] + .25 + .05 * i)
            p = entry.lerp(Vector((x, y, z)), spread) + Vector((0, 0, .012 * math.sin(t * 5 + i)))
            start = C[22] + .02 + .17 * i
            come = ramp(t, start, start + .42); shut = ramp(t, start + .42, start + .60)
            dead = ramp(t, start + .62, start + 1.0)
            tox.location = p; tox.rotation_euler = (i, t * .8, i * 2)
            tox.scale = (.092 * size * (1 - .28 * dead) * min(1.0, spread * 3 + .05),) * 3
            knob(m, "gain", 1.5 - 1.22 * dead + .5 * math.exp(-((t - start - .6) / .08) ** 2))
            out = Vector((x + .1, 0, z)).normalized()
            q = p + (out * 1.1 + Vector((0, -.35, 0))) * (1 - come)
            tilt = (i * 37 % 70 - 35) * math.pi / 180 + (1 - come) * 1.6
            hinge = q - Matrix.Rotation(tilt, 4, "Y") @ Vector((0, 0, R * size))
            for k, o in enumerate(pair):
                o.location = hinge; o.scale = (size,) * 3
                o.rotation_euler = (0, tilt + (-1 if k == 0 else 1) * math.radians(48) * (1 - shut), 0)
                o.hide_render = come <= .01
