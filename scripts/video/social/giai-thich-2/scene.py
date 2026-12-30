"""Dựng cảnh MỘT lần, sau đó apply(state) cập nhật từng khung."""
import paths, bpy, math
from mathutils import Vector
import anatomy, mats, props, timeline, parts
from mats import knob
from timeline import XC, DUR, ss
from folds import Folds
from water import Water
from hand import Hand

LIFT = Vector((0, -.004, .011))

class Scene:
    def __init__(self):
        skin, tree = anatomy.body()
        self.skin = skin.data.materials[0]; parts.skin_mask(self.skin)
        org = anatomy.respiratory(); center = anatomy.centerline(org["mucosa"])
        self.org = org
        self.lung = mats.glass("lung", "2a9fe0", power=1.6, k=.42, fill=.012, dense=.94, spec=.05, shade=.035,
                               alt="ffbe52")
        anatomy.paint(org["lungs"], self.lung)
        self.muc = mats.glass("muc", "49dcef", power=1.6, k=.36, fill=.016, dense=.92, alt="ffbe52")
        self.rng = mats.glass("rng", "c8f6ff", power=1.3, k=.18, fill=.009, alt="ffd27a")
        anatomy.paint(org["mucosa"], self.muc); anatomy.paint(org["rings"], self.rng)
        lx = parts.larynx_parts(org["larynx"])
        self.cart = mats.glass("cart", "7fdcff", power=1.9, k=.30, fill=.008, alt="ffbe52")
        self.musc = mats.glass("musc", "3f9fe0", power=1.8, k=.17, fill=.004)
        anatomy.paint(lx["cart"], self.cart); anatomy.paint(lx["musc"], self.musc)
        self.lx = lx
        self.flap = lx["flap"]; self.pivot, self.flap_mat = parts.flap(self.flap)
        self.eso, self.eso_obj = parts.food_pipe()
        self.core_f = parts.core("coref", [(XC, -.052, 1.446)] + [tuple(center(z)) for z in (1.41, 1.37, 1.33, 1.29)],
                                 "ffb83a", .0058)
        self.core_b = parts.lumen("coreb", [(0, -.020, 1.475), (0, -.009, 1.448), (0, -.004, 1.405), (0, .006, 1.355),
                                            (.004, .009, 1.30), (.01, .01, 1.22)], "3f8cff", .0092)
        self.passages = []
        for p in (props.Passage("nasal", props.NOSE, .0098), props.Passage("oral", props.MOUTH, .0072)):
            p.set(0); self.passages.append(p.wall)
        self.folds = Folds(); self.water = Water(); self.air = parts.Air(center); self.waves = parts.Waves()
        self.bump = parts.Bump(skin, tree)
        self.hand = Hand(self.bump.point + Vector((.002, -.006, -.006)), skin, tree)
        cam = bpy.data.cameras.new("cam"); cam.lens = 85; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .005
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def camera(self, c):
        t = Vector(c["target"]); pos = Vector(timeline.cam_pos(c))
        self.cam.location = pos; self.cam.rotation_quaternion = (t - pos).to_track_quat("-Z", "Y")
        self.cam.data.shift_y = -(0.5 - c["at"])

    def apply(self, s):
        t = s["t"]; self.camera(s["cam"])
        top, lift, flap = s["top"], s["lift"], s["flap"]
        knob(self.skin, "gain", s["skin"] * (1 - .5 * top)); knob(self.skin, "narrow", s["narrow"])
        amp = 1 + .9 * s["bump"]; lift_vis = lift * amp
        # phổi
        breath = .5 - .5 * math.cos(6.2832 * t * 8 / DUR)
        knob(self.lung, "tint", s["lung_gold"]); knob(self.lung, "gain", .14 + s["lung"] * .72)
        for o in self.org["lungs"]:
            o.hide_render = top > .6
            k = 1 + .03 * breath; o.scale = (k, k, 1 + .02 * breath)
        front = s["front"]
        for m in (self.muc, self.rng):
            knob(m, "tint", min(1, front)); knob(m, "gain", (1 + .5 * front) * (1 - .55 * top))
        knob(self.cart, "tint", min(1, front) * .8); knob(self.cart, "gain", (1 + .3 * front) * (1 - .45 * top))
        for o in self.lx["cart"]: o.location = LIFT * lift_vis
        for o in self.lx["musc"]: o.location = LIFT * lift_vis; o.hide_render = top > .5
        knob(self.eso, "gain", (1 + 1.1 * s["back"]) * (1 - .6 * top))
        for o in self.passages + [self.eso_obj]: o.hide_render = top > .5
        for (o, m), v in ((self.core_f, front), (self.core_b, s["back"])):
            o.hide_render = v < .02; knob(m, "gain", (.42 if m is self.core_f[1] else .50) * v)
        self.flap.location = self.pivot + LIFT * lift_vis
        self.flap.rotation_euler = (-math.radians(102) * ss(flap), 0, 0)
        self.flap.hide_render = s["flap_a"] < .02; knob(self.flap_mat, "gain", s["flap_a"])
        self.folds.set(s["open"], s["vib"], s["gold"], s["flash"], lift_vis, t)
        self.water.set(s["w_head"], s["w_len"], s["w_amp"], t, DUR, s["w_split"])
        a, b = s["air_in"], s["air_out"]
        hold = 1.1 + (self.air.hold - 1.1) * s["air_stop"]
        self.air.a.set(s["air_clock"], hold, a, speed=.30 * (1 - s["air_stop"]), stop=hold)
        self.air.b.set(t, 2.0, b * (1 - top)); self.air.c.set(t, 2.0, b * top * .9, speed=.12)
        self.waves.set(s["waves"], t)
        self.bump.set(s["bump"], lift, amp)
        self.hand.set(s["hand"], lift)
