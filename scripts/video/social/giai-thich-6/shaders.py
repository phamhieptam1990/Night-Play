"""Ngõ ra chất liệu (đặc hoặc trộn alpha), lấy từ Video 5."""
import paths, bpy
import mats

def out(g, color, alpha=None, blended=False, cull=False):
    em = g.n("ShaderNodeEmission"); g.link(color, em.inputs["Color"])
    o = g.n("ShaderNodeOutputMaterial")
    if alpha is None:
        g.link(em.outputs[0], o.inputs["Surface"])
    else:
        tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
        g.link(g.math("MINIMUM", alpha, 1.0), mix.inputs[0])
        g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
        g.link(mix.outputs[0], o.inputs["Surface"])
    if blended:
        g.m.surface_render_method = "BLENDED"; g.m.use_transparency_overlap = False
    g.m.use_backface_culling = cull
    return g.m
