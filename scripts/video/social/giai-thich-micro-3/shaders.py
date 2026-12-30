"""Chất liệu Micro 3: xanh đêm, kính trong, viền sáng mảnh. Màu đối tượng (obj.color):
R = mức viêm (đỏ cam), G = độ sáng, B = độ đục."""
import paths, bpy
import mats

NIGHT = "0a1532"

def add_col(g, base, color, f):
    node = g.n("ShaderNodeMix", data_type="RGBA", blend_type="ADD"); node.clamp_factor = False
    g.link(base, node.inputs[6]); node.inputs[7].default_value = (*mats.lin(color), 1)
    g.link(f, node.inputs[0]); return node.outputs[2]

def spec(g, d, power, k): return g.mul(g.math("POWER", g.lambert(d), power), k)

def obj_color(g):
    oi = g.n("ShaderNodeObjectInfo"); sep = g.n("ShaderNodeSeparateColor"); g.link(oi.outputs["Color"], sep.inputs[0])
    return sep.outputs

def finish(g, color, alpha=None, cull=True):
    em = g.n("ShaderNodeEmission"); g.link(color, em.inputs["Color"])
    o = g.n("ShaderNodeOutputMaterial")
    if alpha is None:
        g.link(em.outputs[0], o.inputs["Surface"])
    else:
        tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
        g.link(g.math("MINIMUM", alpha, 1.0), mix.inputs[0])
        g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
        g.link(mix.outputs[0], o.inputs["Surface"])
        g.m.surface_render_method = "BLENDED"; g.m.use_transparency_overlap = False
    g.m.use_backface_culling = cull
    return g.m

def cell(name, dark, mid, rim, alpha=.55, hot="c8506a", hotrim="ffa070"):
    g = mats.G(name); f = g.facing(); oc = obj_color(g)
    lam = g.range(g.lambert((-.45, -.62, .64)), .05, .95)
    col = g.mix(dark, mid, lam)
    col = g.mix(col, hot, g.mul(oc[0], .72))
    col = add_col(g, col, rim, g.mul(g.math("POWER", f, 3.0), .5))
    col = add_col(g, col, hotrim, g.mul(g.math("POWER", f, 2.2), oc[0], .35))
    col = add_col(g, col, "e0f4ff", spec(g, (-.5, -.55, .67), 80, .45))
    col = g.mix("000000", col, oc[1])
    col = g.mix(NIGHT, col, g.range(g.position()["Y"], .5, 2.6, 1.0, .12))      # lớp sau chìm vào đêm
    al = g.range(g.math("POWER", f, 1.8), 0, .8, alpha, .95)
    return finish(g, col, g.mul(al, oc[2]))

