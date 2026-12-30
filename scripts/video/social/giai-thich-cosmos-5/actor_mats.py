"""Chất liệu của diễn viên: thủy tinh được đĩa khí chiếu (viền cam phía sáng, viền xanh phía tối), kính mũ phản chiếu hố đen."""
import paths, bpy
import mats
from mats import G, lin

ALL = []                                     # chất liệu có núm chỉnh theo khung

def _vec(g, names):
    c = g.n("ShaderNodeCombineXYZ")
    for i, n in enumerate(names): g.link(g.val(n, 0.0 if i != 1 else -1.0), c.inputs[i])
    v = g.n("ShaderNodeVectorMath", operation="NORMALIZE"); g.link(c.outputs[0], v.inputs[0])
    return v.outputs[0]

def _dot(g, v):
    geo = g.n("ShaderNodeNewGeometry"); d = g.n("ShaderNodeVectorMath", operation="DOT_PRODUCT")
    g.link(geo.outputs["Normal"], d.inputs[0]); g.link(v, d.inputs[1])
    return g.math("MAXIMUM", d.outputs["Value"], 0.0)

def _scale(g, color, s):
    v = g.n("ShaderNodeVectorMath", operation="SCALE")
    if isinstance(color, str): v.inputs[0].default_value = lin(color)
    else: g.link(color, v.inputs[0])
    g.link(s, v.inputs["Scale"]); return v.outputs[0]

def _sum(g, items):
    out = items[0]
    for x in items[1:]:
        a = g.n("ShaderNodeVectorMath", operation="ADD"); g.link(out, a.inputs[0]); g.link(x, a.inputs[1]); out = a.outputs[0]
    return out

