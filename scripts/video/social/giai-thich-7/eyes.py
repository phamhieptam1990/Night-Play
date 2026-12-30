"""Mắt NHẮM: mỗi mắt chỉ một đường mí khép cong xuống với hàng mi ngắn cụp xuống; sau mí một quầng sáng rất mờ
lướt qua lại khi mơ. Không nhãn cầu, không đồng tử."""
import paths, bpy, math
from mathutils import Vector
import anatomy, mats, geo
from mats import knob

EZ, EX, HALF = anatomy.EYE_Z, .033, .0125

def lid(side, d):
    """Điểm trên đường mí: giữa thấp, hai khoé cao (mắt ngủ), ôm theo mặt."""
    return Vector((side * (EX + d), -.1140 + 9 * d * d, EZ + .0014 - .0058 * max(0.0, 1 - (d / HALF) ** 2)))

class Eyes:
    def __init__(self):
        self.line = mats.glow("lidline", "c4e8ff", 1.0, soft=.3)
        self.lashes = mats.glow("lashes", "a0d4f8", 1.0, soft=.4)
        self.dream = mats.glow("dreamglow", "cfe6ff", 1.0, soft=4.0)
        self.blobs = []
        for side in (1, -1):
            ds = [HALF * (i / 8 - 1) for i in range(17)]
            geo.tube("lidline", [lid(side, d) for d in ds], .00095, self.line, segs=10, n=64,
                     taper=lambda u: .25 + .75 * math.sin(math.pi * u) ** .7)
            for k in range(7):
                d = HALF * .80 * (k / 3 - 1)
                p = lid(side, d) + Vector((0, -.0002, -.0004))
                out = Vector((side * d / HALF * .0009, -.0003, -.0030 + .0008 * abs(d / HALF)))
                geo.tube("lash", [p, p + out * .5, p + out], .00040, self.lashes, segs=6, n=8,
                         taper=lambda u: 1 - .7 * u)
            home = Vector((EX * side, -.104, EZ))
            self.blobs.append((home, geo.sphere("dream", home, .0105, self.dream, scale=(1.3, .7, .8))))

    def set(self, s):
        a, (ax, ay) = s["eye_a"], s["eye"]
        knob(self.line, "gain", .28 + .50 * a); knob(self.lashes, "gain", .22 + .42 * a)
        knob(self.dream, "gain", .20 * a)
        for home, o in self.blobs:
            o.location = home + Vector((math.sin(ax) * .008, 0, math.sin(ay) * .004))
            o.hide_render = a < .02
