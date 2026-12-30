"""Kết xuất khung: Blender --background --factory-startup --disable-autoexec --python render.py -- <clip> <fps> <tỉ lệ %> <ra> <từ> <đến> [giây...]
Bỏ qua khung đã có (chạy lại được). Có danh sách giây thì chỉ dựng các mốc đó."""
import bpy, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import timeline

def setup(scale):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = 24 if scale < 100 else 32
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = scale
    sc.view_settings.view_transform = "Standard"; sc.render.dither_intensity = 1.0
    sc.render.image_settings.compression = 40; sc.render.use_persistent_data = True
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    clip, fps, scale, out, lo, hi = a[0], float(a[1]), int(a[2]), a[3], int(a[4]), int(a[5])
    os.makedirs(out, exist_ok=True)
    d = timeline.T[clip]["dur"]; hi = min(hi, int(round(d * fps)))
    frames = [int(round(float(x) * fps)) for x in a[6:]] or range(lo, hi)
    todo = [i for i in frames if not os.path.exists(os.path.join(out, f"{i:05d}.png"))]
    if not todo: return
    setup(scale)
    from scene import Scene
    scene = Scene(); t0 = time.time()
    for n, i in enumerate(todo):
        scene.apply(timeline.state(clip, i / fps))
        tmp = os.path.join(out, f"part-{i:05d}.png")
        bpy.context.scene.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, os.path.join(out, f"{i:05d}.png"))
        if n % 25 == 0: print(f"TIME {clip} {i}: {(time.time() - t0) / (n + 1):.2f}s/khung", flush=True)
    print(f"TIME {clip} xong {len(todo)} khung, {(time.time() - t0) / len(todo):.2f}s/khung", flush=True)

if __name__ == "__main__": main()
