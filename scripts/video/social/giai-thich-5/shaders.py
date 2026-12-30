"""Chất liệu hai cảnh trong, cùng bảng màu với người thủy tinh: xanh đêm, bão hoà thấp, viền sáng mảnh."""
import paths, bpy
import mats

NIGHT = "0a1532"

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

def spec(g, d, power, k):
    return g.mul(g.math("POWER", g.lambert(d), power), k)

def add_col(g, base, color, f):
    node = g.n("ShaderNodeMix", data_type="RGBA", blend_type="ADD"); node.clamp_factor = False
    g.link(base, node.inputs[6]); node.inputs[7].default_value = (*mats.lin(color), 1)
    g.link(f, node.inputs[0])
    return node.outputs[2]

def depth_fade(g, base, dark, a, b):
    return g.mix(base, dark, g.range(g.position()["Y"], a, b))

def flesh(name):
    """Thành dạ dày: kính hồng trầm, trong, viền sáng mảnh, chìm dần vào xanh đêm."""
    g = mats.G(name); ridge = g.attr("u"); f = g.facing()
    col = g.mix("0c0c24", "54284c", g.range(ridge, .15, .85))
    col = g.mix(col, "a86884", g.mul(g.range(ridge, .62, 1.0), g.range(g.lambert((-.55, -.55, .4)), 0, .85)))
    col = add_col(g, col, "d8a0c0", g.mul(g.math("POWER", f, 4.0), .50))
    col = add_col(g, col, "e8f4ff", spec(g, (-.35, -.8, .45), 80, .55))
    col = add_col(g, col, "a8d8ff", spec(g, (.55, -.7, .3), 160, .45))
    col = add_col(g, col, "8a4a10", g.mul(g.range(g.position()["Z"], -.1, -.7), g.val("warm", .2)))
    col = depth_fade(g, col, "281030", .9, 3.4)
    return out(g, col)

def liquid(name, alpha=.76, far=(.4, 2.6), deep="3a1a14", glance="7a6c90"):
    """Chất lỏng hổ phách trong: phẳng lặng, phản chiếu theo góc nhìn, sâu; 'u' = độ cao gợn."""
    g = mats.G(name); f = g.facing()
    col = g.mix("a86400", "eaac14", g.range(g.attr("u"), .2, .8))
    col = g.mix(col, "ffbc28", g.mul(g.range(f, .15, .75, 1, 0), .55))      # nhìn thẳng xuống: sáng từ đáy lên
    col = add_col(g, col, "fff2c0", g.mul(g.math("POWER", g.attr("c"), 1.6), .42))
    col = g.mix(col, glance, g.mul(g.math("POWER", f, 5.0), .7))     # phản chiếu vòm ở góc xiên
    col = add_col(g, col, "ffe8b0", spec(g, (.02, -.36, .933), 260, .9))
    col = add_col(g, col, "e8b040", spec(g, (-.20, -.16, .966), 90, .30))
    col = add_col(g, col, "fff4d0", spec(g, (.01, -.13, .991), 1400, .8))
    col = add_col(g, col, "fff0c8", spec(g, (-.10, -.11, .989), 900, .45))
    col = depth_fade(g, col, deep, *far)
    col = g.mix("000000", col, g.val("gain", 1.0))
    al = g.add(alpha, g.mul(g.math("POWER", f, 3.0), .2))
    return out(g, col, g.mul(al, g.val("alpha", 1.0)), blended=True)

def glassy(name, dark, mid, rim, alpha=.62, fade=(.35, 1.7)):
    """Vỏ tế bào: trong, thấy nhân, mép sáng mảnh; 'u' = phần bị axit ăn. Núm: gain, alpha, dim."""
    g = mats.G(name); f = g.facing()
    col = g.mix(dark, mid, g.range(g.lambert((-.45, -.6, .66)), .05, .95))
    col = add_col(g, col, rim, g.mul(g.math("POWER", f, 3.2), .55))
    col = add_col(g, col, "e0f4ff", spec(g, (-.5, -.55, .67), 90, .5))
    col = g.mix(col, "0c1028", g.val("dim", 0.0))
    hot = g.attr("u")                                 # mòn: nâu hổ phách, càng sâu càng tối, có khối
    col = g.mix(col, "c87838", g.mul(g.range(hot, .0, .8), .72))           # mặt bị ăn: ám cam
    col = g.mix(col, "ff8c28", g.mul(g.attr("r"), .72))                # mép hõm sáng trên đỉnh tế bào
    col = depth_fade(g, col, NIGHT, *fade)
    col = g.mix("000000", col, g.val("gain", 1.0))
    al = g.add(g.range(g.math("POWER", f, 1.8), 0, .8, alpha, .95), g.add(g.mul(g.range(hot, 0, .5), .16), g.mul(g.attr("r"), .25)))
    return out(g, col, g.mul(al, g.val("alpha", 1.0)), blended=True, cull=True)

def gel(name, front=False):
    """Lớp nhầy: gel lam ngọc trong. 'u' = axit đã ngấm (nhạt dần), 'v' = chỗ đang trung hoà."""
    g = mats.G(name); f = g.facing(); acid = g.attr("u")
    col = g.mix("0a4a50", "2ea894", g.range(g.position()["Z"], .0, .36))
    col = add_col(g, col, "b8f0ee", g.mul(g.math("POWER", f, 3.0), .35))
    col = add_col(g, col, "e8ffff", spec(g, (-.3, -.45, .84), 140, .6))
    col = g.mix(col, "c89408", g.range(acid, .0, .8, 0, .95))
    col = add_col(g, col, "a0e0e0", g.attr("v"))
    col = depth_fade(g, col, NIGHT, .35, 1.6)
    al = g.add(g.val("base", .52 if front else .15), g.add(g.mul(acid, .42), g.mul(g.attr("v"), .4)))
    al = g.add(al, g.mul(g.math("POWER", f, 4.0), .22))
    return out(g, col, g.mul(al, g.val("alpha", 1.0)), blended=True)

def tissue(name):
    """Mô nền: mờ, loang rất nhẹ, tối dần xuống đáy khung."""
    g = mats.G(name); tc = g.n("ShaderNodeNewGeometry")
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 3.4; nz.inputs["Detail"].default_value = 3
    g.link(tc.outputs["Position"], nz.inputs["Vector"])
    col = g.mix("0a1230", "1e2c54", g.range(nz.outputs["Fac"], .38, .68))
    col = g.mix(col, NIGHT, g.range(g.position()["Z"], -.8, -1.9))
    return out(g, col)

def crater(name):
    """Lòng hõm (đặc): kính xanh tối dần vào tâm, ám cam ở sườn đón sáng."""
    g = mats.G(name)
    col = g.mix("081026", "2a5478", g.range(g.position()["Z"], -.33, -.01))
    col = g.mix(col, "8a5430", g.mul(g.range(g.lambert((-.15, .55, .82)), .45, 1.0), .55))
    col = add_col(g, col, "70b8d8", g.mul(g.math("POWER", g.facing(), 3.0), .25))
    return out(g, col)
