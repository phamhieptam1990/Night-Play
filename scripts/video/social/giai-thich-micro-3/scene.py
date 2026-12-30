"""Ghép ba cảnh trong một tệp Blender; mỗi khung chỉ hiện một cảnh."""
import paths, bpy
from mathutils import Vector
import timeline
from skin import Skin
from pore import Pore
from field import Field

class Scene:
    def __init__(self):
        self.sets = {"skin": Skin(), "pore": Pore(), "cells": Field()}
        cam = bpy.data.cameras.new("cam"); cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .02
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
