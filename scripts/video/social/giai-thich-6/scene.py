"""Một thế giới: người thủy tinh ngủ, nội tạng, não, mạch máu, phòng; mỗi khung đặt lại theo state."""
import paths, bpy
from mathutils import Vector, Quaternion
import timeline
from body import Body
from organs import Lungs, Diaphragm, Ribs, Phrenic
from brain import Brain
from blood import Blood
from room import Room

class Scene:
    def __init__(self):
        body = Body()
        self.parts = [body, Lungs(), Ribs(), Phrenic(), Brain(), Blood(), Room(body.o)]
        self.dia = Diaphragm()
        cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36; cam.clip_start = .005
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def apply(self, s):
        c = s["cam"]; t = Vector(c["target"]); pos = Vector(timeline.cam_pos(c))
        q = (t - pos).to_track_quat("-Z", "Y")
        self.cam.location = pos
        self.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), c["roll"] * 3.14159265 / 180)
        self.cam.data.shift_y = -(0.5 - c["at"]); self.cam.data.lens = c["lens"]
        for p in self.parts: p.set(s)
        self.dia.set(s["breath"], s["dia"] * (.8 + .35 * s["breath"]))
