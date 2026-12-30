"""Khung tĩnh 3D 1920x1080. Blender -b --python render.py -- <id...>  -> still/<id>.png + <id>.json (mốc nhãn, giây/khung)"""
import bpy, sys, os, time, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import paths
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import scenes

def setup(w, h, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = samples
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform = "Standard"; sc.render.dither_intensity = 1.0
    sc.render.image_settings.compression = 30
    wd = bpy.data.worlds.new("w"); sc.world = wd; wd.use_nodes = True
    wd.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)

def project(p):
    """Điểm 3D -> toạ độ trên khung 1920x1080 (không phụ thuộc cỡ kết xuất)."""
    sc = bpy.context.scene; bpy.context.view_layer.update()
    out = {}
    for k, v in p.items():
        q = world_to_camera_view(sc, sc.camera, Vector(v))
        out[k] = [round(q.x * paths.W), round((1 - q.y) * paths.H)]
    return out

def shoot(path):
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)

def main():
    for name in sys.argv[sys.argv.index("--") + 1:]:
        setup(paths.W, paths.H, 32)
        build, at, dur = scenes.SCENES[name]
        upd = build(); pts = project(upd(at, dur))
        t = time.time(); shoot(os.path.join(paths.STILL, name + ".png")); t = time.time() - t
        json.dump({"pts": pts, "sec": round(t, 2)}, open(os.path.join(paths.STILL, name + ".json"), "w"))
        print(f"TIME {name} {t:.2f}s", flush=True)

if __name__ == "__main__": main()
