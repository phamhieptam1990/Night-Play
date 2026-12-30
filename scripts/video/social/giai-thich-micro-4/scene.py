"""Ghép bốn cảnh trong một tệp Blender; mỗi khung chỉ hiện một cảnh."""
import paths, bpy
from mathutils import Vector
import timeline

def builders():
    from face import Face
    from baby import Mother
    from follicle import Follicle
    from night import Night
    return {"face": Face, "follicle": Follicle, "night": Night, "mother": Mother}

class Scene:
    def __init__(self, names=None):
        self.sets = {k: v() for k, v in builders().items() if not names or k in names}
        cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def apply(self, s):
        c = s["cam"]; t = Vector(c["target"]); pos = Vector(timeline.cam_pos(c))
        self.cam.location = pos; self.cam.rotation_quaternion = (t - pos).to_track_quat("-Z", "Y")
        self.cam.data.shift_y = -(0.5 - c["at"]); self.cam.data.lens = c["lens"]
        self.cam.data.clip_start = min(.02, c["h"] * .05); self.cam.data.clip_end = 100 if c["h"] > 1 else 10
        for name, st in self.sets.items():
            show = name == s["scene"]
            for o in st.objects: o.hide_render = not show
            if show: st.set(s)
