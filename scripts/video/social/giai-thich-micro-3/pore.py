"""Cảnh nang lông nửa bổ: lớp tế bào lót lòng nang, mô đệm nhiều lớp, mặt da phía trên, hai ngón tay."""
import paths, bpy, math, random
from mathutils import Vector, Matrix
import common, shaders, shape, finger, skin, contents
from shape import ss, gauss
from timeline import PORE

DOME = [None]

def blob(name, sx, sy, sz, mat, power=2.8, sub=3):
    """Tế bào bo mềm (siêu ellipsoid), hơi méo."""
    me = common.ico(name, sub, 1.0, mat, .07, 1.3)
    for v in me.vertices:
        d = v.co.normalized(); k = (abs(d.x) ** power + abs(d.y) ** power + abs(d.z) ** power) ** (-1 / power)
        r = v.co.length * k
        v.co = (d.x * r * sx, d.y * r * sy, d.z * r * sz)
    return me

def top_z(x, y, bump, sq):
    return shape.lift(x, y, bump, sq)

def clear(p, ring, mid, floor, deep):
    """Đẩy tế bào mô ra khỏi lòng túi đang phình xuống."""
    if deep <= 0 or p.z > -1.2: return p
    w = ss(deep * 2)
    for (a, m), (b, n) in zip(zip(ring, mid), zip(ring[1:], mid[1:])):
        if a[2] >= p.z >= b[2]:
            k = (a[2] - p.z) / max(1e-6, a[2] - b[2]); off = m[0] + (n[0] - m[0]) * k
            need = abs(a[0] + (b[0] - a[0]) * k - off) + .46
            dx, dy = p.x - off, p.y; rho = math.hypot(dx, dy)
            if rho < need:
                f = 1 + (need / max(.12, rho) - 1) * w
                return Vector((off + dx * f, dy * f, p.z))
            return p
    if p.z < floor and math.hypot(p.x - mid[-1][0], p.y) < .6 and p.z > floor - .42:
        return Vector((p.x, p.y, p.z + (floor - .42 - p.z) * w))
    return p

class Membrane:
    """Màng liền bọc nửa sau túi: giãn theo đáy, không bao giờ hở."""
    def __init__(self, rows=40, cols=36):
        self.rows, self.cols = rows, cols
        faces = [(i * (cols + 1) + k, (i + 1) * (cols + 1) + k, (i + 1) * (cols + 1) + k + 1, i * (cols + 1) + k + 1)
                 for i in range(rows) for k in range(cols)]
        me = bpy.data.meshes.new("memb"); me.from_pydata([(0, 0, 0)] * ((rows + 1) * (cols + 1)), [], faces)
        for f in me.polygons: f.use_smooth = True
        mat = shaders.cell("membm", "142a60", "2c5898", "8cc8ff", .5); mat.use_backface_culling = False
        me.materials.append(mat)
        self.o = bpy.data.objects.new("memb", me); bpy.context.scene.collection.objects.link(self.o); self.o.location.x = PORE

    def set(self, sq, deep, angry, bump):
        co = []
        for i in range(self.rows + 1):
            r, z = shape.at(.07 + .93 * i / self.rows)
            for k in range(self.cols + 1):
                th = -.08 * math.pi + math.pi * 1.16 * k / self.cols; q = r + .10
                x, y, zz = shape.warp(math.cos(th) * q, math.sin(th) * q, z - .06 * ss((i / self.rows - .7) / .3), sq, deep)
                if z > -.5: zz += shape.lift(x, y, bump, sq) * ss((z + .5) / .4)
                co += [x, y, zz]
        self.o.data.vertices.foreach_set("co", co); self.o.data.update()
        self.o.color = (angry * .6, .95, 1.0, 1)