def skin(name, blended):
    """Mặt da thủy tinh: xanh tím, ô da li ti, ửng đỏ theo thuộc tính 'u' (vòm nốt); 'v' = lòng lỗ."""
    g = mats.G(name); f = g.facing(); dome = g.attr("u")
    pos = g.n("ShaderNodeNewGeometry")
    cells = g.n("ShaderNodeTexVoronoi", feature="DISTANCE_TO_EDGE"); cells.inputs["Scale"].default_value = 4.6
    g.link(pos.outputs["Position"], cells.inputs["Vector"])
    line = g.range(cells.outputs["Distance"], 0.0, .10, 1.0, 0.0)
    lam = g.range(g.lambert((-.55, -.35, .76)), .25, 1.0)
    col = g.mix("0e1840", "3a5494", lam)
    xy = g.position()
    far = g.math("POWER", g.add(g.math("POWER", xy["X"], 2.0), g.math("POWER", xy["Y"], 2.0)), .5)
    red = g.val("red", .45)
    col = g.mix(col, "b8507e", g.mul(g.range(dome, .02, .75), red, 1.35))
    col = g.mix(col, "ff8a78", g.mul(g.range(dome, .55, 1.0), red, lam, .9))
    col = add_col(g, col, "86b8f0", g.mul(line, .10))
    col = add_col(g, col, "9ad8ff", g.mul(g.math("POWER", f, 3.0), .32))
    col = add_col(g, col, "f0faff", spec(g, (-.45, -.45, .77), 30, .28))
    col = add_col(g, col, "c0e8ff", spec(g, (.55, -.2, .81), 90, .25))
    col = g.mix(col, "060a20", g.attr("v"))
    cd = g.n("ShaderNodeCameraData")
    col = g.mix(col, NIGHT, g.range(cd.outputs["View Distance"], 15.0, 30.0))
    col = g.mix(col, "0a1436", g.mul(g.range(far, 1.6, 6.0), g.val("vig", 1.0), .62))
    vig = g.val("vig", 1.0)
    geo = g.n("ShaderNodeNewGeometry")
    for depth, scale, hue, amp in ((.7, 1.55, "4a86e0", .26), (1.7, .85, "6a58c8", .21)):
        sh = g.n("ShaderNodeVectorMath", operation="SCALE"); g.link(geo.outputs["Incoming"], sh.inputs[0]); sh.inputs["Scale"].default_value = depth
        under = g.n("ShaderNodeVectorMath", operation="SUBTRACT"); g.link(geo.outputs["Position"], under.inputs[0]); g.link(sh.outputs[0], under.inputs[1])
        deepc = g.n("ShaderNodeTexVoronoi", feature="F1"); deepc.inputs["Scale"].default_value = scale
        g.link(under.outputs[0], deepc.inputs["Vector"])
        col = add_col(g, col, hue, g.mul(g.range(deepc.outputs["Distance"], .12, .62, 1.0, 0.0), g.range(far, 1.0, 2.2), vig, amp))
    for cx, cy, rx, ry, hue, amp in ((1.3, -2.3, 1.3, .9, "3c7ac0", .30), (-1.5, -3.6, 1.5, 1.2, "5a48b0", .34)):
        dx = g.math("POWER", g.math("DIVIDE", g.math("SUBTRACT", xy["X"], cx), rx), 2.0)
        dy = g.math("POWER", g.math("DIVIDE", g.math("SUBTRACT", xy["Y"], cy), ry), 2.0)
        col = add_col(g, col, hue, g.mul(g.range(g.add(dx, dy), 0.0, 1.6, 1.0, 0.0), vig, amp))
    col = g.mix("000000", col, g.val("gain", 1.0))
    if not blended: return finish(g, col)
    al = g.math("SUBTRACT", 1.0, g.mul(g.val("xray", 0.0), g.range(dome, .04, .55), .66))
    al = g.add(al, g.mul(g.math("POWER", f, 3.0), .3))
    return finish(g, col, al)

def finger(name, mx=0.0):
    """Ngón tay thủy tinh: ruột trong, mép sáng, móng bóng; 'u' = mờ dần về gốc, 'r' = phía lưng ngón."""
    g = mats.G(name); f = g.facing()
    tc = g.n("ShaderNodeTexCoord"); xyz = g.n("ShaderNodeSeparateXYZ"); g.link(tc.outputs["Object"], xyz.inputs[0])
    qx = g.math("POWER", g.math("ABSOLUTE", g.math("DIVIDE", g.math("SUBTRACT", xyz.outputs["X"], mx), .21)), 2.6)
    qz = g.math("POWER", g.math("ABSOLUTE", g.math("DIVIDE", g.math("SUBTRACT", xyz.outputs["Z"], .42), .31)), 2.6)
    q = g.math("POWER", g.add(qx, qz), 1 / 2.6)                      # móng: ô bầu bo góc
    nail = g.mul(g.range(q, .94, 1.04, 1.0, 0.0), g.attr("r"))
    edge = g.mul(g.range(g.math("ABSOLUTE", g.math("SUBTRACT", q, 1.0)), .02, .12, 1.0, 0.0), g.attr("r"))
    lam = g.range(g.lambert((-.45, -.6, .66)), .0, 1.0)
    col = g.mix("0e1c4e", "5c9ad8", g.math("POWER", lam, 1.6))
    col = g.mix(col, "a6d6f6", g.mul(nail, .42))
    col = add_col(g, col, "c8f0ff", g.mul(edge, .5))
    col = add_col(g, col, "8ee8ff", g.mul(g.math("POWER", f, 2.4), .75))
    col = add_col(g, col, "ffffff", spec(g, (-.5, -.55, .67), 60, .6))
    col = add_col(g, col, "d0f0ff", g.mul(spec(g, (.1, -.55, .83), 25, .45), nail))
    al = g.add(g.range(g.math("POWER", f, 1.6), 0, .85, .66, .96), g.mul(nail, .18))
    return finish(g, col, g.mul(al, g.attr("u")))
