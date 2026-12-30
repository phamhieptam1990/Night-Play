"""Dựng lớp diễn viên trong Blender: Blender -b --python actor.py -- <frames.json> <tỉ lệ %> <ra> <env.png> [chỉ số...]
Mỗi khung ra một PNG rộng gấp đôi: trái = màu nhân sẵn alpha (rgb/2, gamma 2.2), phải = alpha. Bỏ qua khung đã có."""
import bpy, json, math, os, struct, sys, time, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths
import numpy as np
from mathutils import Euler, Matrix, Vector
import actor_mats as am, actor_model as md, actor_rig as rig, wing, frost

DIST, VFOV = 10.0, 30.0
FRAME_H = 2 * DIST * math.tan(math.radians(VFOV / 2))

def setup(scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = 8 if scale < 80 else 16
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = scale
    sc.view_settings.view_transform = "Standard"; sc.render.film_transparent = True; sc.render.use_persistent_data = True
    s = sc.render.image_settings; s.file_format = "OPEN_EXR"; s.color_mode = "RGBA"; s.color_depth = "16"; s.exr_codec = "ZIPS"
    cam = bpy.data.cameras.new("c"); cam.sensor_fit = "VERTICAL"; cam.angle_y = math.radians(VFOV)
    o = bpy.data.objects.new("c", cam); sc.collection.objects.link(o)
    o.location = (0, -DIST, 0); o.rotation_euler = (math.pi / 2, 0, 0); sc.camera = o

def png(path, rgb):
    h, w, _ = rgb.shape
    raw = np.zeros((h, w * 3 + 1), np.uint8); raw[:, 1:] = rgb.reshape(h, -1)
    ch = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + ch(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                + ch(b"IDAT", zlib.compress(raw.tobytes(), 2)) + ch(b"IEND", b""))

def pack(exr, dst):
    img = bpy.data.images.load(exr)
    w, h = img.size; px = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(px)
    bpy.data.images.remove(img); os.remove(exr)
    px = px.reshape(h, w, 4)[::-1]
    col = (np.clip(px[..., :3] / 2, 0, 1) ** (1 / 2.2) * 255 + .5).astype(np.uint8)
    a = (np.clip(px[..., 3:], 0, 1) * 255 + .5).astype(np.uint8)
    png(dst + ".part", np.concatenate([col, np.repeat(a, 3, 2)], 1)); os.replace(dst + ".part", dst)

class Actor:
    def __init__(self, env):
        self.parts = md.build(env)
        self.wings, self.air, self.frost = wing.Wings(), wing.Air(), frost.Frost()

    def apply(self, F):
        a, t = F["actor"], F["t"]
        world = lambda sx, sy: Vector(((sx - .5) * FRAME_H * 9 / 16, 0, (.5 - sy) * FRAME_H))
        scale = a["h"] * FRAME_H / 2.6
        pitch, roll, yaw = (math.radians(v) for v in a["rot"])
        R = (Matrix.Rotation(math.radians(a["tilt"]), 4, "X") @ Matrix.Rotation(yaw, 4, "Z")
             @ Matrix.Rotation(roll, 4, "Y") @ Matrix.Rotation(pitch, 4, "X"))
        M = Matrix.Translation(world(a["sx"], a["sy"])) @ R @ Matrix.Scale(scale, 4) @ Matrix.Translation(-md.PIVOT)
        m = np.array(M, np.float32)
        place = lambda co: (md.unit(co) @ m[:3, :3].T + m[:3, 3]).astype(np.float32)
        bones = wing.pose(a)
        for p in self.parts:
            p.o.data.vertices.foreach_set("co", place(p.relax(rig.skin(p.rest, p.W, bones))).ravel()); p.o.data.update()
        key = Vector((a["key"][0], .12, a["key"][1])).normalized()
        for n, v in zip(("kx", "ky", "kz"), key): am.knobs(n, v)
        for n, v in zip(("fx", "fy", "fz"), (-key.x, -.25, -key.z + .15)): am.knobs(n, v)
        for n, v in (dict(dense=.5, vis=1.0, env=1.3, facek=0.0, pk=1.0) | a["knobs"]).items(): am.knobs(n, v)
        am.knobs("vx", .05 * math.sin(t * .7) + key.x * .03); am.knobs("vz", .04 * math.cos(t * .9))
        for mt in am.ALL:
            if "gain" in mt.node_tree.nodes and mt.name in ("suit", "hard", "pack", "helm", "visor", "inner"):
                mt.node_tree.nodes["gain"].outputs[0].default_value = a["gain"]
        wings = a["wings"]
        for skin, tubes in self.wings.side.values():
            for o in [skin] + tubes: o.hide_render = not wings
        if wings: self.wings.update(bones, a, place)
        self.air.update(t, a, place)
        self.frost.update(bones, a, place)

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    J, scale, out, env = json.load(open(a[0])), int(a[1]), a[2], a[3]
    os.makedirs(out, exist_ok=True)
    want = [int(x) for x in a[4:]] or range(len(J["frames"]))
    todo = [i for i in want if J["frames"][i]["actor"]["show"] and (a[4:] or not os.path.exists(f"{out}/{i:05d}.png"))]
    if not todo: return
    setup(scale); actor = Actor(env); t0 = time.time()
    for n, i in enumerate(todo):
        actor.apply(J["frames"][i])
        exr = f"{out}/tmp-{i:05d}.exr"
        bpy.context.scene.render.filepath = exr
        bpy.ops.render.render(write_still=True)
        pack(exr, f"{out}/{i:05d}.png")
        if n % 40 == 0: print(f"TIME {i}: {(time.time() - t0) / (n + 1):.2f}s/khung", flush=True)
    print(f"TIME xong {len(todo)} khung, {(time.time() - t0) / len(todo):.2f}s/khung", flush=True)

if __name__ == "__main__": main()