class Pore:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        rng = random.Random(11)
        lining = shaders.cell("lining", "1a3c74", "3a7cb8", "a8e8ff", .62)
        basal = shaders.cell("basal", "0f2050", "28488c", "7ab4f0", .5)
        derm = shaders.cell("derm", "0b163c", "1c3064", "5478c0", .5, "7a3060", "e07068")
        epi = shaders.cell("epi", "1c2c66", "46609e", "a8d0ff", .66)
        nuc = common.lit("nucp", "0c1648", "243878", "5070b0", "90a8e0", 1.0, .5)
        nme = common.ico("nucm", 2, 1.0, nuc)
        self.wall, self.tissue, self.top = [], [], []
        # lớp lót và lớp đáy bám theo đường sinh
        for layer, (mat, off, size, thick) in enumerate(((lining, .065, .19, .072), (basal, .22, .23, .085))):
            meshes = [blob(f"w{layer}{k}", size * .53 * rng.uniform(.9, 1.08), size * .53, thick, mat) for k in range(5)]
            rows = int(shape.LENGTH / (size * .98))
            for i in range(rows):
                u = (i + .55 + (.25 if layer else 0)) / rows
                r, z = shape.at(u); ra, za = shape.at(u - .02); rb, zb = shape.at(u + .02)
                dr, dz = rb - ra, zb - za; L = math.hypot(dr, dz) or 1
                nr, nz = -dz / L, dr / L                      # pháp tuyến hướng ra mô
                R, Z = r + nr * off, z + nz * off
                if Z > -.12: continue
                span = math.pi * 1.16
                n = max(2, int(R * span / (size * .96)))
                for k in range(n):
                    th = -.08 * math.pi + span * (k + .5 + .25 * (i % 2)) / n
                    o = common.inst(f"wall{layer}_{i}_{k}", meshes[(i + k) % 5])
                    normal = Vector((math.cos(th) * nr, math.sin(th) * nr, nz))
                    tan = Vector((-math.sin(th), math.cos(th), 0))
                    o.rotation_mode = "QUATERNION"
                    o.rotation_quaternion = Matrix((tan, normal.cross(tan), normal)).transposed().to_quaternion()
                    base = Vector((math.cos(th) * R, math.sin(th) * R, Z))
                    c = None
                    if not layer and (i + k) % 2 == 0: c = common.inst(f"walln{i}_{k}", nme, scale=.033)
                    self.wall.append((o, c, base, u, rng.uniform(0, 6.3), layer))
        # mô đệm: nhiều lớp theo chiều sâu, tế bào so le to nhỏ
        meshes = [blob(f"d{k}", rng.uniform(.19, .27), rng.uniform(.17, .22), rng.uniform(.11, .17), derm, 2.6) for k in range(7)]
        for li, (yl, step) in enumerate(((.02, .34), (.55, .40), (1.15, .46), (1.85, .55))):
            row, z = 0, -.50
            while z > -5.6:
                x = -3.0 + (row % 2) * step * .55
                while x < 3.0:
                    px, pz = x + rng.uniform(-.07, .07), z + rng.uniform(-.07, .07); py = yl + rng.uniform(-.09, .12)
                    x += step * 1.08
                    if pz > -2.4 and math.hypot(px, py) < shape.radius(pz) + .52: continue
                    if pz <= -2.0 and math.hypot(px, py, (pz + 1.75) * 1.0) < .98: continue
                    o = common.inst(f"tis{li}_{row}_{len(self.tissue)}", meshes[rng.randrange(7)], (PORE + px, py, pz))
                    o.rotation_euler = (rng.uniform(-.2, .2), rng.uniform(-.35, .35), rng.uniform(-.4, .4))
                    o.scale = (rng.uniform(.88, 1.1),) * 3
                    c = None
                    if li < 2 and rng.random() < .45: c = common.inst(f"tisn{len(self.tissue)}", nme, scale=.04)
                    self.tissue.append((o, c, Vector((px, py, pz)), 1.0 - .13 * li - .28 * ss((-pz - 1.8) / 2.2)))
                z -= step * .66; row += 1
        # biểu bì: ba lớp tế bào dẹt, uốn theo nốt phồng
        flat = [blob(f"e{k}", rng.uniform(.14, .18), .15, rng.uniform(.052, .066), epi, 2.6, 3) for k in range(5)]
        for j, depth in enumerate((.09, .21, .34)):
            for yl in (.03, .36, .72, 1.15):
                x = -3.0 + ((j + int(yl * 3)) % 2) * .15
                while x < 3.0:
                    px, py = x + rng.uniform(-.02, .02), yl + rng.uniform(-.04, .05); x += .305
                    if math.hypot(px, py) < shape.radius(-depth) + .17: continue
                    o = common.inst(f"epi{len(self.top)}", flat[rng.randrange(5)])
                    self.top.append((o, px, py, depth + rng.uniform(-.012, .012), 1.0 - .1 * j))
        self.membrane = Membrane()
        self.sheet = skin.Sheet("pore", PORE, half=True, hole=.40, extent=(-4, 4, 0, 6))
        self.fingers = finger.pair("poreF")
        self.contents = contents.Contents()
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t, sq, deep, bump = s["t"], s["sq_in"], s["deep"], s["pore_bump"]
        angry = s["angry"]
        self.membrane.set(sq, deep, angry, bump)
        for o, c, b, u, ph, layer in self.wall:
            x, y, z = shape.warp(b.x, b.y, b.z, sq, deep)
            r0, z0 = shape.at(u - .03); r1, z1 = shape.at(u + .03)
            along = math.dist(shape.warp(r0, 0, z0, sq, deep), shape.warp(r1, 0, z1, sq, deep)) / math.dist((r0, 0, z0), (r1, 0, z1))
            around = math.hypot(x - .16 * deep * ss((-1.2 - b.z) / .85), y) / max(.05, math.hypot(b.x, b.y))
            o.scale = (max(1.0, around) * 1.08, max(1.0, along) * 1.10, 1)     # giãn theo thành: không hở
            if b.z > -.5: z += shape.lift(x, y, bump, sq) * ss((b.z + .5) / .4)
            beat = .008 * math.sin(t * 2.4 + ph)
            p = Vector((PORE + x, y, z + beat)); o.location = p
            red = angry * (.5 + .5 * gauss((b.z + 1.55) / .75)) * (1.0 if layer == 0 else .75)
            o.color = (red, 1.0 + .1 * s["come"] * 0, 1.0, 1)
            if c:
                n = o.rotation_quaternion @ Vector((0, 0, 1))
                c.location = p + n * .015
        ring = [shape.warp(r, 0, z, sq, deep) for r, z in (shape.at(i / 40) for i in range(41))]
        mid = [shape.warp(0, 0, z, sq, deep) for _, z in (shape.at(i / 40) for i in range(41))]
        floor = ring[-1][2]
        for o, c, b, bright in self.tissue:
            d = math.hypot(b.x * .9, b.y, b.z + 1.75)
            push = gauss((d - 1.0) / .45)
            k = 1 + (.20 * deep * push + .10 * angry * push) / max(.5, d)
            p = Vector((b.x * k + .1 * deep * push, b.y, (b.z + 1.75) * k - 1.75 - .26 * deep * push * ss((-b.z - 1.2) / .8)))
            p = clear(p, ring, mid, floor, deep)
            x = shape.pinch(p.x, p.y, sq * ss((p.z + 1.4) / 1.0))
            o.location = (PORE + x, p.y, p.z)
            if c: c.location = (PORE + x, p.y - .02, p.z)
            o.color = (angry * gauss((d - .9) / .65), bright, 1.0, 1)
        for o, px, py, depth, bright in self.top:
            x = shape.pinch(px, py, sq)
            z = shape.lift(px, py, bump, sq) - depth - .06 * sq * gauss((abs(px) - .72) / .25) * gauss(py / .5)
            o.location = (PORE + x, py, z)
            e = .04
            sx = (shape.lift(px + e, py, bump, sq) - shape.lift(px - e, py, bump, sq)) / (2 * e)
            o.rotation_euler = (0, -math.atan(sx), 0)
            o.color = (angry * gauss(math.hypot(px, py) / .95) * .9, bright, 1.0, 1)
        self.sheet.set(bump, sq, .2 + .8 * angry, 0.0, .9)
        k = s["fingers"]
        finger.press(self.fingers, PORE, sq, 1 - k, z=.02 + .35 * bump, reach=.9)
        for f in self.fingers: f.o.hide_render = k < .02
        self.contents.set(s)
