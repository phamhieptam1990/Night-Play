"""Cổng nhìn: phần trong miệng chỉ hiện khi tia nhìn đi qua khe miệng (hết khối lồi ở má, mảnh vụn khoé môi ở góc nghiêng)."""
import bpy, mats

def wrap(materials):
    out = []
    for m in materials:
        g = mats.G.__new__(mats.G); g.m, g.t = m, m.node_tree
        node = next(n for n in g.t.nodes if n.type == "OUTPUT_MATERIAL")
        src = node.inputs["Surface"].links[0].from_socket
        geo = g.n("ShaderNodeNewGeometry")
        p, i = g.n("ShaderNodeSeparateXYZ"), g.n("ShaderNodeSeparateXYZ")
        g.link(geo.outputs["Position"], p.inputs[0]); g.link(geo.outputs["Incoming"], i.inputs[0])
        k = g.math("DIVIDE", g.math("SUBTRACT", .9, p.outputs["Y"]), g.math("MINIMUM", i.outputs["Y"], -.05))
        x = g.add(p.outputs["X"], g.mul(i.outputs["X"], k)); z = g.add(p.outputs["Z"], g.mul(i.outputs["Z"], k))
        qx = g.math("DIVIDE", x, 3.7); qz = g.math("DIVIDE", g.add(z, 1.15), 2.6)
        r = g.add(g.mul(qx, qx), g.mul(qz, qz))
        fac = g.math("MAXIMUM", g.math("LESS_THAN", r, 1.0), g.math("SUBTRACT", 1.0, g.val("clip", 0.0)))
        tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
        g.link(fac, mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(src, mix.inputs[2])
        g.link(mix.outputs[0], node.inputs["Surface"]); out.append(m)
    return out
