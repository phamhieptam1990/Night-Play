"""Luồng khí: dải khói phát sáng mềm + sợi mảnh + hạt li ti, cập nhật theo khung."""
import bpy, bmesh, math, random
from mathutils import Vector
from geo import Path, tube
import mats

_dot = {}

def dot_mesh(color):
    if color not in _dot:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
        me = bpy.data.meshes.new("dot"); bm.to_mesh(me); bm.free()
        me.materials.append(mats.glow("dot_" + color, color, .85)); _dot[color] = me
    return _dot[color]

def dot(name, color):
    o = bpy.data.objects.new(name, dot_mesh(color)); bpy.context.scene.collection.objects.link(o)
    o.rotation_mode = "QUATERNION"
    return o

class Stream:
    def __init__(self, name, points, wide=.016, tight=.0042, count=200, seed=3, color="35f2d2", level=1.0):
        rng = random.Random(seed); self.path = path = Path(points)
        self.rad = lambda u: tight + (wide - tight) * max(0, 1 - u / .2) ** 1.6
        self.mats = []; self.objs = []
        def ribbon(tag, pts, radius, col, strength, soft, freq):
            m = mats.flow(f"{name}_{tag}", col, strength * level, soft, freq)
            self.mats.append(m)
            self.objs.append(tube(f"{name}_{tag}", pts, radius, m, taper=lambda u: self.rad(u) / tight, segs=14, n=110))
        base = [path.at(i / 48)[0] for i in range(49)]
        ribbon("smoke", base, tight * 1.35, color, .30, 2.2, 19)
        ribbon("core", base, tight * .42, "8dffee", .55, 1.2, 33)
        for s in range(3):
            pts = []
            for i in range(73):
                u = i / 72; pos, _, a, b = path.at(u)
                ang = u * path.l[-1] * 48 + s * 2.094
                r = self.rad(u) * (.75 + .45 * math.sin(u * 17 + s * 2))
                pts.append(pos + (a * math.cos(ang) + b * math.sin(ang)) * r)
            ribbon(f"w{s}", pts, tight * .15, color, .62, 1.0, 23 + s * 7)
        self.dots = [(dot(f"{name}_d{i}", "a8fff0" if i % 3 else color), rng.random(), rng.gauss(0, .7),
                      rng.gauss(0, .7), .00026 + rng.random() ** 3 * .0005) for i in range(count)]

    def set(self, t, head=2.0, amp=1.0, speed=.30, stop=1.0):
        """head: đầu dòng đã tới đâu (0..1.15); stop: bị chặn ở u=stop."""
        head = min(head, stop + .04); on = amp > .01 and head > .01
        for i, m in enumerate(self.mats):
            mats.knob(m, "head", head); mats.knob(m, "amp", amp); mats.knob(m, "phase", t * (7.5 + i))
        for o in self.objs: o.hide_render = not on
        for o, u0, g1, g2, size in self.dots:
            u = (u0 + t * speed / max(.2, self.path.l[-1]) * .35) % 1.0
            vis = on and u < head - .02 and .03 < u < .97
            o.hide_render = not vis
            if not vis: continue
            pos, tan, a, b = self.path.at(u)
            o.location = pos + (a * g1 + b * g2) * self.rad(u) * 1.15
            o.rotation_quaternion = tan.to_track_quat("Z", "Y")
            k = size * min(1, amp) * min(1, (1 - u) * 8, u * 8)
            o.scale = (k, k, k * 2.2)

class Bounce:
    """Khí đập vào chỗ tắc rồi dội ngược ra."""
    def __init__(self, hit, count=130, seed=11):
        rng = random.Random(seed); self.hit = Vector(hit); self.dots = []
        for i in range(count):
            d = Vector((rng.gauss(0, .9), rng.gauss(-.1, .5), abs(rng.gauss(.25, .5)))).normalized()
            self.dots.append((dot(f"bn{i}", "a8fff0" if i % 3 else "35f2d2"), rng.random(), d,
                              .012 + rng.random() * .030, .00035 + rng.random() ** 3 * .0008))

    def set(self, t, level):
        for o, u0, d, reach, size in self.dots:
            p = (u0 + t * 1.7) % 1.0
            o.hide_render = level < .02
            o.location = self.hit + d * reach * (1 - (1 - p) ** 2) + Vector((0, 0, -.006 * p * p))
            o.rotation_quaternion = d.to_track_quat("Z", "Y")
            k = size * level * (1 - p)
            o.scale = (k, k, k * 3.0)
