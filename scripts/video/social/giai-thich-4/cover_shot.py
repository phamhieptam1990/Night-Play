"""Khung riêng cho ảnh bìa: hai thùy sắp khép quanh vi khuẩn.
Blender ... --python cover_shot.py -- <ra.png> [giây]"""
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
import paths, render

def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    render.setup(100, 48)
    from scene import Chase
    Chase().apply(float(a[1]) if len(a) > 1 else 11.9)
    bpy.context.scene.render.filepath = a[0]
    bpy.ops.render.render(write_still=True)

if __name__ == "__main__": main()
