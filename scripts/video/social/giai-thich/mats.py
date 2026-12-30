"""Chất liệu 'Glass Human' cho EEVEE: cộng sáng (Transparent + Emission) nên không phụ thuộc thứ tự vẽ.
Mỗi chất liệu có núm chỉnh theo khung: knob(mat, 'gain' | 'tint' | ...)."""
import bpy

def lin(c):
    """hex sRGB -> linear."""
    c = tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))
    return tuple(((v / 255) / 12.92) if v / 255 <= .04045 else (((v / 255) + .055) / 1.055) ** 2.4 for v in c)

def knob(mat, name, value):
    mat.node_tree.nodes[name].outputs[0].default_value = value

class G:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True
        self.t = self.m.node_tree; self.t.nodes.clear()
    def n(self, kind, **kw):
        node = self.t.nodes.new(kind)
        for k, v in kw.items(): setattr(node, k, v)
        return node
    def link(self, a, b): self.t.links.new(a, b)
    def val(self, name, v):
        node = self.n("ShaderNodeValue"); node.name = name; node.outputs[0].default_value = v
        return node.outputs[0]
    def math(self, op, *vals):
        node = self.n("ShaderNodeMath", operation=op)
        for i, v in enumerate(vals):
            if isinstance(v, (int, float)): node.inputs[i].default_value = v
            else: self.link(v, node.inputs[i])
        return node.outputs[0]
    def mul(self, *v):
        out = v[0]
        for x in v[1:]: out = self.math("MULTIPLY", out, x)
        return out
    def add(self, a, b): return self.math("ADD", a, b)
    def range(self, v, a, b, c=0.0, d=1.0):
        node = self.n("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP", clamp=True)
        self.link(v, node.inputs[0])
        for i, x in zip((1, 2, 3, 4), (a, b, c, d)): node.inputs[i].default_value = x
        return node.outputs[0]
    def mix(self, a, b, f):
        node = self.n("ShaderNodeMix", data_type="RGBA")
        for i, x in ((6, a), (7, b)):
            if isinstance(x, str): node.inputs[i].default_value = (*lin(x), 1)
            else: self.link(x, node.inputs[i])
        if isinstance(f, (int, float)): node.inputs[0].default_value = f
        else: self.link(f, node.inputs[0])
        return node.outputs[2]
    def facing(self):
        lw = self.n("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
        return lw.outputs["Facing"]
    def attr(self, name):
        node = self.n("ShaderNodeAttribute"); node.attribute_name = name
        return node.outputs["Fac"]
    def position(self, normal=False):
        geo = self.n("ShaderNodeNewGeometry"); sep = self.n("ShaderNodeSeparateXYZ")
        self.link(geo.outputs["Normal" if normal else "Position"], sep.inputs[0])
        return sep.outputs
    def lambert(self, d):
        geo = self.n("ShaderNodeNewGeometry")
        v = self.n("ShaderNodeVectorMath", operation="NORMALIZE"); v.inputs[0].default_value = d
        dot = self.n("ShaderNodeVectorMath", operation="DOT_PRODUCT")
        self.link(geo.outputs["Normal"], dot.inputs[0]); self.link(v.outputs[0], dot.inputs[1])
        return self.math("MAXIMUM", dot.outputs["Value"], 0.0)
    def additive(self, color, strength, dense=1.0, cull=True):
        em = self.n("ShaderNodeEmission")
        if isinstance(color, str): em.inputs["Color"].default_value = (*lin(color), 1)
        else: self.link(color, em.inputs["Color"])
        if isinstance(strength, (int, float)): em.inputs["Strength"].default_value = strength
        else: self.link(strength, em.inputs["Strength"])
        tr = self.n("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = (dense, dense, dense, 1)
        add = self.n("ShaderNodeAddShader"); self.link(tr.outputs[0], add.inputs[0]); self.link(em.outputs[0], add.inputs[1])
        out = self.n("ShaderNodeOutputMaterial"); self.link(add.outputs[0], out.inputs["Surface"])
        self.m.surface_render_method = "BLENDED"; self.m.use_backface_culling = cull
        self.m.use_transparency_overlap = True
        return self.m

def glass(name, rim, power=2.2, k=1.0, fill=0.0, dense=1.0, rim2=None, spec=0.0, shade=0.0, alt=None,
          skin=False, ends=False):
    """alt: màu thứ hai (núm 'tint'); skin: mờ đáy/tay + giấu tai phía xa; ends: mờ hai đầu ống (thuộc tính 'u')."""
    g = G(name)
    total = g.add(g.mul(g.math("POWER", g.facing(), power), k), fill)
    n = g.position(normal=True)
    color = g.mix(rim, rim2 or rim, g.range(n["X"], -0.6, 0.6))
    color = g.mix(color, alt or rim, g.val("tint", 0.0))
    if spec:
        for d, sharp, s in (((-.55, -.62, .56), 28, 1.0), ((.72, -.45, .2), 60, .7)):
            total = g.add(total, g.mul(g.math("POWER", g.lambert(d), sharp), spec * s))
    if shade:
        total = g.add(total, g.mul(g.math("POWER", g.lambert((.55, -.45, .7)), 2.0), shade))
    if skin:
        p = g.position()
        low = g.range(p["Z"], 1.08, 1.31)
        side = g.range(g.math("ABSOLUTE", p["X"]), 0.11, 0.26, 1.0, 0.0)
        ear = g.mul(g.range(p["X"], -0.066, -0.05, 1, 0), g.range(p["Z"], 1.505, 1.53),
                    g.range(p["Z"], 1.615, 1.64, 1, 0), g.range(p["Y"], -0.065, -0.045),
                    g.range(p["Y"], 0.03, 0.05, 1, 0))
        total = g.mul(total, low, side, g.math("SUBTRACT", 1.0, ear))
    if ends:
        u = g.attr("u")
        total = g.mul(total, g.range(u, 0.0, .16), g.range(u, .84, 1.0, 1, 0))
    return g.additive(color, g.mul(total, g.val("gain", 1.0)), dense)

def solid(name, color, strength=1.0, rimcolor="ffffff", rimk=0.8, power=2.0):
    """Vật đặc (ống, van); núm 'alpha' để hiện/ẩn."""
    g = G(name)
    col = g.mix(color, rimcolor, g.mul(g.math("POWER", g.facing(), power), rimk))
    em = g.n("ShaderNodeEmission"); em.inputs["Strength"].default_value = strength; g.link(col, em.inputs["Color"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.val("alpha", 1.0), mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "DITHERED"
    return g.m

def glow(name, color, strength=1.0, soft=None):
    """Phát sáng cộng thêm; soft: mép mềm (quầng)."""
    g = G(name); s = g.val("gain", strength)
    if soft: s = g.mul(g.math("POWER", g.math("SUBTRACT", 1.0, g.facing()), soft), s)
    return g.additive(color, s)

def flow(name, color, strength, soft=2.0, freq=16.0):
    """Dải khí: mép mềm, hai đầu tan, đốm sáng trôi theo thuộc tính 'u'. Núm: amp, head (đầu dòng), phase."""
    g = G(name); u = g.attr("u"); phase = g.val("phase", 0.0); head = g.val("head", 2.0)
    body = g.math("POWER", g.math("SUBTRACT", 1.0, g.facing()), soft)
    reveal = g.range(g.math("SUBTRACT", head, u), 0.0, 0.12)
    ends = g.mul(g.range(u, 0.0, 0.14), g.range(u, 0.84, 1.0, 1, 0))
    w1 = g.math("SINE", g.math("SUBTRACT", g.mul(u, freq), phase))
    w2 = g.math("SINE", g.math("SUBTRACT", g.mul(u, freq * 2.7), g.mul(phase, 1.7)))
    pulse = g.add(.62, g.add(g.mul(w1, .26), g.mul(w2, .16)))
    front = g.add(1.0, g.mul(g.range(g.math("SUBTRACT", head, u), 0.0, .2, 1, 0), .9))
    return g.additive(color, g.mul(body, reveal, ends, pulse, front, g.val("amp", 1.0), strength))
