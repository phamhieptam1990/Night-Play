"""Hồng cầu (đĩa lõm hai mặt), tiểu cầu (đĩa nhỏ hơn hẳn, mọc gai), vòng tín hiệu gọi thêm."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, Quaternion
import geo, mats, mats3, vessel, flow
import timeline as tl
from mats import knob
from timeline import ss, ramp

RBC_R, PLT_R = .76, .28
L = vessel.Z1 - vessel.Z0 - 6

def rbc_mesh(mat):
    """Mặt tròn xoay Evans–Fung: giữa mỏng, vành dày."""
    n, seg = 18, 40; verts, faces = [], []
    half = lambda r: .5 * math.sqrt(max(0, 1 - r * r)) * (.23 + 2.0 * r * r - 1.12 * r ** 4)
    prof = [(math.sin(i / n * 1.5708), 1) for i in range(n + 1)] + [(math.sin(i / n * 1.5708), -1) for i in range(n - 1, -1, -1)]
    for r, s in prof:
        for k in range(seg):
            a = k / seg * 6.2832
            verts.append((r * math.cos(a) * RBC_R, r * math.sin(a) * RBC_R, s * half(r) * RBC_R))
    for i in range(len(prof) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            faces.append((a, a + seg, b + seg, b))
    me = bpy.data.meshes.new("rbc"); me.from_pydata(verts, [], faces)
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

def platelet(name, mat, seed):
    """Đĩa bầu; shape key 'spike' làm mọc chân giả."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=PLT_R)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    for v in me.vertices: v.co.z *= .45
    me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.shape_key_add(name="Basis"); key = o.shape_key_add(name="spike")
    r = random.Random(seed); arms = []
    while len(arms) < 9:
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .6))).normalized()
        if all(d.angle(a) > .65 for a, _ in arms): arms.append((d, r.uniform(.7, 1.35)))
    for i, v in enumerate(me.vertices):
        n = v.co.normalized(); grow = sum(length * max(0, n.dot(d)) ** 34 for d, length in arms)
        core = v.co.copy(); core.xy *= .86; core.z *= 1.5
        key.data[i].co = core * (1 + 1.05 * grow)
    return o

def spin(o, axis, angle, base):
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Quaternion(axis, angle) @ base

def rand_quat(r):
    return Quaternion(Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(), r.uniform(0, 6.28))

class Blood:
    """Tế bào trôi theo làn (cùng vận tốc nên không đâm nhau), làn né bên phải là chỗ nút."""
    def __init__(self):
        mat = mats3.cell("rbc", "3d1238", "b8435a", "ff9a92", "ffb4a4")
        self.me = rbc_mesh(mat); r = random.Random(3)
        # Chỗ đứng rải đều khắp lòng mạch; mỗi khung đẩy giãn (flow.relax) nên không xuyên nhau.
        taken = []
        def spot(min_d):
            for _ in range(600):
                p = Vector((r.uniform(-2.4, 2.4), r.uniform(-2.4, 2.4), r.uniform(0, L)))
                if math.hypot(p.x, p.y) > 2.35: continue
                if all(Vector((p.x - q.x, p.y - q.y, min(abs(p.z - q.z), L - abs(p.z - q.z)))).length > min_d for q in taken):
                    taken.append(p); return p
        self.cells = []
        for k in range(70):
            p = spot(2.0)
            if p is None: continue
            o = bpy.data.objects.new(f"r{k}", self.me); bpy.context.scene.collection.objects.link(o)
            self.cells.append((o, p, rand_quat(r), Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(), r.uniform(.2, .5)))
        pm = mats3.cell("pltfree", "4a3200", "cc9c00", "ffe458", "ffea60", .95)
        self.free = []
        for i in range(16):
            p = spot(1.2)
            if p is not None: self.free.append((platelet(f"free{i}", pm, 40 + i), p, rand_quat(r)))
        print("HỒNG CẦU", len(self.cells), "TIỂU CẦU", len(self.free))

    def place(self, p, c, sq):
        z = (p.z + c - vessel.Z0 - 3) % L + vessel.Z0 + 3
        return Vector((p.x, p.y, z))

    def apply(self, s, obstacles):
        c, sq = s["clock"], s["squeeze"]
        # trung bình vài lát sát nhau theo chiều dòng: hết cú giật khi hai tế bào lách qua nhau
        shifts = (-.36, -.24, -.12, 0, .12, .24, .36); acc = None
        for d in shifts:
            up = Vector((0, 0, d))  # không quấn vòng lại theo từng lát
            items = [[self.place(x[1], c, sq) + up, .76] for x in self.cells] + [[self.place(x[1], c, sq) + up, .36] for x in self.free]
            flow.relax(items, obstacles, sq)
            got = [p - up for p, _ in items]
            acc = got if acc is None else [a + b for a, b in zip(acc, got)]
        items = [(a / len(shifts), 0) for a in acc]
        for (o, p, q, axis, w), (pos, _) in zip(self.cells, items):
            o.location = pos; spin(o, axis, s["t"] * w, q)
        for (o, p, q), (pos, _) in zip(self.free, items[len(self.cells):]):
            o.location = pos; spin(o, Vector((0, 0, 1)), s["t"] * .7, q)

