"""Kết xuất khung RGBA: Blender ... --python render.py -- <fps> <tỉ lệ %> <thư mục ra> [giây...]
Bỏ qua khung đã có (chạy lại được); không nêu giây thì dựng cả phim."""
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import paths, timeline

def setup(scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = 24 if scale < 100 else 28
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = scale
    sc.view_settings.view_transform = "Standard"; sc.render.dither_intensity = 1.0
    sc.render.film_transparent = True; sc.render.image_settings.color_mode = "RGBA"
    sc.render.image_settings.compression = 40; sc.render.use_persistent_data = True
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    fps, scale, out = float(a[0]), int(a[1]), a[2]
    os.makedirs(out, exist_ok=True)
    frames = [int(round(float(x) * fps)) for x in a[3:]] or range(int(round(timeline.DUR * fps)))
    todo = [i for i in frames if not os.path.exists(os.path.join(out, f"{i:05d}.png"))]
    if not todo: return
    setup(scale)
    from scene import Scene
    scene = Scene({timeline.state(i / fps)["scene"] for i in todo}); t0 = time.time()
    for n, i in enumerate(todo):
        scene.apply(timeline.state(i / fps))
        tmp = os.path.join(out, f"part-{i:05d}.png")
        bpy.context.scene.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, os.path.join(out, f"{i:05d}.png"))
        if n % 30 == 0: print(f"TIME {i}: {(time.time() - t0) / (n + 1):.2f}s/khung", flush=True)
    print(f"TIME xong {len(todo)} khung, {(time.time() - t0) / len(todo):.2f}s/khung", flush=True)

if __name__ == "__main__": main()
