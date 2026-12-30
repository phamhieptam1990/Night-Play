"""Fibrinogen: bụi sáng trôi khắp mạch từ đầu -> tụ thành đầu sợi -> sợi fibrin mọc dài, đan lớp, giữ hồng cầu, siết lại."""
import paths, bpy, math, random
from mathutils import Vector
import geo, mats, mats3, vessel, cells, fibers
from mats import knob
from timeline import ss

TRAPPED = ((-1.9, -.95, -.95), (-1.3, -1.35, 1.3), (-2.05, -.1, .25))  # (sâu, ngang, dọc)
TRAP_R = .62 * cells.RBC_R

class Net:
    def __init__(self, plug):
        r = random.Random(29); self.plug = plug
        self.solid = mats3.cell("fibrin", "9c8438", "ecd47c", "fff4c0", "f8e8a8", .95)
        self.ghost_mat = mats.glow("fibghost", "ffd450", .3)
        self.fibers = fibers.build(TRAPPED)
        for i, f in enumerate(self.fibers):
            cu = bpy.data.curves.new(f"fib{i}", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 1.0; cu.bevel_resolution = 2
            cu.use_fill_caps = True; cu.bevel_factor_mapping_end = "SPLINE"
            sp = cu.splines.new("POLY"); sp.points.add(fibers.N - 1)
            for k, p in enumerate(sp.points):
                u = k / (fibers.N - 1)
                tip = min(1.0, (1 - u) * 5) * (1.0 if "parent" in f else min(1.0, u * 5))  # đầu tự do thuôn tới 0
                p.radius = f["rad"] * (1 + .35 * math.sin(u * 17 + i) * math.sin(u * 7 + i * 3)) * tip
            cu.materials.append(self.solid)
            f["obj"] = bpy.data.objects.new(f"fib{i}", cu); bpy.context.scene.collection.objects.link(f["obj"])
        self.nodes = [f["pts"][0] for f in self.fibers[:fibers.MAINS]] + [f["pts"][-1] for f in self.fibers[:fibers.MAINS]]
        # bụi fibrinogen
        self.dust_mat = mats.glow("fdust", "ffdc7a", 1.3)
        self.dust = []
        me = geo.sphere("dust-src", (0, 0, 0), 1.0, self.dust_mat, 2); me.hide_render = True
        for i in range(620):
            o = geo.obj(f"d{i}", me.data, None)
            rr, th = math.sqrt(r.random()) * 2.8, r.random() * 6.2832
            self.dust.append((o, rr * math.cos(th), rr * math.sin(th), r.random() * cells.L, r.uniform(.035, .075), r.uniform(0, 6.28)))
        # hồng cầu bị giữ
        mat = mats3.cell("rbctrap", "3d1238", "c04a5e", "ffa095", "ffc0ae", 1.0)
        mesh = cells.rbc_mesh(mat); self.trap = []
        for k, slot in enumerate(TRAPPED):
            o = bpy.data.objects.new(f"trap{k}", mesh); bpy.context.scene.collection.objects.link(o); o.scale = (.62,) * 3
            face = Vector((-.5 - .12 * k, -.87 + .15 * k, (-.25, .3, .1)[k])).normalized()  # mặt đĩa hơi quay về máy
            self.trap.append((o, slot, face.to_track_quat("Z", "Y"), k))
        self.held = []

    def dodge(self, p):
        """Đẩy điểm của sợi ra khỏi hồng cầu bị giữ (đĩa dẹt): sợi ôm quanh tế bào, không đâm xuyên."""
        for c, q in self.held:
            v = q.inverted() @ (p - c)
            k = math.sqrt((v.x / (TRAP_R + .06)) ** 2 + (v.y / (TRAP_R + .06)) ** 2 + (v.z / .33) ** 2)
            if .001 < k < 1: p = c + q @ (v / k)
        return p

    def apply(self, s):
        t, sq, tight, gather, ghost = s["t"], s["squeeze"], s["tight"], s["gather"], s["ghost"]
        home = self.plug.home
        knob(self.dust_mat, "gain", .95 * s["dust"])
        pos = [home(n, sq, tight) for n in self.nodes]
        for i, (o, x, y, z0, size, ph) in enumerate(self.dust):
            z = (z0 + s["clock"] * .85 - vessel.Z0 - 3) % cells.L + vessel.Z0 + 3
            k = vessel.radius(z, sq) / vessel.R0
            p = Vector((x * k + .18 * math.sin(t * 1.3 + ph), y * k + .18 * math.cos(t * 1.1 + ph), z + .15 * math.sin(t * 1.7 + ph)))
            size *= 1 + .5 * max(0, s["dust"] - 1) * (.6 + .4 * math.sin(t * 6 + ph))
            if i < len(pos) * 2 and gather > 0:  # tụ về đầu sợi rồi tan vào sợi
                p = p.lerp(pos[i % len(pos)], ss(gather * 1.3 - (i % 7) * .045))
                size *= (1 + .4 * gather) * max(0.0, 1 - max(0.0, s["grow"] - .35) * 2.2)
            o.location = p; o.scale = (size,) * 3; o.hide_render = size < .002
        # hồng cầu bị giữ
        e = s["trap"]; self.held = []
        for o, slot, q, k in self.trap:
            o.hide_render = e <= .001
            if o.hide_render: continue
            stay = (1 - .25 * tight) / (1 - .37 * tight)  # hồng cầu không co nhỏ nên giữ ở rìa cục
            end = home(tuple(v * stay for v in slot), sq, tight)
            start = end + Vector((-1.4, (-1) ** k * .5, -6.0 - k * .8))
            o.location = start.lerp(end, ss(e * 1.15 - k * .05))
            cells.spin(o, Vector((0, 1, 0)), (1 - e) * 3, q)
            self.held.append((o.location.copy(), o.rotation_quaternion.copy()))
        real = s["net"] > 0
        for f in self.fibers:
            o = f["obj"]
            g = min(1.0, max(0.0, (s["grow"] - f["start"]) / f["dur"])) if real else 1.0
            o.hide_render = not (real or ghost > .01) or g <= .005
            if o.hide_render: continue
            want = self.solid if real else self.ghost_mat
            if o.data.materials[0] != want: o.data.materials[0] = want
            o.data.bevel_factor_end = ss(g)
            pts = f["pts"]; a, b = pts[0], pts[-1]; co = []
            for k, p in enumerate(pts):
                u = k / (len(pts) - 1)
                q = p.lerp(a.lerp(b, u), .25 * min(1.0, tight))  # cả sợi co theo nút, hơi căng ra
                keep = math.sin(math.pi * u) ** .5  # giữa sợi nằm trên mặt nút (tiểu cầu không nhỏ lại hết cỡ)
                w = home(q * (1 + ((1 - .24 * tight) / (1 - .37 * tight) - 1) * keep), sq, tight)
                w = self.dodge(w)
                co += [w.x, w.y, w.z, 1.0]
            o.data.splines[0].points.foreach_set("co", co); o.data.update_tag()
        if not real: knob(self.ghost_mat, "gain", .46 * ghost)
