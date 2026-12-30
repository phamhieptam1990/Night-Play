"""Kết xuất: Blender --background --factory-startup --disable-autoexec --python render.py -- <cảnh> <fps> <tỉ lệ %> <ra> [giây...]
Bỏ qua khung đã có. Không đưa giây = dựng mọi khung của cảnh."""
import bpy, sys, os, time
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import paths, timeline

def setup(scale, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"; sc.eevee.taa_render_samples = samples
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920; sc.render.resolution_percentage = scale
    sc.view_settings.view_transform = "Standard"; sc.render.dither_intensity = 1.0
    sc.render.image_settings.compression = 40; sc.render.use_persistent_data = True
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)

def build(clip):
    if clip == "cell": from cell import Cell; return Cell()
    if clip == "twins": from crowd import Twins; return Twins()
    if clip == "tall": from tall import Tall; return Tall()
    if clip == "dna": from dna import DNA; return DNA()
    from fold import Fold; return Fold()

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    clip, fps, scale, out = a[0], float(a[1]), int(a[2]), a[3]
    os.makedirs(out, exist_ok=True)
    want = [int(round(float(x) * fps)) for x in a[4:]] or timeline.frames(clip, fps)
    todo = [i for i in want if not os.path.exists(os.path.join(out, f"{i:05d}.png"))]
    if not todo: return
    setup(scale, 16 if scale < 100 else 24)
    scene = build(clip); t0 = time.time()
    for n, i in enumerate(todo):
        scene.apply(i / fps)
        tmp = os.path.join(out, f"part-{i:05d}.png")
        bpy.context.scene.render.filepath = tmp
        bpy.ops.render.render(write_still=True)
        os.replace(tmp, os.path.join(out, f"{i:05d}.png"))
        if n % 40 == 0: print(f"TIME {clip} {i}: {(time.time() - t0) / (n + 1):.2f}s/khung", flush=True)
    print(f"TIME {clip} xong {len(todo)} khung, {(time.time() - t0) / len(todo):.2f}s/khung", flush=True)

if __name__ == "__main__": main()
