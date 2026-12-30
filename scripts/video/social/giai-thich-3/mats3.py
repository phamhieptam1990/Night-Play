"""Chất liệu riêng Video 3: thành mạch san hô trong, hồng cầu, tiểu cầu vàng."""
import mats
from mats import knob

def cell(name, dark, mid, light, rim, glow=1.0):
    """Tế bào đặc có khối: sáng theo hướng đèn, mép sáng, lớp sau tối dần. Núm 'gain'."""
    g = mats.G(name)
    lam = g.lambert((-.45, -.65, .6))
    col = g.mix(dark, mid, g.range(lam, 0.0, .75))
    col = g.mix(col, light, g.mul(g.math("POWER", lam, 9.0), .8))
    col = g.mix(col, rim, g.mul(g.math("POWER", g.facing(), 2.4), .75))
    y = g.position()["Y"]
    depth = g.range(y, -1.0, 3.5, 1.0, .5)
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    g.link(g.mul(depth, g.val("gain", glow)), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    return g.m

def wall(name, rim, rim2, k=.34, fill=.02, lines=.05, scale=1.5):
    """Thành mạch: kính cộng sáng + vân tế bào lót mạch (Voronoi)."""
    g = mats.G(name)
    total = g.add(g.mul(g.math("POWER", g.facing(), 1.8), k), fill)
    cells = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); cells.inputs["Scale"].default_value = scale
    pos = g.n("ShaderNodeNewGeometry")
    squash = g.n("ShaderNodeVectorMath", operation="MULTIPLY"); squash.inputs[1].default_value = (1, 1, .45)
    g.link(pos.outputs["Position"], squash.inputs[0]); g.link(squash.outputs[0], cells.inputs["Vector"])
    total = g.add(total, g.mul(g.range(cells.outputs["Distance"], 0.0, .07, 1.0, 0.0), lines))
    color = g.mix(rim, rim2, g.range(g.position()["Z"], -7.0, 7.0))
    return g.additive(color, g.mul(total, g.val("gain", 1.0)), dense=.97, cull=False)
