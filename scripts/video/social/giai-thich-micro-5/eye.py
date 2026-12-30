"""Con mắt thủy tinh cận cảnh: nhãn cầu, mống mắt vân, mí trên/dưới, mi cong, lông mày; bên cạnh là sợi vi khuẩn."""
import paths, bpy, math, random
from mathutils import Vector
import common, shaders, mats, geo, iris, filament
from mats import knob
from shape import ss
import timeline as tl
from eyeshape import R, CY, zu, zl, ball, face_y, skin_y

IRIS = .43; IC = (.02, -.005)

def margin(u):
    """u 0..1 vòng quanh khe mắt: nửa đầu mí trên (trong -> ngoài), nửa sau mí dưới quay về."""
    if u < .5:
        x = -math.cos(u * 2 * math.pi); return x, zu(x)
    x = math.cos((u - .5) * 2 * math.pi); return x, zl(x)

def lid_point(x, z, edge=0.0): return Vector((x, skin_y(x, z, edge), z))

def grid(name, rows, mat, attrs, wrap=True):
    n, m = len(rows), len(rows[0]); verts = [tuple(p) for r in rows for p in r]; faces = []
    for i in range(n - 1):
        for k in range(m if wrap else m - 1):
            a, b = i * m + k, i * m + (k + 1) % m
            faces.append((a, b, b + m, a + m))
    o = geo.mesh_from(name, verts, faces, mat)
    for key, val in attrs.items():
        o.data.attributes.new(key, "FLOAT", "POINT").data.foreach_set("value", [v for r in val for v in r])
    return o

def skin_mat():
    g = mats.G("eyeskin"); f = g.facing()
    lam = g.lambert((-.50, -.62, .60)); wrap = g.range(lam, 0.0, 1.0)
    col = g.mix("0b1440", "4a6cbc", g.math("POWER", wrap, 1.35))
    col = g.mix(col, "9a6fc0", g.mul(g.attr("warm"), .50))
    col = g.mix(col, "070b26", g.mul(g.attr("shade"), .78))
    col = shaders.add_col(g, col, "5a3aa8", g.mul(g.math("POWER", g.lambert((.9, -.1, .2)), 2.0), .34))
    col = shaders.add_col(g, col, "8fe6ff", g.mul(g.math("POWER", f, 2.6), .55))
    col = shaders.add_col(g, col, "f4fbff", shaders.spec(g, (-.42, -.72, .55), 34, .26))
    col = shaders.add_col(g, col, "7fd8ff", shaders.spec(g, (.05, -.80, -.55), 14, .30))
    col = shaders.add_col(g, col, "c090ff", shaders.spec(g, (.55, -.70, -.20), 10, .20))
    tc = g.n("ShaderNodeTexCoord")
    vo = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); vo.inputs["Scale"].default_value = 11
    g.link(tc.outputs["Object"], vo.inputs["Vector"])
    col = shaders.add_col(g, col, "8ac8ff", g.mul(g.range(vo.outputs["Distance"], 0.0, .09, 1.0, 0.0), .030))
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 46
    g.link(tc.outputs["Object"], nz.inputs["Vector"])
    col = shaders.add_col(g, col, "cfe8ff", g.mul(g.range(nz.outputs["Fac"], .62, .76), lam, .07))
    col = shaders.add_col(g, col, "c8dcff", shaders.spec(g, (-.20, -.90, .10), 9, .17))
    col = g.mix("000000", col, g.attr("fade"))
    return shaders.finish(g, col, g.attr("fade"), cull=False)

def lids(mat):
    N, M = 240, 70; rows = []; warm, shade, fade = [], [], []
    for i in range(M):
        v = (i / (M - 1)) ** 1.9
        row, rw, rs, rf = [], [], [], []
        for k in range(N):
            u = k / N; x, z = margin(u)
            a = math.pi - u * 2 * math.pi          # góc đi vòng cùng chiều với bờ mi
            ox, oz = 3.7 * math.cos(a), 4.4 * math.sin(a) + .2
            px, pz = x + (ox - x) * v, z + (oz - z) * v
            edge = math.hypot(px - x, pz - z)
            row.append(lid_point(px, pz, edge))
            crease = zu(max(-1, min(1, px * .86))) + .27
            rw.append(math.exp(-(edge / .075) ** 2) * .9 + .25 * math.exp(-((pz - crease) / .2) ** 2))
            rs.append(.75 * math.exp(-((pz - crease - .005) / .045) ** 2) * math.exp(-((px - .08) / 1.0) ** 4)
                      + .35 * math.exp(-((pz - crease - .16) / .12) ** 2) * math.exp(-(px / 1.1) ** 4))
            rf.append(1 - ss((v - .62) / .36))
        rows.append(row); warm.append(rw); shade.append(rs); fade.append(rf)
    grid("lids", rows, mat, {"warm": warm, "shade": shade, "fade": fade})

