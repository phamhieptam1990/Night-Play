"""Người thủy tinh (Blender Human Base Meshes, CC0): da kính và thân người."""
import paths, bpy
import mats, anatomy

def skin(name, k=1.0):
    return mats.glass(name, "35e6d0", power=2.45, k=.50 * k, fill=.007 * k, dense=.93, rim2="4aa8ff", spec=.10 * k)

def body_mesh(eyes_open=False):
    with bpy.data.libraries.load(anatomy.BODY, link=False) as (src, dst): dst.objects = ["GEO-body_male_realistic"]
    o = dst.objects[0]; bpy.context.scene.collection.objects.link(o); o.location = (0, 0, 0)
    for m in o.modifiers:
        if m.type == "MULTIRES": m.levels = m.render_levels = 2
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    anatomy.hollow(me)
    if not eyes_open: anatomy.close_eyes(me)
    for p in me.polygons: p.use_smooth = True; p.material_index = 0
    return me