def _finish(g, color, alpha):
    em = g.n("ShaderNodeEmission"); g.link(color, em.inputs["Color"]); g.link(g.val("gain", 1.0), em.inputs["Strength"])
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(g.mul(g.math("MINIMUM", alpha, 1.0), g.attr("fade")), mix.inputs[0])
    g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    out = g.n("ShaderNodeOutputMaterial"); g.link(mix.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "BLENDED"; g.m.use_backface_culling = True
    g.m.use_transparency_overlap = True      # không ghi chiều sâu trước: không che vật bên trong và hạt phía sau
    ALL.append(g.m); return g.m

def glass(name, body="16306a", a0=.20, tint="7fb6ff", seams=False, knob=None):
    g = G(name); f = g.facing()
    key, fill = _vec(g, ("kx", "ky", "kz")), _vec(g, ("fx", "fy", "fz"))
    half = g.n("ShaderNodeVectorMath", operation="ADD"); g.link(key, half.inputs[0]); half.inputs[1].default_value = (0, -.9, .1)
    hn = g.n("ShaderNodeVectorMath", operation="NORMALIZE"); g.link(half.outputs[0], hn.inputs[0])
    k, b = _dot(g, key), _dot(g, fill)
    spec = g.math("POWER", _dot(g, hn.outputs[0]), 48.0)
    top = g.math("POWER", g.lambert((-.35, -.6, .72)), 90.0)
    rim = g.math("POWER", f, 2.2)
    extra = []
    if seams:                                  # đường may và khớp mảnh, bám trên bề mặt
        sw, sc = g.attr("seam_w"), g.attr("seam_c")
        extra = [_scale(g, "ffc070", g.mul(sw, 2.6)), _scale(g, "66d4ff", g.mul(sc, 2.4))]
    col = _sum(g, extra + [
        _scale(g, body, g.add(.45, g.mul(b, .5))),
        _scale(g, "ff8a24", g.add(g.mul(rim, g.add(g.mul(g.math("POWER", k, .7), 3.4), .10)), g.mul(k, k, k, .50))),
        _scale(g, "4aa0ff", g.mul(rim, g.add(g.mul(b, 1.5), .22))),
        _scale(g, tint, g.mul(g.math("POWER", f, 5.0), .55)),
        _scale(g, "fff0d8", g.add(g.mul(spec, 1.6), g.mul(top, .8))),
        _scale(g, "ffb455", g.mul(g.attr("hot"), g.add(.20, g.mul(rim, 1.1))))])
    alpha = g.add(g.add(a0, g.mul(g.math("POWER", f, 1.6), .72)), g.add(g.add(g.mul(spec, .8), g.mul(k, k, .22)), g.mul(g.attr("hot"), .22)))
    if seams: alpha = g.add(alpha, g.mul(g.add(sw, sc), .75))
    alpha = g.add(alpha, g.val("dense", 0.0))           # nền sáng quá thì thủy tinh đậm lên cho rõ khối
    if knob: alpha = g.mul(alpha, g.val(knob, 1.0))
    return _finish(g, col, alpha)

def inner(name):
    """Người thủy tinh bên trong: chỉ cộng sáng ở mép nên không che bộ đồ."""
    g = G(name); f = g.facing()
    key = _vec(g, ("kx", "ky", "kz"))
    col = g.mix("3f8cff", "ffab55", g.range(_dot(g, key), 0.0, .5))
    s = g.add(g.mul(g.math("POWER", f, 2.4), .62), g.add(.012, g.mul(g.attr("hot"), .14)))
    s = g.add(s, g.mul(g.attr("face"), g.add(.06, g.mul(g.math("POWER", f, 1.3), .75))))
    s = g.add(s, g.mul(g.attr("face"), g.val("facek", 0.0), g.math("POWER", g.lambert((-.75, -.55, .36)), 2.0)))
    m = g.additive(col, g.mul(s, g.val("gain", 1.0), g.attr("fade"))); ALL.append(m); return m

def visor(name, env):
    """Kính mũ: ảnh hố đen (dò tia) phản chiếu trên mặt cầu lồi."""
    g = G(name); f = g.facing()
    geo = g.n("ShaderNodeNewGeometry"); sep = g.n("ShaderNodeSeparateXYZ"); g.link(geo.outputs["Normal"], sep.inputs[0])
    cu = g.n("ShaderNodeCombineXYZ")
    g.link(g.add(.5, g.add(g.mul(sep.outputs["X"], .56), g.val("vx", 0.0))), cu.inputs[0])
    g.link(g.add(.5, g.add(g.mul(sep.outputs["Z"], .56), g.val("vz", 0.0))), cu.inputs[1])
    tx = g.n("ShaderNodeTexImage"); tx.image = bpy.data.images.load(env); tx.extension = "MIRROR"
    g.link(cu.outputs[0], tx.inputs["Vector"])
    key = _vec(g, ("kx", "ky", "kz"))
    col = _sum(g, [_scale(g, tx.outputs["Color"], g.val("env", 2.1)),
                   _scale(g, "ff9a30", g.mul(g.math("POWER", f, 2.4), g.add(.25, g.mul(_dot(g, key), 2.0)))),
                   _scale(g, "ffffff", g.mul(g.math("POWER", g.lambert((-.5, -.68, .54)), 160.0), 1.6))])
    # nửa trong suốt: vẫn lờ mờ thấy mặt thủy tinh phía sau lớp phản chiếu
    return _finish(g, col, g.mul(g.add(.34, g.mul(g.math("POWER", f, 1.5), .55)), g.val("vis", 1.0)))

def glow(name, color, strength=1.0, soft=None):
    g = G(name); s = g.mul(g.val("gain", strength), g.attr("fade"))
    if soft: s = g.mul(g.math("POWER", g.math("SUBTRACT", 1.0, g.facing()), soft), s)
    m = g.additive(color, s); ALL.append(m); return m

def sparks(name):
    g = G(name); c = g.n("ShaderNodeAttribute"); c.attribute_name = "col"
    m = g.additive(c.outputs["Color"], g.mul(g.val("gain", 1.0), g.attr("fade")), cull=False); return m

def knobs(name, value):
    for m in ALL:
        if name in m.node_tree.nodes: m.node_tree.nodes[name].outputs[0].default_value = value
