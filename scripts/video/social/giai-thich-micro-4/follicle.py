"""Cảnh nang lông nửa bổ: lớp tế bào lót, mô đệm so le, mặt da, sợi lông, tuyến bã vàng, ba con ve đầu chúc xuống."""
import paths, bpy, math, random
from mathutils import Vector, Matrix
import common, shaders, shape, sheet_skin, mite
from mats import knob
from shape import ss, gauss
from timeline import FOL, C, fol_mite

def blob(name, sx, sy, sz, mat, power=2.8, sub=3):
    """Tế bào bo mềm (siêu ellipsoid), hơi méo."""
    me = common.ico(name, sub, 1.0, mat, .07, 1.3)
    for v in me.vertices:
        d = v.co.normalized(); k = (abs(d.x) ** power + abs(d.y) ** power + abs(d.z) ** power) ** (-1 / power)
        r = v.co.length * k
        v.co = (d.x * r * sx, d.y * r * sy, d.z * r * sz)
    return me

# tuyến bã: chùm túi ở bên phải, đổ vào lòng nang qua một ống ngắn
GLAND = ((1.00, .02, -.90, .20), (1.17, .12, -.70, .15), (1.22, .06, -1.06, .17), (1.02, .14, -1.18, .14),
         (.90, .10, -.70, .12), (1.30, .18, -.88, .14))
DUCT = (Vector((.94, -.08, -.92)), Vector((.68, -.10, -.82)), Vector((.46, -.14, -1.00)), Vector((.36, -.20, -1.30)))

def bez(p, u):
    a, b, c, d = p
    return a * (1 - u) ** 3 + b * 3 * u * (1 - u) ** 2 + c * 3 * u * u * (1 - u) + d * u ** 3

def in_gland(x, y, z, pad):
    if any(math.dist((x, y * .6, z), (gx, gy * .6, gz)) < r + pad for gx, gy, gz, r in GLAND): return True
    return any(math.hypot(x - q.x, z - q.z) < .16 + pad and y < .3 for q in (bez(DUCT, i / 12) for i in range(13)))

