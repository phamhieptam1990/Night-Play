"""Hình học dùng chung: đường cong Catmull-Rom, ống (có thuộc tính 'u'), hình cầu."""
import bpy, bmesh, math
from mathutils import Vector

def spline(points, per=20):
    p = [Vector(x) for x in points]
    p = [p[0] * 2 - p[1]] + p + [p[-1] * 2 - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]
        for s in range(per):
            t = s / per
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(p[-2])
    return out

class Path:
    def __init__(self, points):
        self.p = spline(points); self.l = [0.0]
        for a, b in zip(self.p, self.p[1:]): self.l.append(self.l[-1] + (b - a).length)
    def at(self, u):
        """u 0..1 theo độ dài -> (điểm, tiếp tuyến, pháp 1, pháp 2)."""
        s = max(0, min(1, u)) * self.l[-1]; lo, hi = 0, len(self.l) - 2
        while lo < hi:
            m = (lo + hi + 1) // 2
            if self.l[m] <= s: lo = m
            else: hi = m - 1
        a, b = self.p[lo], self.p[lo + 1]; d = self.l[lo + 1] - self.l[lo]
        pos = a.lerp(b, (s - self.l[lo]) / d if d > 1e-9 else 0); tan = (b - a).normalized()
        n1 = tan.cross(Vector((1, 0, 0))).normalized()
        return pos, tan, n1, tan.cross(n1)
    def u_near(self, point):
        i = min(range(len(self.p)), key=lambda i: (self.p[i] - Vector(point)).length)
        return self.l[i] / self.l[-1]

def obj(name, mesh, mat, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, mesh); bpy.context.scene.collection.objects.link(o)
    o.location = loc
    if mat: mesh.materials.clear(); mesh.materials.append(mat)
    return o

def mesh_from(name, verts, faces, mat, u=None):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces)
    for f in me.polygons: f.use_smooth = True
    if u:
        attr = me.attributes.new("u", "FLOAT", "POINT"); attr.data.foreach_set("value", u)
    return obj(name, me, mat)

def rings(centers, frames, radii, segs):
    return [p + (a * math.cos(k / segs * 6.2832) + b * math.sin(k / segs * 6.2832)) * r
            for p, (a, b), r in zip(centers, frames, radii) for k in range(segs)]

def tube(name, points, radius, mat, taper=None, segs=16, n=72):
    """Ống theo đường cong; taper(u) nhân bán kính."""
    path = Path(points); faces, us = [], []
    samples = [path.at(i / n) for i in range(n + 1)]
    radii = [radius * (taper(i / n) if taper else 1) for i in range(n + 1)]
    verts = rings([s[0] for s in samples], [(s[2], s[3]) for s in samples], radii, segs)
    for i in range(n + 1): us += [i / n] * segs
    for i in range(n):
        for k in range(segs):
            a, b = i * segs + k, i * segs + (k + 1) % segs
            faces.append((a, a + segs, b + segs, b))
    return mesh_from(name, verts, faces, mat, us)

def sphere(name, loc, r, mat, sub=3, scale=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for f in me.polygons: f.use_smooth = True
    o = obj(name, me, mat, loc); o.scale = scale
    return o
