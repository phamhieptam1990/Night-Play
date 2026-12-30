"""Núi Everest lúc bình minh, người thủy tinh khổng lồ cao ngang đỉnh, người bé xíu dưới chân, mây ngang hông.
Thân người: Blender Human Base Meshes (CC0)."""
import paths, bpy, bmesh, math, random
from mathutils import Vector, noise
import common, shaders, mats, geo
import timeline as tl
from shape import ss

def body(level):
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = min(level, m.total_levels)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); bpy.data.objects.remove(o)
    for p in me.polygons: p.use_smooth = True
    smooth_hips(me)
    return me

def smooth_hips(me):
    """Làm phẳng vùng hông: tượng kính trơn, không chi tiết nhạy cảm."""
    top = max(v.co.z for v in me.vertices)
    bm = bmesh.new(); bm.from_mesh(me)
    near = [v for v in bm.verts if .43 * top < v.co.z < .57 * top and abs(v.co.x) < .075 * top and v.co.y < .02]
    for _ in range(90): bmesh.ops.smooth_vert(bm, verts=near, factor=.6, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.to_mesh(me); bm.free()

def person(name, dark, mid, rim, sun, fade=None):
    g = mats.G(name); f = g.facing()
    lam = g.range(g.lambert((.70, -.55, .45)), 0.0, 1.0)
    col = g.mix(dark, mid, lam)
    col = shaders.add_col(g, col, sun, g.math("POWER", g.lambert((.95, .15, .25)), 2.0))
    col = shaders.add_col(g, col, rim, g.mul(g.math("POWER", f, 2.6), .9))
    col = shaders.add_col(g, col, "ffffff", shaders.spec(g, (.45, -.65, .6), 40, .5))
    al = g.range(g.position()["Z"], fade[0], fade[1]) if fade else None          # tan vào biển mây
    return shaders.finish(g, col, al)

def height(x, y):
    """Độ cao địa hình quanh gốc cảnh."""
    def peak(px, py, h, r):
        d = math.hypot(x - px, (y - py) * .8)
        a = math.atan2(y - py, x - px)
        r2 = r * (1 + .22 * math.sin(3 * a + 1.3) + .10 * math.sin(7 * a))
        return h * max(0.0, 1 - d / r2) ** 1.25
    z = max(peak(2.3, 1.5, 10.2, 7.2), peak(6.5, 6, 6.4, 6), peak(-9, 14, 6.0, 8), peak(11, 16, 7.2, 9), peak(-1, 24, 5.0, 9))
    ridge = 1 - abs(noise.noise(Vector((x * .55, y * .55, .3))))
    fine = 1 - abs(noise.noise(Vector((x * 1.7, y * 1.7, 2.1))))
    env = .25 + min(1.0, z / 3.5)
    tiny = 1 - abs(noise.noise(Vector((x * 4.3, y * 4.3, 5.0))))
    z += env * (1.10 * (ridge ** 2 - .55) + .42 * (fine ** 2 - .55) + .13 * (tiny ** 2 - .55))
    if y < 0: z *= max(.25, 1 + y / 9)
    return z - .15

def terrain(x0):
    nx, ny = 560, 480; xs, ys = (-22, 24), (-9, 34); verts, faces = [], []
    for j in range(ny):
        y = ys[0] + (ys[1] - ys[0]) * j / (ny - 1)
        for i in range(nx):
            x = xs[0] + (xs[1] - xs[0]) * i / (nx - 1)
            verts.append((x0 + x, y, height(x, y)))
    for j in range(ny - 1):
        for i in range(nx - 1):
            a = j * nx + i; faces.append((a, a + 1, a + nx + 1, a + nx))
    g = mats.G("rock"); p = g.position(); n = g.position(normal=True)
    geom = g.n("ShaderNodeNewGeometry")
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 7
    g.link(geom.outputs["Position"], nz.inputs["Vector"])
    snow = g.range(g.add(g.add(n["Z"], g.mul(p["Z"], .035)), g.mul(g.math("SUBTRACT", nz.outputs["Fac"], .5), 2.2)), .58, .74)
    lam = g.lambert((.88, -.30, .36))
    rock = g.mix("141236", "5a3a5c", g.range(lam, 0.0, .8))
    white = g.mix("4a5698", "ffd0b0", g.range(lam, .08, .75))
    white = g.mix(white, "fff4e6", g.range(lam, .72, 1.0))
    col = g.mix(rock, white, snow)
    col = g.mix(col, "b88aa8", g.range(p["Y"], 6.0, 34.0, 0.0, .85))          # sương xa
    mesh = geo.mesh_from("terrain", verts, faces, shaders.finish(g, col, cull=False))
    for f in mesh.data.polygons: f.use_smooth = True

def cloud_mat(name, seed, color, k, solid=0.0):
    g = mats.G(name); tc = g.n("ShaderNodeTexCoord"); xyz = g.n("ShaderNodeSeparateXYZ")
    g.link(tc.outputs["Object"], xyz.inputs[0])
    r = g.math("SQRT", g.add(g.math("POWER", xyz.outputs["X"], 2.0), g.math("POWER", xyz.outputs["Z"], 2.0)))
    mp = g.n("ShaderNodeMapping"); g.link(tc.outputs["Object"], mp.inputs["Vector"]); mp.inputs["Location"].default_value = (seed, 0, seed)
    mp.inputs["Scale"].default_value = (1.6, 1.6, 2.6)
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.4; nz.inputs["Detail"].default_value = 8
    nz.inputs["Roughness"].default_value = .68; g.link(mp.outputs[0], nz.inputs["Vector"])
    body = g.add(solid, g.mul(g.range(nz.outputs["Fac"], .38, .66), 1 - solid))
    al = g.mul(g.range(r, .15 + .35 * solid, 1.0, 1.0, 0.0), body, k)
    col = g.mix("9a8ac8", color, g.range(xyz.outputs["Z"], -.35, .35))
    return shaders.finish(g, col, al, cull=False)

class Everest:
    def __init__(self):
        x = tl.OFF["everest"]; before = set(bpy.context.scene.collection.objects); rng = random.Random(6)
        terrain(x)
        giant = common.inst("giant", body(3))
        top = max(v.co.z for v in giant.data.vertices); k = 10.6 / top
        bm = bmesh.new(); bm.from_mesh(giant.data)          # thân mọc lên từ biển mây: bỏ phần dưới hông
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .515 * top], context="VERTS")
        bm.to_mesh(giant.data); bm.free()
        giant.data.materials.clear(); giant.data.materials.append(person("giantm", "1a1c60", "5a78d8", "a8f4ff", "c8603a", (5.35, 6.7)))
        giant.location = (x - 2.0, .4, -.2); giant.scale = (k,) * 3; giant.rotation_euler = (0, 0, .35)
        px, py, lo = tl.PERSON; px += x
        small = common.inst("small", body(2)); small.data.materials.clear()
        small.data.materials.append(person("smallm", "8a3c10", "ffc46a", "fffbe0", "ffa050"))
        small.location = (px, py, lo); small.scale = (tl.PERSON_H / top,) * 3; small.rotation_euler = (0, 0, math.pi - .25)
        halo = cloud_mat("halo", 2.0, "ffe2a0", .75, 1.0)
        g = geo.mesh_from("halo", [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], halo)
        g.location = (px, py + .35, lo + .52 * tl.PERSON_H); g.scale = (.55, 1, .85)
        self.clouds = []
        specs = [(-4.5, -1.6, 4.3, 3.4, .95), (-1.6, -1.7, 4.9, 2.5, 1.0), (-2.0, -1.4, 4.95, 1.7, 1.2), (1.4, -2.0, 3.9, 3.2, .95), (4.8, -2.2, 4.6, 3.0, .9),
                 (-6.5, 1.5, 2.6, 4.2, .8), (.2, -1.5, 3.3, 2.6, .9), (7.5, 2.0, 2.8, 4.2, .85), (3.0, -3.5, 1.3, 3.4, .7),
                 (-4.0, -2.5, 1.2, 3.6, .7), (-10, 8, 5.0, 6, .8), (9, 9, 5.6, 6, .8), (0, 16, 6.6, 9, .7)]
        banks = [(-2.0, -1.15, 4.55, 3.3, 1.55), (-3.4, -1.3, 4.1, 2.8, 1.5), (-.6, -1.25, 4.2, 2.8, 1.5),
                 (-2.0, -1.5, 3.4, 4.0, 1.5), (-2.2, -.7, 5.05, 2.3, .75)]
        for i, (cx, cy, cz, r, hh) in enumerate(banks):
            mat = cloud_mat(f"bk{i}", 7.1 + i * 2.3, "ffe4dc", 1.0, .72 if i < 3 else .5)
            o = geo.mesh_from(f"bank{i}", [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], mat)
            o.location = (x + cx, cy, cz); o.scale = (r, 1, hh)
            self.clouds.append((o, x + cx, .05))
        for i, (cx, cy, cz, r, a) in enumerate(specs):
            mat = cloud_mat(f"cl{i}", i * 3.7, "ffe4dc", a * 1.35)
            o = geo.mesh_from(f"cloud{i}", [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], mat)
            o.location = (x + cx, cy, cz); o.scale = (r * 1.15, 1, r * .55)
            self.clouds.append((o, x + cx, rng.uniform(.10, .28)))
        self.objects = [o for o in bpy.context.scene.collection.objects if o not in before]

    def set(self, s):
        for o, cx, v in self.clouds: o.location.x = cx + v * (s["t"] - 13.0)
