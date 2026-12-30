"""Chất liệu riêng của thế giới siêu nhỏ (dựng trên mats.G của Video 1): da đục phát sáng, màng vi khuẩn, giọt."""
import paths, bpy, mats
from mats import G, lin, knob

def _noise(g, scale, detail=2.0):
    tc = g.n("ShaderNodeTexCoord"); n = g.n("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = detail
    g.link(tc.outputs["Object"], n.inputs["Vector"])
    return n.outputs["Fac"]

def _fog(g, near, far):
    cd = g.n("ShaderNodeCameraData")
    return g.range(cd.outputs["View Distance"], near, far, 1.0, 0.0)

def skin(name="land"):
    """Đất da: đục (ghi chiều sâu), khe tím, gò xanh ngọc, mép sáng xanh lá như thủy tinh; xa thì chìm vào đêm."""
    g = G(name)
    groove = g.attr("groove")       # 1 = đáy nếp / lòng lỗ
    deep = g.attr("deep")           # 1 = sâu trong lỗ chân lông
    col = g.mix("0b4a48", "2b1466", g.range(groove, .15, .85))
    col = g.mix(col, "0b0426", deep)
    mott = g.range(_noise(g, .55, 3), .35, .7, .45, 1.05)
    cells = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); cells.inputs["Scale"].default_value = 1.5
    tc = g.n("ShaderNodeNewGeometry"); g.link(tc.outputs["Position"], cells.inputs["Vector"])
    edge = g.range(cells.outputs["Distance"], 0.0, .06, 1.0, 0.0)
    light = g.mul(g.add(.2, g.mul(g.lambert((-.6, -.2, .75)), .7)), g.range(deep, .1, 1.0, 1.0, .18))
    base = g.n("ShaderNodeVectorMath", operation="SCALE")
    g.link(col, base.inputs[0]); g.link(g.mul(light, mott), base.inputs["Scale"])
    total = base.outputs[0]
    def plus(color, strength):
        nonlocal total
        s = g.n("ShaderNodeVectorMath", operation="SCALE"); s.inputs[0].default_value = lin(color)
        g.link(strength, s.inputs["Scale"])
        a = g.n("ShaderNodeVectorMath", operation="ADD"); g.link(total, a.inputs[0]); g.link(s.outputs[0], a.inputs[1])
        total = a.outputs[0]
    plus("2fffb4", g.mul(g.math("POWER", g.facing(), 2.6), .25, g.math("SUBTRACT", 1.0, deep)))
    plus("7b4dff", g.mul(g.math("POWER", groove, 3.0), .16))
    plus("49e8c4", g.mul(edge, .055, g.math("SUBTRACT", 1.0, deep)))
    plus("c8fff0", g.mul(g.math("POWER", g.lambert((-.35, .35, .87)), 26), .22, mott))
    fade = g.mul(_fog(g, 24.0, 85.0), g.val("gain", 1.0))
    f = g.n("ShaderNodeVectorMath", operation="SCALE"); g.link(total, f.inputs[0]); g.link(fade, f.inputs["Scale"])
    em = g.n("ShaderNodeEmission"); g.link(f.outputs[0], em.inputs["Color"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    g.m.surface_render_method = "DITHERED"
    return g.m

def membrane(name, rim, inner, k=1.15, fill=.10, dense=.50, mott=7.0):
    """Màng vi khuẩn: trong, mép sáng, ruột lốm đốm; núm gain."""
    g = G(name)
    n = g.range(_noise(g, mott, 3), .42, .68, 0.0, 1.0)
    rimv = g.mul(g.math("POWER", g.facing(), 2.1), k)
    body = g.mul(g.add(.25, g.mul(n, 1.5)), fill)
    spec = g.mul(g.math("POWER", g.lambert((-.5, -.55, .67)), 34), .85)
    total = g.add(g.add(rimv, body), spec)
    col = g.mix(inner, rim, g.range(g.facing(), .15, .75))
    col = g.mix(col, "ffffff", g.range(spec, .1, .8, 0.0, .6))
    total = g.mul(total, g.val("gain", 1.0), _fog(g, 30.0, 90.0))
    return g.additive(col, total, dense)

def glowm(name, color, strength=1.0, soft=None):
    return mats.glow(name, color, strength, soft)

def shell(name, color, power=3.0, k=1.0, fill=.0, dense=1.0, spec=0.0):
    """Vỏ trong suốt: sóng kháng sinh, giọt mồ hôi."""
    g = G(name)
    total = g.add(g.mul(g.math("POWER", g.facing(), power), k), fill)
    if spec:
        for d, sharp, s in (((-.55, -.5, .66), 60, 1.0), ((.7, -.55, .25), 120, .8), ((-.2, -.95, .05), 200, .5)):
            total = g.add(total, g.mul(g.math("POWER", g.lambert(d), sharp), spec * s))
    return g.additive(color, g.mul(total, g.val("gain", 1.0)), dense, cull=True)
