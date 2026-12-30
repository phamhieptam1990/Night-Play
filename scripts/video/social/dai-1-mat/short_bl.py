"""Khung 3D dọc 1080x1920 cho short: mắt cận (eye) và đĩa thị (disc). Blender -b --python short_bl.py -- [số khung thử]"""
import bpy, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True
import paths, scenes, render, humans, short_plan
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.join(paths.WORK, "short")

def shoot(name, n, upd, only):
    out = os.path.join(ROOT, name); os.makedirs(out, exist_ok=True); pts = []
    for j in range(n):
        p = upd(j / 30, n / 30); bpy.context.view_layer.update(); sc = bpy.context.scene
        q = {k: world_to_camera_view(sc, sc.camera, Vector(v)) for k, v in p.items()}
        pts.append({k: [round(v.x * 1080), round((1 - v.y) * 1920)] for k, v in q.items()})
        f = f"{out}/{j:05d}.png"
        if (only is None or j in only) and not os.path.exists(f):
            render.shoot(f"{out}/tmp.png"); os.replace(f"{out}/tmp.png", f)
    json.dump(pts, open(f"{out}/pts.json", "w"))
    print("SHORT", name, n, flush=True)

def main():
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    parts = short_plan.build()[2]
    count = lambda k: int(round(parts[k][1] * 30)) - int(round(parts[k][0] * 30))
    n = count("eye"); only = {0, n // 2, n - 1} if a else None
    render.setup(1080, 1920, 32)
    base = scenes.SCENES["a"][0]()
    C = Vector((humans.anatomy.EYE_X, -.0995, humans.anatomy.EYE_Z))

    def eye(t, dur):
        base(0.0, 11.3)
        k = scenes.smooth(t / dur) * .6 + .4 * t / dur
        scenes.aim(C + Vector((0, -.116 + .014 * k, .0)), C + Vector((0, -.01, 0)), 90)
        return {}
    shoot("eye", n, eye, only)
    n = count("disc"); only = {0, n // 2, n - 1} if a else None
    render.setup(1080, 1920, 32)
    inner = scenes.SCENES["c2"][0]()

    def disc(t, dur):
        p = inner(t, dur)
        cam = bpy.context.scene.camera; cam.data.lens *= .72           # khung dọc hẹp: mở rộng góc nhìn
        return {"disc_c": p["disc_c"]}
    shoot("disc", n, disc, only)

if __name__ == "__main__": main()
