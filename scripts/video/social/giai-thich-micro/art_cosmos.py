"""Glass Cosmos: phi hành gia thủy tinh (dựng từ khối tròn, gộp voxel) và người thủy tinh trôi."""
import paths, bpy, math
from mathutils import Matrix, Vector
import geo, mats, matsm

def capsule(a, b, ra, rb, n=14):
    """Chuỗi cầu từ a tới b (bán kính đổi dần)."""
    a, b = Vector(a), Vector(b)
    return [geo.sphere("c", a.lerp(b, i / n), ra + (rb - ra) * i / n, None, 3) for i in range(n + 1)]

def merge(parts, mat, voxel=.022, smooth=6):
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    m = o.modifiers.new("r", "REMESH"); m.mode = "VOXEL"; m.voxel_size = voxel; m.use_smooth_shade = True
    s = o.modifiers.new("s", "SMOOTH"); s.iterations = smooth; s.factor = .6
    o.data.materials.clear(); o.data.materials.append(mat)
    return o

def ring(name, loc, radius, thick, mat, rot=(0, 0, 0)):
    pts = [(math.cos(k / 48 * 6.2832) * radius, math.sin(k / 48 * 6.2832) * radius, 0) for k in range(49)]
    o = geo.tube(name, pts, thick, mat, segs=14, n=96); o.location = loc; o.rotation_euler = rot
    return o

def astro(camera):
    suit = mats.glass("suit", "ffb04a", power=1.7, k=.72, fill=.028, dense=.62, rim2="6aa6ff", spec=.28, shade=.03)
    pack = mats.glass("pack", "6aa0ff", power=1.5, k=.55, fill=.05, dense=.6, spec=.2)
    trim = mats.glow("trim", "ffd089", 1.25)
    merge(capsule((0, 0, .55), (0, 0, 1.12), .30, .40) + capsule((0, 0, .5), (0, 0, .62), .34, .30), suit)
    for s in (1, -1):
        sh, el, hd = (s * .36, 0, 1.10), (s * .70, -.08, .84), (s * .86, -.30, 1.06 if s > 0 else .62)
        merge(capsule(sh, el, .175, .135) + capsule(el, hd, .135, .115)
              + capsule(hd, (hd[0] + s * .05, hd[1] - .05, hd[2] + (.14 if s > 0 else -.14)), .135, .10, 8), suit)
        d = Vector(hd) - Vector(el)
        ring("cuff", Vector(el).lerp(Vector(hd), .84), .128, .022, trim, d.to_track_quat("Z", "Y").to_euler())
        hip, kn, ft = (s * .17, 0, .48), (s * .30, -.10, .02), (s * .36, .06, -.42)
        merge(capsule(hip, kn, .205, .16) + capsule(kn, ft, .16, .135) + capsule(ft, (ft[0], -.14, -.48), .15, .13, 8), suit)
    merge(capsule((-.2, .34, .7), (-.2, .34, 1.28), .2, .2) + capsule((.2, .34, .7), (.2, .34, 1.28), .2, .2), pack, .025)
    head = (0, -.02, 1.66)
    geo.sphere("helmet", head, .43, mats.glass("helm", "ffd9a0", power=2.4, k=.95, fill=.015, dense=.85, spec=.55), 6)
    geo.sphere("visor", (0, -.13, 1.66), .33, matsm.membrane("visor", "ffb340", "8a2a08", k=1.25, fill=.20, dense=.35, mott=1.2),
               6, (1.02, .85, .86))
    ring("neck", (0, 0, 1.31), .27, .042, trim)
    for x, z, c in ((-.10, .98, "ffb648"), (0, .98, "7fd0ff"), (.10, .98, "ff7a4a")):
        geo.sphere("lamp", (x, -.40, z), .032, mats.glow("l" + c, c, 1.6), 2)
    geo.tube("hose", [(-.22, -.34, .86), (-.46, -.30, .9), (-.52, .1, 1.05), (-.3, .34, 1.1)], .026, trim)
    camera((0, 0, 1.22), 2.35, direction=(.22, -1, .06))
    return 1600, 1600

def body(camera):
    with bpy.data.libraries.load(paths.BLEND, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = 2
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear(); o.data = me
    import anatomy
    anatomy.hollow(me); anatomy.close_eyes(me)
    me.materials.clear()
    me.materials.append(mats.glass("float", "ffae45", power=2.2, k=.72, fill=.014, dense=.9, rim2="4a8cff", spec=.22))
    for p in me.polygons: p.use_smooth = True
    geo.sphere("heart", (-.02, -.03, 1.33), .045, mats.glow("h", "ffcf7a", 1.4, soft=1.4), 4)
    geo.sphere("hhalo", (-.02, -.03, 1.33), .14, mats.glow("hh", "ff9a30", .16, soft=2.6), 4)
    camera((0, 0, .93), 2.15, direction=(.45, -1, .1), roll=62)
    return 2000, 2000
