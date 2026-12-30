"""Vi khuẩn (nang trơn, cầu tròn) kiểu hơi trong, viền mềm: lòng sẫm ngả màu nền, mép sáng, không chấm bóng gắt."""
import paths, bpy, math
import kit, mats

PALS = (("0e5a7c", "2ab4cc", "bcf6ff"), ("266a3c", "62c060", "dcffb4"), ("40288c", "8660d0", "dcc4ff"))

def jelly(name, dark, mid, rim, fog=(-2.0, 9.0)):
    g = mats.G(name); f = g.facing(); lam = g.lambert((-.45, -.75, .55))
    col = g.mix("123058", dark, .72)                                        # lòng hơi trong: lẫn màu nền
    col = g.mix(col, mid, g.mul(g.range(lam, 0.0, .9), .80))
    tc = g.n("ShaderNodeTexCoord"); nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.6
    g.link(tc.outputs["Object"], nz.inputs["Vector"])
    col = g.mix(col, rim, g.range(nz.outputs["Fac"], .55, .72, 0.0, .28))   # hạt mờ bên trong
    col = g.mix(col, rim, g.mul(g.range(f, .25, .95), .85))                 # viền mềm
    col = g.mix(col, "ffffff", g.mul(g.math("POWER", g.lambert((-.35, -.85, .4)), 14.0), .16))
    col = g.mix(col, "0a1030", g.range(g.position()["Y"], fog[0], fog[1], 0.0, .85))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    out = g.n("ShaderNodeOutputMaterial"); g.link(em.outputs[0], out.inputs["Surface"])
    return g.m

def meshes():
    """[(trực khuẩn dài 2, cầu khuẩn, chất liệu)] theo ba lớp: ngoài xanh ngọc, giữa xanh lá, lõi tím."""
    out = []
    for n, (d, m, l) in enumerate(PALS):
        mat = jelly(f"bac{n}", d, m, l)
        out.append((kit.capsule(f"rod{n}", .38, .62, mat), kit.blob_mesh(f"coc{n}", .48, mat, sub=4), mat))
    return out
