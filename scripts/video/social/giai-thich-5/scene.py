"""Ghép ba cảnh trong một tệp Blender; mỗi khung chỉ hiện một cảnh."""
import paths, bpy
from mathutils import Vector
import timeline
from body import Body
from cave import Cave
from wall import Wall

class Scene:
    def __init__(self):
        self.sets = {"body": Body(), "cave": Cave(), "wall": Wall()}
        cam = bpy.data.cameras.new("cam"); cam.lens = 85; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .005
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def apply(self, s):
        c = s["cam"]; t = Vector(c["target"]); pos = Vector(timeline.cam_pos(c))
        self.cam.location = pos; self.cam.rotation_quaternion = (t - pos).to_track_quat("-Z", "Y")
        self.cam.data.shift_y = -(0.5 - c["at"]); self.cam.data.lens = c["lens"]
        for name, st in self.sets.items():
            if name == s["scene"]:
                for o in st.objects: o.hide_render = False
                st.set(s)
            else:
                for o in st.objects: o.hide_render = True
