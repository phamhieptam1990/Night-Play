"""Đồ dùng Blender chung: máy quay, lưới, đường cong, mặt cầu cắt."""
import paths, bpy, bmesh, math, random
from mathutils import Vector
import mats, geo

def camera(pos, target, lens, roll=0.0):
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "HORIZONTAL"; cam.sensor_width = 36; cam.lens = lens
    cam.clip_start = .005
    o = bpy.data.objects.new("cam", cam); sc.collection.objects.link(o); sc.camera = o
    o.location = Vector(pos)
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = (Vector(target) - Vector(pos)).to_track_quat("-Z", "Y")
    bpy.context.view_layer.update()
    return o

def curve(pts, rad, mat, radii=None, closed=False, name="c"):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = rad; cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = closed
    sp.points.foreach_set("co", [c for p in pts for c in (p[0], p[1], p[2], 1.0)])
    if radii: sp.points.foreach_set("radius", radii)
    o = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat)
    return o

def shell(name, mat, r, keep, center=(0, 0, 0), scale=(1, 1, 1), sub=6):
    """Mặt cầu, chỉ giữ mặt có keep(tâm mặt thế giới) đúng."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    c = Vector(center)
    for v in bm.verts: v.co = Vector((v.co.x * scale[0], v.co.y * scale[1], v.co.z * scale[2])) + c
    bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f.calc_center_median())], context="FACES")
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    return geo.obj(name, me, mat)

def mesh(name, sub, r, mat, bump=0.0, freq=1.6):
    from mathutils import noise
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if bump:
        for v in bm.verts: v.co *= 1 + bump * noise.noise(v.co * freq / r)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

def inst(name, me, loc=(0, 0, 0), scale=(1, 1, 1), rot=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location = loc; o.scale = scale if hasattr(scale, "__len__") else (scale,) * 3
    if rot: o.rotation_mode = "QUATERNION"; o.rotation_quaternion = rot
    return o

def lathe(name, prof, mat, seg=24):
    """prof = [(bán kính, z)] -> mặt tròn xoay."""
    verts, faces = [], []
    for r, z in prof:
        for k in range(seg):
            a = k / seg * 6.2832
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(len(prof) - 1):
        for k in range(seg):
            a, b = i * seg + k, i * seg + (k + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    for f in me.polygons: f.use_smooth = True
    me.materials.append(mat); return me

def lit(name, dark, mid, light, rim, glow=1.0, rimk=.75):
    """Vật đặc phát sáng có khối (như Video 8)."""
    g = mats.G(name); lam = g.lambert((-.45, -.65, .6))
    col = g.mix(dark, mid, g.range(lam, 0.0, .7))
    col = g.mix(col, light, g.mul(g.math("POWER", lam, 8.0), .8))
    col = g.mix(col, rim, g.mul(g.math("POWER", g.facing(), 2.2), rimk))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"]); g.link(g.val("gain", glow), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    return g.m