class Plug:
    """Nút tiểu cầu lấp chỗ hở: từng cái trôi tới, chạm mép thì mọc gai và dính."""
    def __init__(self):
        r = random.Random(17); mat = self.mat = mats3.cell("plt", "4a3200", "cc9c00", "ffe458", "ffea60", .95)
        slots = []
        for dx, nz, ny in ((.05, 6, 8), (-.45, 5, 6), (-.9, 3, 4)):
            for j in range(nz):
                for i in range(ny):
                    a = (i + .5 + .5 * (j % 2)) / (ny + .5) * 2 - 1; b = (j + .5) / nz * 2 - 1
                    if a * a * .8 + b * b * .8 > 1: continue
                    slots.append((dx + r.uniform(-.1, .1), a * 1.85, b * 1.45))
        # thứ tự: mép hở trước, giữa sau, lớp trong cuối
        slots.sort(key=lambda p: -(abs(p[1]) / 1.85 + abs(p[2]) / 1.45) * .6 - p[0])
        self.p = []
        n = len(slots)
        for i, slot in enumerate(slots):
            if i < 9: at = tl.PLATE + .15 + i * .16
            elif i < n * .55: at = tl.SPIKY + .1 + (i - 9) / max(1, n * .55 - 9) * (tl.PLUG - tl.SPIKY + .4)
            else: at = tl.CALL + .25 + (i - n * .55) / (n * .45) * 1.0
            o = platelet(f"plug{i}", mat, i)
            shed = i % 8 == 2 and i > 9
            self.p.append((o, Vector(slot), at, rand_quat(r), r.uniform(0, 6.28), shed, r.uniform(1.0, 1.7)))
        ring = mats.glow("call", "ffd45a", .9); self.rings = []
        for i in range(3):
            m = mats.glow(f"call{i}", "ffd45a", .9)
            pts = [(0, math.cos(k / 64 * 6.2832), math.sin(k / 64 * 6.2832)) for k in range(65)]
            o = vessel.curve(f"ring{i}", 65, .03, m); vessel.set_curve(o, pts); self.rings.append((o, m))

    def home(self, slot, sq, tight):
        """slot = (sâu vào lòng mạch, cung ngang, dọc) quanh tâm chỗ hở; tight: cả cục co ~37%."""
        d, a, b = slot; k = 1 - .37 * tight
        z = b * k; rad = vessel.radius(z, sq) + .1 + d * k
        th = vessel.GAP_TH + a * k / vessel.R0
        return Vector((rad * math.cos(th), rad * math.sin(th), z))

    def obstacles(self):
        return [(o.location.copy(), .34 * o["w"]) for o, *_ in self.p if not o.hide_render]

    def apply(self, s):
        t, sq, tight, loose = s["t"], s["squeeze"], s["tight"], s["loose"]
        beat = math.sin(t * 7.6) ** 3
        for o, slot, at, q, ph, shed, speed_ in self.p:
            u = (t - (at - speed_)) / speed_
            o.hide_render = u <= 0
            if u <= 0: continue
            home = self.home(slot, sq, tight)
            if u < 1:  # bơi từ phía thượng nguồn (dưới) tới
                e = ss(u); start = home + Vector((-.35 - .2 * math.sin(ph), math.sin(ph) * .7, -7.5 - math.cos(ph)))
                p = start.lerp(home, e)
            else:
                p = home + Vector((math.sin(t * 13 + ph), math.cos(t * 11 + ph), math.sin(t * 9 + ph * 2))) * .045 * loose
                p += Vector((-.06, 0, .09)) * beat * loose * (.5 - slot[0])
                if shed and s["shed"] > 0 and t < tl.THREADS + .2:
                    age = s["shed"] - (ph % 2.2)
                    if age > 0: p += Vector((-.95 * age - .3, -.6 * age, .55 * age + .3 * age * age))
            o.location = p
            gone = shed and t < tl.THREADS + .2 and s["shed"] - (ph % 2.2) > 0
            k = max(0.0, 1 - (s["shed"] - (ph % 2.2)) / 3.6) if shed and s["shed"] - (ph % 2.2) > 0 else 1.0
            if shed and t >= tl.THREADS + .2: k = 1.0; o.location = home
            o.scale = (k * (1 - .14 * tight),) * 3; o.hide_render = k <= .02
            o["w"] = ramp(u, 0.0, .6) * k  # bán kính chiếm chỗ tăng / giảm dần để hồng cầu không giật
            spike = ramp(t, at - .25, at + .45)
            o.data.shape_keys.key_blocks["spike"].value = spike
            spin(o, Vector((0, 0, 1)), (1 - ramp(t, at - speed_, at)) * 4 + ph * .1, q)
        knob(self.mat, "gain", .95 - .13 * ramp(t, tl.THREADS - .3, tl.THREADS + .7))  # tối bớt để thấy sợi
        age, amp = s["call"]
        c = self.home((-.6, 0, 0), sq, 0)
        for i, (o, m) in enumerate(self.rings):
            u = age * .85 - i * .33
            o.hide_render = amp < .02 or u <= 0
            if o.hide_render: continue
            u %= 1.0
            o.location = c + Vector((-.3, -.8, 0)); k = .5 + u * 4.6; o.scale = (k, k, k)
            o.rotation_euler = (0, 0, math.radians(68))
            knob(m, "gain", 1.1 * amp * (1 - u) ** 1.5)
