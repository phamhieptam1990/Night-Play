"""Ghép các cảnh trong một tệp Blender; mỗi khung chỉ hiện một cảnh (cảnh nào cần mới dựng)."""
import importlib
import paths, bpy
from mathutils import Vector
import timeline

MODS = {"eye": ("eye", "Eye"), "glide": ("lineup", "Glide"), "line": ("lineup", "Line"), "everest": ("everest", "Everest"),
        "mangrove": ("mangrove", "Mangrove"), "lone": ("filament", "Lone"), "city": ("city", "City")}

class Scene:
    def __init__(self, names):
        self.sets = {k: getattr(importlib.import_module(m), c)() for k, (m, c) in MODS.items() if k in names}
        cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def apply(self, s):
        c = s["cam"]; t = Vector(c["target"]); pos = Vector(timeline.cam_pos(c))
        self.cam.location = pos; self.cam.rotation_quaternion = (t - pos).to_track_quat("-Z", "Y")
        d = self.cam.data
        d.shift_y = -(0.5 - c["at"]); d.lens = c["lens"]; d.clip_start = .05; d.clip_end = 600
        dist = (t - pos).length
        d.dof.use_dof = True; d.dof.focus_distance = dist
        d.dof.aperture_fstop = c["fstop"] * .12 if s["scene"] in ("eye", "lone", "glide") else c["fstop"] * .25
        for name, st in self.sets.items():
            show = name == s["scene"]
            for o in st.objects: o.hide_render = not show
            if show: st.set(s)
