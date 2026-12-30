"""Cảnh bóng người thủy tinh (từ hông trở lên) với ruột thật của BodyParts3D 4.0, © DBCLS, CC BY 4.0, đã chỉnh sửa.
Da và quần lấy từ mô hình đã xử lý của tập Human 8 (chỉ đọc); ruột nạp thẳng từ tệp obj gốc."""
import paths, bpy, math, random
import common, mats, geo
from cells import emit
from act1 import Stage

SRC = paths.BASE + "/human-8/model.blend"
OBJ = paths.BASE + "/mo-hinh/bp3d/obj/isa_BP3D_4.0_obj_99/"
LARGE, SMALL = range(2566, 2573), range(2573, 2629)

def organ(name, ids, mat):
    verts, faces = [], []
    for i in ids:
        n = len(verts)
        for line in open(OBJ + f"FJ{i}.obj"):
            if line.startswith("v "): verts.append([float(x) * .001 for x in line.split()[1:4]])
            elif line.startswith("f "): faces.append([n + int(x.split("/")[0]) - 1 for x in line.split()[1:]])
    geo.mesh_from(name, verts, faces, mat)
    return verts

def glass(name, core, mid, rim, a0, a1):
    """Thủy tinh, tan dần ở dưới hông."""
    m = common.jelly(name, core, mid, rim, a0, a1, 0)
    nt = m.node_tree; mix = next(n for n in nt.nodes if n.bl_idname == "ShaderNodeMixShader")
    old = mix.inputs[0].links[0].from_socket
    pos = nt.nodes.new("ShaderNodeNewGeometry"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    fade = nt.nodes.new("ShaderNodeMapRange"); mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    fade.inputs[1].default_value, fade.inputs[2].default_value = .64, .82
    nt.links.new(pos.outputs["Position"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], fade.inputs[0])
    nt.links.new(old, mul.inputs[0]); nt.links.new(fade.outputs[0], mul.inputs[1]); nt.links.new(mul.outputs[0], mix.inputs[0])
    return m

class Body(Stage):
    name = "body"
    def build(self):
        with bpy.data.libraries.load(SRC, link=False) as (src, dst): dst.objects = ["skin", "pants"]
        skin = glass("bskin", "0a1a4a", "2a62b8", "c8ecff", .07, .82)
        cloth = glass("bcloth", "0a1440", "1c468c", "8ac0ff", .05, .6)
        for o, m in zip(dst.objects, (skin, cloth)):
            bpy.context.scene.collection.objects.link(o)
            o.data.materials.clear(); o.data.materials.append(m)
            for p in o.data.polygons: p.material_index = 0
        a = organ("gut-small", SMALL, emit("gsm", "ff8a5a", .92, .5))
        b = organ("gut-large", LARGE, emit("gbm", "a060e8", .9, .5))
        rng = random.Random(4); front = sorted(a + b, key=lambda v: v[1])[: len(a + b) // 3]
        dots = [common.ico(f"bd{i}", 1, 1.0, emit(f"bdm{i}", c, 1.7)) for i, c in enumerate(("ffd060", "7ae8ff", "ffffff"))]
        self.fl = []
        for i in range(220):
            p = front[rng.randrange(len(front))]
            o = common.inst(f"gk{i}", rng.choice(dots), (p[0], p[1] - .006, p[2]))
            self.fl.append((o, rng.uniform(.0026, .0058), rng.uniform(0, 6.28), rng.uniform(4, 9)))

    def set(self, s):
        t = s["t"]
        for o, r, ph, sp in self.fl:
            o.scale = (r * (.2 + 1.5 * max(0.0, math.sin(t * sp + ph)) ** 3),) * 3