class Follicle:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        rng = random.Random(11)
        lining = shaders.cell("lining", "081434", "132a52", "46749c", .50)
        basal = shaders.cell("basal", "060d26", "0e1a40", "2e507c", .42)
        derm = shaders.cell("derm", "040916", "09122c", "1c2c54", .42)
        epi = shaders.cell("epi", "0c1434", "1a284e", "466890", .55)
        nuc = common.lit("nucp", "08102e", "142048", "28406c", "486090", 1.0, .5)
        nme = common.ico("nucm", 2, 1.0, nuc)
        self.cells = []
        for layer, (mat, off, size, thick) in enumerate(((lining, .065, .19, .072), (basal, .22, .23, .085))):
            meshes = [blob(f"w{layer}{k}", size * .53 * rng.uniform(.9, 1.08), size * .53, thick, mat) for k in range(5)]
            rows = int(shape.LENGTH / (size * .98))
            for i in range(rows):
                u = (i + .55 + (.25 if layer else 0)) / rows
                r, z = shape.at(u); ra, za = shape.at(u - .02); rb, zb = shape.at(u + .02)
                dr, dz = rb - ra, zb - za; L = math.hypot(dr, dz) or 1
                nr, nz = -dz / L, dr / L
                R, Z = r + nr * off, z + nz * off
                if Z > -.12: continue
                span = math.pi * 1.16
                n = max(2, int(R * span / (size * .96)))
                for k in range(n):
                    th = -.08 * math.pi + span * (k + .5 + .25 * (i % 2)) / n
                    base = Vector((math.cos(th) * R, math.sin(th) * R, Z))
                    if math.hypot(base.x - .55, base.z + 1.0) < .18 and base.y < .25: continue      # cửa ống tuyến bã
                    o = common.inst(f"wall{layer}_{i}_{k}", meshes[(i + k) % 5])
                    normal = Vector((math.cos(th) * nr, math.sin(th) * nr, nz))
                    tan = Vector((-math.sin(th), math.cos(th), 0))
                    o.rotation_mode = "QUATERNION"
                    o.rotation_quaternion = Matrix((tan, normal.cross(tan), normal)).transposed().to_quaternion()
                    o.location = base + Vector((FOL, 0, 0)); o.color = (0, 1, 1, 1)
                    if not layer and (i + k) % 2 == 0:
                        cn = common.inst(f"walln{i}_{k}", nme, scale=.033); cn.location = o.location + normal * .015
        meshes = [blob(f"d{k}", rng.uniform(.19, .27), rng.uniform(.17, .22), rng.uniform(.11, .17), derm, 2.6) for k in range(7)]
        n = 0
        for li, (yl, step) in enumerate(((.02, .34), (.55, .40), (1.15, .46), (1.85, .55))):
            row, z = 0, -.50
            while z > -4.8:
                x = -3.0 + (row % 2) * step * .55
                while x < 3.2:
                    px, pz = x + rng.uniform(-.07, .07), z + rng.uniform(-.07, .07); py = yl + rng.uniform(-.09, .12)
                    x += step * 1.08
                    if pz > -2.4 and math.hypot(px, py) < shape.radius(pz) + .52: continue
                    if pz <= -2.0 and math.hypot(px, py, (pz + 1.75) * 1.0) < .98: continue
                    if li < 2 and in_gland(px, py, pz, .17): continue
                    n += 1
                    o = common.inst(f"tis{n}", meshes[rng.randrange(7)], (FOL + px, py, pz))
                    o.rotation_euler = (rng.uniform(-.2, .2), rng.uniform(-.35, .35), rng.uniform(-.4, .4))
                    o.scale = (rng.uniform(.88, 1.1),) * 3
                    o.color = (0, 1.0 - .13 * li - .28 * ss((-pz - 1.8) / 2.2), 1, 1)
                    if li < 2 and rng.random() < .45:
                        cn = common.inst(f"tisn{n}", nme, scale=.04); cn.location = (FOL + px, py - .02, pz)
                z -= step * .66; row += 1
        flat = [blob(f"e{k}", rng.uniform(.14, .18), .15, rng.uniform(.052, .066), epi, 2.6, 3) for k in range(5)]
        for j, depth in enumerate((.09, .21, .34)):
            for yl in (.03, .36, .72, 1.15):
                x = -3.0 + ((j + int(yl * 3)) % 2) * .15
                while x < 3.2:
                    px, py = x + rng.uniform(-.02, .02), yl + rng.uniform(-.04, .05); x += .305
                    if math.hypot(px, py) < shape.radius(-depth) + .17: continue
                    n += 1
                    o = common.inst(f"epi{n}", flat[rng.randrange(5)], (FOL + px, py, -depth + rng.uniform(-.012, .012)))
                    o.color = (0, 1.0 - .1 * j, 1, 1)
        self.sheet = sheet_skin.Sheet("fol", FOL, half=True, hole=.40, extent=(-4, 4, 0, 6))
        self.hairm = common.lit("hair", "241e52", "5c5aa0", "c8c8ff", "e8f0ff", 1.0, .7)
        self.hair = common.curve("hair", 44, .052, self.hairm)
        self.oil()
        self.mites = [mite.Mite(f"fm{i}", (1.28, 1.34)[i]) for i in range(2)]
        for m in self.mites: m.root.rotation_mode = "QUATERNION"
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def oil(self):
        rng = random.Random(3)
        self.lobem = common.jelly("lobe", "7a3c02", "d89010", "ffe080", .40, .95, .18)
        self.oilm = common.jelly("oildrop", "b87408", "ffc430", "fff2b8", .70, 1.0, 0)
        for i, (x, y, z, r) in enumerate(GLAND):
            common.inst(f"gl{i}", common.ico(f"gl{i}", 4, r, self.lobem, .12, 2.0), (FOL + x, y, z))
        duct = common.curve("duct", 24, .085, self.lobem)
        common.set_curve(duct, [tuple(bez(DUCT, i / 23 * .8) + Vector((FOL, 0, 0))) for i in range(24)],
                         [1.15 - .45 * i / 23 for i in range(24)])
        ball = common.ico("drop", 3, 1.0, self.oilm, .05, 1.2)
        self.stream = [(common.inst(f"st{i}", ball), i / 22, rng.uniform(.022, .04), rng.uniform(0, 6.3)) for i in range(22)]
        self.pool = []
        for i in range(14):
            z = -1.95 + 1.15 * rng.random() ** 1.4; w = shape.radius(z) - .12
            a = rng.uniform(0, 6.283); q = max(0, w) * math.sqrt(rng.random())
            p = Vector((FOL + math.cos(a) * q, abs(math.sin(a)) * q * .7 - .06, z))
            self.pool.append((common.inst(f"pool{i}", ball), p, rng.uniform(.035, .085), rng.uniform(0, 6.3)))

    def set(self, s):
        t, hot = s["t"], s["oil_hot"]
        self.sheet.set(0.0, 0.0, 0.0, 0.0, .72)
        pts = []
        for i in range(44):
            u = i / 43; z = -2.08 + 4.0 * u
            pts.append((FOL + .03 - .09 * math.sin(u * 2.6) + .55 * ss((u - .55) / .45) ** 2, .04, z))
        common.set_curve(self.hair, pts, [1.2 - .9 * ss((i / 43 - .4) / .6) for i in range(44)])
        knob(self.hairm, "gain", .55 + .75 * s["hair_hot"])
        knob(self.lobem, "gain", .35 + .70 * hot); knob(self.oilm, "gain", .40 + .65 * hot)
        for o, ph, r, a in self.stream:
            u = (s["flow"] * .34 + ph) % 1.0
            o.hide_render = s["flow"] <= 0 or ph > s["flow"] * .7
            o.location = bez(DUCT, u) + Vector((FOL, -.085 - .02 * math.sin(a), .018 * math.sin(a * 3 + t * 2)))
            k = r * min(1.0, u * 6, (1 - u) * 5)
            o.scale = (k,) * 3
        for o, p, r, ph in self.pool:
            o.location = p + Vector((0, 0, .015 * math.sin(t * 1.5 + ph)))
            o.scale = (r * (.5 + .5 * hot),) * 3
        for i, m in enumerate(self.mites):
            p = Vector(fol_mite(i, t)); m.root.location = p
            roll = math.pi / 2 + (.30, -.28)[i] + .08 * math.sin(t * .7 + i)
            tilt = (-.09, .13)[i]
            q = (Matrix.Rotation(tilt, 3, "Y") @ Matrix.Rotation(math.pi / 2, 3, "Y") @ Matrix.Rotation(roll, 3, "X"))
            m.root.rotation_quaternion = q.to_quaternion()
            fed = s["fed"] if i == 1 else s["fed"] * .5
            m.set(t * 2.6 + i * 2, (.14, -.18)[i], 0.0, fed, s["mite_hot"],
                  s["oil_hot"] if t > C[8] else 0.0)
