"""Con mắt thủy tinh (bán kính 1 = 12 mm, nhìn về -Y): củng mạc, giác mạc, mống mắt, thủy tinh thể, võng mạc."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, bl, fundus

IRIS_Y, PUPIL, IRIS = -.83, .185, .50

def iris(keep=lambda p: True, pupil_black=True, gain=.82):
    rr = random.Random(8)
    mk = [mats.glow(f"if{i}", c, k * gain) for i, (c, k) in enumerate((("1f9fe0", .55), ("35e6d0", .50), ("8fd4ff", .65),
                                                                     ("2a6ad8", .60), ("ffcf80", .42)))]
    def pt(a, r):
        k = (r - PUPIL) / (IRIS - PUPIL)
        return Vector((math.cos(a) * r, IRIS_Y - .045 * math.sin(math.pi * min(1, k * 1.15)), math.sin(a) * r))
    for i in range(300):
        a = i / 300 * 6.2832 + rr.uniform(-.012, .012); inner = rr.random() < .38
        r0, r1 = PUPIL + .004, PUPIL + rr.uniform(.07, .13) if inner else IRIS * rr.uniform(.86, 1.0)
        ph = rr.random() * 6
        pts = [pt(a + .011 * math.sin(j * 1.1 + ph), r0 + (r1 - r0) * j / 10) for j in range(11)]
        if not keep(pts[5]): continue
        bl.curve(pts, rr.uniform(.0025, .006), mk[4] if inner else mk[rr.randrange(4)], [1 - .6 * j / 10 for j in range(11)])
    for r, rad, m in ((PUPIL, .009, mats.glow("pring", "ffd9a0", .9 * gain)), (PUPIL + .105, .004, mk[2]),
                      (IRIS, .014, mats.glow("limbus", "4aa8ff", .9 * gain))):
        arc = [pt(a / 120 * 6.2832, r) for a in range(121)]
        seg = []
        for p in arc + [None]:
            if p is not None and keep(p): seg.append(p)
            else:
                if len(seg) > 1: bl.curve(seg, rad, m)
                seg = []
    base = bl.lit("irisbase", "061428", "103a60", "2a80a8", "3aa0d0", .75 * gain)
    verts = [pt(a / 96 * 6.2832, r) + Vector((0, .02, 0)) for r in (PUPIL, .30, .40, IRIS) for a in range(96)]
    faces = []
    for i in range(3):
        for a in range(96):
            p, q = i * 96 + a, i * 96 + (a + 1) % 96
            c = (verts[p] + verts[q + 96]) / 2
            if keep(c): faces.append((p, q, q + 96, p + 96))
    geo.mesh_from("irisd", verts, faces, base)
    if pupil_black:
        v = [Vector((0, IRIS_Y + .012, 0))] + [Vector((math.cos(a / 64 * 6.2832) * PUPIL, IRIS_Y + .012,
                                                      math.sin(a / 64 * 6.2832) * PUPIL)) for a in range(64)]
        g = mats.solid("pupil", "01030a", 1.0, "01030a", 0.0)
        geo.mesh_from("pupil", v, [(0, 1 + a, 1 + (a + 1) % 64) for a in range(64)], g)

def outer(keep=lambda p: True, gain=1.0):
    scl = mats.glass("sclera", "7fd8ff", power=2.5, k=.62 * gain, fill=.012 * gain, rim2="8fa8ff", spec=.16 * gain)
    bl.shell("sclera", scl, 1.0, lambda p: p.y > -.862 and keep(p), sub=7)
    cor = mats.glass("cornea", "d8f4ff", power=2.6, k=.55 * gain, fill=.006, spec=.38 * gain)
    bl.shell("cornea", cor, .585, lambda p: p.y < -.862 and keep(p), center=(0, -.585, 0))
    ring = [Vector((math.cos(a / 120 * 6.2832) * .505, -.864, math.sin(a / 120 * 6.2832) * .505)) for a in range(121)]
    m = mats.glow("edge", "9fe8ff", .45 * gain)
    for a, b in zip(ring, ring[1:]):
        if keep((a + b) / 2): bl.curve([a, b], .006, m)

def lens(keep=lambda p: True, gain=1.0, zon=1.0):
    m = mats.glass("lens", "cfeaff", power=1.6, k=.42 * gain, fill=.030 * gain, spec=.5 * gain)
    bl.shell("lens", m, 1.0, keep, center=(0, -.62, 0), scale=(.40, .185, .40))
    if zon <= 0: return
    for s in (1, -1):                                   # dây treo thủy tinh thể
        mm = mats.glow("zonule", "bfe4ff", .28 * gain * zon)
        for i in range(56):
            a = i / 56 * 6.2832; p = Vector((math.cos(a) * .39, -.62, math.sin(a) * .39))
            q = Vector((math.cos(a) * .62, -.68 + .02 * s, math.sin(a) * .62))
            if keep(p) and keep(q): bl.curve([p, q], .0022, mm)

def retina(keep=lambda p: True, gain=1.0):
    m = mats.glass("retina", "ff9c8c", power=1.5, k=.20 * gain, fill=.038 * gain, rim2="c878e8")
    bl.shell("retina", m, fundus.R + .012, lambda p: p.y > -.45 and keep(p), sub=7)
