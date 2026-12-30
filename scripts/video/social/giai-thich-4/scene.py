"""Cảnh rượt đuổi: dựng MỘT lần, apply(t) cập nhật từng khung."""
import paths, bpy, math
from mathutils import Vector, Matrix
import motion as mo
from germ import Germ
from hunter import Hunter
from tissue import Tissue

class Chase:
    def __init__(self):
        self.tissue = Tissue(); self.germ = Germ(); self.hunter = Hunter()
        cam = bpy.data.cameras.new("cam"); cam.lens = 70; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.shift_y = -(0.5 - .40); cam.clip_end = 400
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam

    def apply(self, t):
        pos, r, u, f, lens = mo.basis(t)
        self.cam.location = pos; self.cam.data.lens = lens
        self.cam.rotation_euler = Matrix(((r[0], u[0], -f[0]), (r[1], u[1], -f[1]), (r[2], u[2], -f[2]))).to_euler()
        self.tissue.apply(t)
        shape = self.germ.shape(t)
        self.hunter.apply(t, shape[0], shape[3])
        self.germ.apply(t, self.hunter.solid)
