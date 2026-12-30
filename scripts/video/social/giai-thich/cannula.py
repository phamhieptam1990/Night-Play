"""Ống mở khí quản + van nói: một cung tròn, trượt vào/ra bằng cách quay quanh tâm cung; vành áp sát da."""
import math
from mathutils import Vector
import mats, geo
from props import Z0

class Cannula:
    def __init__(self, center, skin):
        self.y0 = skin.ray_cast(Vector((0, -.4, Z0)), Vector((0, 1, 0)))[0].y
        self.R = R = max(.024, center(Z0 - .026).y - self.y0 + .001)
        self.C = C = Vector((0, self.y0, Z0 - R))
        self.arc = [Vector((0, self.y0 - .011, Z0)), Vector((0, self.y0 - .005, Z0))] + \
                   [Vector((0, self.y0 + R * math.sin(a), Z0 - R * (1 - math.cos(a)))) for a in
                    [math.radians(92) * i / 9 for i in range(10)]]
        self.body = mats.solid("can", "4a50e0", .78, "f2f4ff", .95, 2.6)
        self.plate = mats.solid("plate", "8f9bff", .82, "ffffff", .9, 2.0)
        self.lip = mats.solid("lip", "e8ecff", .9)
        self.objs = [geo.tube("can", [p - C for p in self.arc], .0043, self.body, segs=20),
                     self.flange(skin), self.ring("can_o", self.y0 - .011, .0047, self.lip),
                     self.ring("can_h", self.y0 - .0045, .0052, self.plate)]
        self.vmat = mats.solid("valve", "f59a20", .92, "ffe6b0", .85, 1.6)
        a, b = Vector((0, self.y0 - .012, Z0)), Vector((0, self.y0 - .022, Z0))
        self.valve = [geo.tube("valve", [a - C, b - C], .0068, self.vmat, segs=28),
                      self.ring("v0", a.y, .0068, self.lip), self.ring("v1", b.y, .0068, self.lip),
                      geo.tube("vcap", [b - C, b - C + Vector((0, -.0025, 0))], .0036, self.vmat)]
        self.vhalo = geo.sphere("vh", (0, self.y0 - .018, Z0), .026, mats.glow("vhm", "ffb43c", .2, soft=2.4), 3)

    def ring(self, name, y, r, mat):
        pts = [Vector((math.cos(i / 24 * 6.2832) * r, y, Z0 + math.sin(i / 24 * 6.2832) * r)) - self.C for i in range(25)]
        return geo.tube(name, pts, .00085, mat, segs=8)

    def flange(self, skin):
        nx, nz = 24, 6; verts = []
        for i in range(nx + 1):
            s = i / nx * 2 - 1; x = s * .0215
            half = .0048 * math.sqrt(max(.08, 1 - abs(s) ** 4)) * (1 if abs(s) < .3 else .8)
            for j in range(nz + 1):
                z = Z0 + (j / nz * 2 - 1) * half
                hit = skin.ray_cast(Vector((x, -.4, z)), Vector((0, 1, 0)))[0]
                verts.append(Vector((x, (hit.y if hit else self.y0) - .0013, z)) - self.C)
        faces = [(i * (nz + 1) + j, (i + 1) * (nz + 1) + j, (i + 1) * (nz + 1) + j + 1, i * (nz + 1) + j + 1)
                 for i in range(nx) for j in range(nz)]
        return geo.mesh_from("flange", verts, faces, self.plate)

    def set(self, phi, alpha, slide, valpha):
        """phi: độ còn phải quay (0 = đúng chỗ); slide: van còn cách đầu ống (0..1)."""
        out = min(1.0, phi / 60.0)
        rot = (math.radians(phi), 0, 0); loc = self.C + Vector((0, -.022 * out, .0))
        for o in self.objs: o.location = loc; o.rotation_euler = rot; o.hide_render = alpha < .02
        for o in self.valve:
            o.location = loc + Vector((0, -.055 * slide, .006 * slide)); o.rotation_euler = rot
            o.hide_render = valpha < .02
        for m in (self.body, self.plate, self.lip): mats.knob(m, "alpha", alpha)
        mats.knob(self.vmat, "alpha", valpha)
        self.vhalo.hide_render = valpha < .02 or slide > .6
        mats.knob(self.vhalo.data.materials[0], "gain", .2 * valpha)