def waterline():
    """Mép mi: dải ướt nối bờ da xuống mặt nhãn cầu, có vệt sáng."""
    g = mats.G("wet"); col = g.mix("3a2a6a", "c08ac8", g.lambert((-.3, -.5, .8)))
    col = shaders.add_col(g, col, "ffffff", shaders.spec(g, (-.35, -.8, .5), 30, .9))
    mat = shaders.finish(g, col, cull=False)
    N = 240; rows = []
    for i in range(6):
        v = i / 5; row = []
        for k in range(N):
            x, z = margin(k / N); p = lid_point(x, z)
            zz = z * (1 - .10 * v)
            q = Vector((x, ball(x, zz) - .006, zz))
            m = p.lerp(q, v); m.y -= .030 * math.sin(math.pi * v)
            row.append(m)
        rows.append(row)
    grid("waterline", rows, mat, {})
    car = common.lit("caruncle", "2a1648", "8a4a88", "d890c0", "ffd0f0", 1.0, .5)
    geo.sphere("caruncle", Vector((-.93, ball(-.93, -.03) - .02, -.055)), .075, car, 3, (1.2, .6, .85))

def eyeball():
    img = bpy.data.images.new("iris", 1024, 1024, alpha=True, float_buffer=False)
    img.pixels.foreach_set(iris.paint().ravel()); img.pack()
    g = mats.G("ball"); tc = g.n("ShaderNodeTexCoord"); xyz = g.n("ShaderNodeSeparateXYZ")
    g.link(tc.outputs["Object"], xyz.inputs[0])
    X, Z = xyz.outputs["X"], xyz.outputs["Z"]
    gx, gz = g.val("gx", IC[0]), g.val("gz", IC[1])
    du, dv = g.math("SUBTRACT", X, gx), g.math("SUBTRACT", Z, gz)
    uv = g.n("ShaderNodeCombineXYZ")
    g.link(g.add(g.mul(du, .5 / IRIS), .5), uv.inputs[0]); g.link(g.add(g.mul(dv, .5 / IRIS), .5), uv.inputs[1])
    tex = g.n("ShaderNodeTexImage"); tex.image = img; tex.extension = "CLIP"
    g.link(uv.outputs[0], tex.inputs["Vector"])
    lam = g.range(g.lambert((-.45, -.70, .55)), 0.0, 1.0)
    white = g.mix("34508c", "cfe0f6", g.math("POWER", lam, 1.3))
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.2; nz.inputs["Detail"].default_value = 9
    nz.inputs["Distortion"].default_value = 1.4; g.link(tc.outputs["Object"], nz.inputs["Vector"])
    vein = g.range(g.math("ABSOLUTE", g.math("SUBTRACT", nz.outputs["Fac"], .5)), 0.0, .012, 1.0, 0.0)
    far = g.range(g.math("ABSOLUTE", du), IRIS, .95)
    white = g.mix(white, "b06aa8", g.mul(vein, far, .38))
    # mống mắt sáng hơn ở phía đối diện nguồn sáng (ánh xuyên qua giác mạc)
    side = g.range(g.add(g.mul(du, .6), g.mul(dv, -.8)), -.30, .34, .72, 1.55)
    ic = g.n("ShaderNodeVectorMath", operation="SCALE"); g.link(tex.outputs["Color"], ic.inputs[0])
    g.link(side, ic.inputs["Scale"])
    col = g.mix(white, ic.outputs[0], tex.outputs["Alpha"])
    col = g.mix(col, "081030", g.mul(g.attr("shade"), .80))
    def catch(cx, cz, rx, rz, k, p=4.0):
        ex = g.math("POWER", g.math("ABSOLUTE", g.math("DIVIDE", g.math("SUBTRACT", du, cx), rx)), p)
        ez = g.math("POWER", g.math("ABSOLUTE", g.math("DIVIDE", g.math("SUBTRACT", dv, cz), rz)), p)
        return g.mul(g.range(g.add(ex, ez), .5, 1.3, 1.0, 0.0), k)
    col = shaders.add_col(g, col, "f6fcff", catch(-.15, .12, .056, .066, 1.0, 3.0))
    col = shaders.add_col(g, col, "dff2ff", catch(-.06, .15, .014, .026, .8, 2.0))
    col = shaders.add_col(g, col, "bfeaff", catch(.19, -.15, .038, .030, .55, 2.0))
    col = shaders.add_col(g, col, "9adcff", g.mul(g.math("POWER", g.facing(), 3.0), .35))
    mat = shaders.finish(g, col, cull=False)
    o = geo.sphere("ball", Vector((0, CY, 0)), R, mat, 6)
    me = o.data
    for v in me.vertices: v.co.y += CY
    o.location = (0, 0, 0)
    sh = []
    for v in me.vertices:
        x = max(-1.0, min(1.0, v.co.x)); z = v.co.z
        top = 1 - ss((zu(x) - z) / .24); low = .35 * (1 - ss((z - zl(x)) / .10))
        side = .65 * ss((abs(x) - .55) / .45)
        sh.append(min(1.0, top + low + side))
    me.attributes.new("shade", "FLOAT", "POINT").data.foreach_set("value", sh)
    return mat

