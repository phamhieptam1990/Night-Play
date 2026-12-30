"""Dựng cảnh MỘT lần, sau đó apply(state) chỉ cập nhật thông số từng khung."""
import bpy, math
from mathutils import Vector
import anatomy, airflow, mats, geo, props
from cannula import Cannula

class Scene:
    def __init__(self):
        _, skin = anatomy.body()
        org = anatomy.respiratory(); center = anatomy.centerline(org["mucosa"])
        self.org = org
        self.lung = mats.glass("lung", "25bdb4", power=1.6, k=.42, fill=.012, dense=.94, spec=.05, shade=.035,
                               alt="4a6a86")
        anatomy.paint(org["lungs"], self.lung)
        anatomy.paint(org["mucosa"], mats.glass("muc", "49dcef", power=1.6, k=.38, fill=.018, dense=.92))
        anatomy.paint(org["rings"], mats.glass("rng", "c8f6ff", power=1.3, k=.19, fill=.010))
        self.larynx = mats.glass("lar", "7fe9ff", power=1.8, k=.34, fill=.012, alt="ffb648")
        anatomy.paint(org["larynx"], self.larynx)
        self.nasal = props.Passage("nasal", props.NOSE, .0098)
        self.oral = props.Passage("oral", props.MOUTH, .0072)
        props.esophagus(center)
        self.can = Cannula(center, skin); y0 = self.can.y0
        self.rings = props.Rings(y0); self.waves = props.Waves()
        self.halo = geo.sphere("swell", (0, -.038, props.SWELL_Z), .040, mats.glow("sw", "ff4a55", 0, soft=2.4), 3)
        self.voice = geo.sphere("vbox", (0, -.045, 1.442), .034, mats.glow("vb", "ffb43c", 0, soft=2.4), 3)

        low = [tuple(center(z)) for z in (1.405, 1.370, 1.335, 1.305, 1.292)]
        self.nose = airflow.Stream("nose", [(0, -.285, 1.500), (0, -.205, 1.520), (0, -.162, 1.533)] + props.NOSE + low,
                                   wide=.015, tight=.0040, count=260, seed=3)
        self.block_u = self.nose.path.u_near((0, -.031, 1.488))
        self.bounce = airflow.Bounce((0, -.030, 1.490))
        arc = self.can.arc
        self.neck = airflow.Stream("neck", [(.006, -.230, 1.415), (.002, -.150, 1.398)] + [tuple(p) for p in arc[:-1:2]] +
                                   [tuple(center(z)) for z in (1.350, 1.320, 1.292)], wide=.016, tight=.0036, count=220, seed=5)
        up = [tuple(center(z)) for z in (1.325, 1.365, 1.405)] + [(0, -.043, 1.440), (0, -.035, 1.468)]
        self.mouth = airflow.Stream("mouth", up + props.MOUTH[::-1][1:] + [(0, -.185, 1.508), (0, -.245, 1.504)],
                                    wide=.004, tight=.0032, count=150, seed=9)
        k = tuple(center(1.297)); self.br = []
        for i, (sx, z) in enumerate(((1, 1.205), (1, 1.280), (-1, 1.205), (-1, 1.280))):
            pts = [k, (sx * .030, k[1] + .002, 1.272), (sx * .052, k[1] + .004, 1.250), (sx * .072, -.014, z)]
            self.br.append(airflow.Stream(f"br{i}", pts, wide=.0035, tight=.0035, count=38, seed=20 + i, level=.8))
        cam = bpy.data.cameras.new("cam"); cam.lens = 85; cam.sensor_fit = "VERTICAL"; cam.sensor_height = 36
        cam.clip_start = .02
        self.cam = bpy.data.objects.new("cam", cam); bpy.context.scene.collection.objects.link(self.cam)
        bpy.context.scene.camera = self.cam; self.cam.rotation_mode = "QUATERNION"

    def camera(self, c):
        t = Vector(c["target"]); d = c["h"] * 85 / 36
        az, el = math.radians(c["az"]), math.radians(c["el"])
        pos = t + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * d
        self.cam.location = pos; self.cam.rotation_quaternion = (t - pos).to_track_quat("-Z", "Y")
        self.cam.data.shift_y = -(0.5 - c["at"])

    def apply(self, s):
        t = s["t"]; self.camera(s["cam"])
        close = round(s["close"], 3)
        self.nasal.set(close); self.oral.set(close)
        stop = self.block_u if close > .6 else 1.0
        breath = .5 + .5 * math.sin(t * 2.3)
        self.nose.set(t, *s["nose"], stop=stop); self.bounce.set(t, s["bounce"])
        self.neck.set(t, *s["neck"]); self.mouth.set(t, *s["mouth"])
        for b in self.br: b.set(t, 1.15, s["br"])
        lv = s["lung"]  # 0 tối, .5 thường, 1 sáng
        mats.knob(self.lung, "tint", max(0.0, 1 - lv * 2.4))
        mats.knob(self.lung, "gain", .40 + lv * .62 + max(0, lv - .7) * 2.0)
        sc = 1 + (.045 * breath + .025 * max(0, lv - .6)) * min(1, lv * 2)
        for o in self.org["lungs"]: o.scale = (sc, sc, 1 + (sc - 1) * .7)
        mats.knob(self.larynx, "tint", s["amber"])
        mats.knob(self.larynx, "gain", 1 - .62 * s["dim"] + .6 * s["amber"])
        self.halo.hide_render = close < .02
        mats.knob(self.halo.data.materials[0], "gain", .12 * close * (1 + .2 * math.sin(t * 6)))
        self.voice.hide_render = s["amber"] < .02
        mats.knob(self.voice.data.materials[0], "gain", .18 * s["amber"] * (1 + .35 * math.sin(t * 11)))
        self.can.set(s["phi"], s["tube"], s["valve"], s["valve_a"])
        self.rings.set(s); self.waves.set(s["waves"], t)
