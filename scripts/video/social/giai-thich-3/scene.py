"""Cảnh mạch máu: dựng MỘT lần, apply(state) cập nhật từng khung."""
import paths, bpy, math
from mathutils import Vector
from vessel import Vessel
from cells import Blood, Plug
from net import Net

class Micro:
    def __init__(self):
        self.vessel = Vessel(); self.blood = Blood(); self.plug = Plug(); self.net = Net(self.plug)
        cam = bpy.data.cameras.new("cam"); cam.lens = 70; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.shift_y = -(0.5 - .39)
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam

    def apply(self, s):
        d = s["h"] * 70 / 36; az, el = math.radians(s["az"]), math.radians(s["el"])
        tgt = Vector((s["x"], 0, s["z"]))
        # az âm: máy lệch sang trái, nhìn vào mặt trong của thành phải (chỗ hở)
        pos = tgt + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d
        self.cam.location = pos; self.cam.rotation_euler = (tgt - pos).to_track_quat("-Z", "Y").to_euler()
        self.vessel.apply(s); self.plug.apply(s); self.net.apply(s)
        grow = min(1.0, s["trap"] * 3)
        held = [(c, .66 * grow) for c, _ in self.net.held]
        self.blood.apply(s, self.plug.obstacles() + held)