def hair_curves(name, lines, radius, mat):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = radius; cu.bevel_resolution = 2
    cu.materials.append(mat)
    for pts, rad in lines:
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        sp.points.foreach_set("co", [c for p in pts for c in (p[0], p[1], p[2], 1.0)])
        sp.points.foreach_set("radius", rad)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); return o

def lash_mat(name, rim, k):
    g = mats.G(name); col = g.mix("01030e", "0a1238", g.lambert((-.5, -.6, .6)))
    col = shaders.add_col(g, col, rim, g.mul(g.math("POWER", g.facing(), 2.0), k))
    col = shaders.add_col(g, col, "d8ecff", shaders.spec(g, (-.5, -.5, .7), 18, .55))
    return shaders.finish(g, col, cull=False)

def lash(rng, x, upper, length, fan, lift):
    z = zu(x) if upper else zl(x); root = lid_point(x, z, 0.0); root.y -= .006
    up = 1 if upper else -1
    pts, rad = [], []
    n = 16; step = length / (n - 1); p = root.copy()
    for i in range(n):
        s = i / (n - 1)
        pts.append(p.copy()); rad.append(max(.04, (1 - s ** 1.6)))
        ang = -.62 + (1.75 + lift) * s ** .9                      # góc ngẩng: cúi nhẹ ở gốc, vểnh ở ngọn
        fwd = .62 - .58 * s
        p += Vector((math.sin(fan) * math.cos(ang) * (.45 + .55 * s), -fwd * math.cos(ang),
                     up * (math.sin(ang) * .95))).normalized() * step
    return pts, rad

def lashes():
    rng = random.Random(12); up, low = [], []
    clump = [rng.uniform(-.14, .14) for _ in range(24)]
    for i in range(260):
        x = -.90 + 1.88 * (i + rng.random()) / 260
        t = (x + .9) / 1.88
        L = (.38 + .34 * math.sin(math.pi * min(1, t * .80 + .10)) ** 1.4) * rng.uniform(.72, 1.08)
        fan = x * .80 + .16 + clump[int(t * 23.9)] * 1.3 + rng.uniform(-.06, .06)
        up.append(lash(rng, x, True, L, fan, rng.uniform(-.15, .25)))
    for i in range(80):
        x = -.72 + 1.66 * (i + rng.random()) / 80
        L = (.16 + .18 * ss((x + .7) / 1.3)) * rng.uniform(.7, 1.15)
        low.append(lash(rng, x, False, L, x * .9 + rng.uniform(-.15, .15), rng.uniform(-.6, -.2)))
    hair_curves("lashU", up, .0122, lash_mat("lashm", "5a90f0", .50))
    hair_curves("lashL", low, .0078, lash_mat("lashm2", "6a90e0", .5))
    brow = []
    for i in range(520):
        t = rng.random(); x = -1.35 + 2.85 * t
        z = .98 + .26 * math.sin(math.pi * min(1, t * .78)) - .16 * max(0, t - .7) + rng.gauss(0, .055) * (1.1 - t * .5)
        ang = 1.15 - 1.25 * min(1, t * 1.5) + rng.uniform(-.18, .18)
        L = rng.uniform(.13, .24); pts, rad = [], []
        for k in range(7):
            s = k / 6
            px = x + math.cos(ang) * L * s; pz = z + math.sin(ang) * L * s - .03 * s * s
            pts.append(Vector((px, skin_y(px, pz, 1.0) - .012 - .035 * s, pz))); rad.append(1 - .9 * s)
        brow.append((pts, rad))
    hair_curves("brow", brow, .0052, lash_mat("browm", "5a86e0", .8))

class Eye:
    def __init__(self):
        before = set(bpy.context.scene.collection.objects)
        lids(skin_mat()); waterline(); self.ball = eyeball(); lashes()
        self.fil = filament.Filament("eyefil", [Vector(p) for p in tl.EYE_FIL], .025, seed=3, grains=300, alpha=.80, grain=1.3)
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        t = s["t"]
        look = tl.ramp(t, tl.C[2], tl.C[3] + .3) if s["shot"] != "back" else 1 - tl.ramp(t, tl.C[26], tl.DUR - .2)
        knob(self.ball, "gx", IC[0] + .085 * look); knob(self.ball, "gz", IC[1] + .025 * look)
        if s["shot"] == "back":
            glow = .88 + .37 * tl.ramp(t, tl.C[25], tl.C[27])
        else:
            glow = 1.25 + .15 * tl.ramp(t, tl.C[3] - .2, tl.C[4] + .2) * (1 - tl.ramp(t, tl.C[5] - .6, tl.C[5]))
        self.fil.set(t, glow, sway=.004)
