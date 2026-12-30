"""Chất liệu riêng Video 8: da/áo thủy tinh lạnh -> ấm (núm 'warm'), cơ đặc có thớ, não, dây thần kinh."""
import paths, bpy
import mats

def two(g, cold, warm):
    return g.mix(cold, warm, g.val("warm", 0.0))

def emit_add(g, color, strength, dense=1.0, cull=True):
    return g.additive(color, g.mul(strength, g.val("gain", 1.0)), dense, cull)

def glass_temp(name, cold, cold2, warm, warm2, power=2.3, k=.55, fill=.006, frost=0.0, spec=.12, dense=.94, ear=False, edge=0.0, hand=0.0):
    g = mats.G(name); f = g.facing(); n = g.position(normal=True)
    side = g.range(n["X"], -.6, .6)
    col = g.mix(two(g, cold, warm), two(g, cold2, warm2), side)
    total = g.add(g.mul(g.math("POWER", f, power), k), fill)
    for d, sharp, s in (((-.55, -.62, .56), 26, 1.0), ((.72, -.45, .2), 55, .7)):
        total = g.add(total, g.mul(g.math("POWER", g.lambert(d), sharp), spec * s))
    pos = g.position()
    if frost:       # sương đọng: hạt li ti, dày trên mặt ngửa lên (vai, ngực trên)
        tc = g.n("ShaderNodeNewGeometry")
        def speck(scale, lo, hi):
            nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = 3.0
            g.link(tc.outputs["Position"], nz.inputs["Vector"]); return g.range(nz.outputs["Fac"], lo, hi)
        up = g.range(n["Z"], .15, .85)
        ice = g.add(g.mul(speck(380.0, .56, .72), .75), g.mul(speck(60.0, .47, .68), up, .8))
        ice = g.mul(ice, frost, g.math("SUBTRACT", 1.0, g.val("warm", 0.0)), g.add(.18, g.mul(up, .82)))
        total = g.add(total, g.mul(ice, .22))
        col = g.mix(col, "d8f0ff", g.math("MINIMUM", g.mul(ice, 1.3), 1.0))
    if edge:        # đường viền cổ áo, cổ tay, gấu áo
        e = g.math("POWER", g.attr("edge"), 3.0)
        total = g.add(total, g.mul(e, edge))
        col = g.mix(col, "e8f8ff", e)
    if ear:         # tai phía xa nhìn xuyên đầu thành cục rối: làm mờ
        total = g.mul(total, g.range(pos["Z"], .55, .75, .3, 1.0))
    if hand:        # cổ tay, bàn tay rõ hơn để thấy đang ôm lấy mình
        hd = g.attr("hand"); total = g.add(total, g.mul(hd, g.add(g.mul(g.math("POWER", f, 1.6), hand), .02)))
    total = g.mul(total, g.math("SUBTRACT", 1.0, g.mul(g.val("warm", 0.0), .34)))
    return emit_add(g, col, total, dense)

def muscle(name, dark="2c0616", mid="8c2438", light="e8705e", rim="ffae90", colddark="10254a", coldmid="2f6ca8", coldlight="9fd8ff", soft=False):
    """Cơ đặc, thớ chạy dọc (thuộc tính 'fib'). warm 0 = lạnh xanh, 1 = đỏ hồng ấm. flash = bừng cam khi co."""
    g = mats.G(name)
    at = g.n("ShaderNodeAttribute"); at.attribute_name = "fib"
    def stripes(scale, detail):
        nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = scale; nz.inputs["Detail"].default_value = detail
        g.link(at.outputs["Vector"], nz.inputs["Vector"]); return nz.outputs["Fac"]
    st = g.add(g.mul(g.range(stripes(1.0, 2.0), .36, .64), .7), g.mul(g.range(stripes(2.7, 1.0), .40, .62), .3))
    lam = g.lambert((-.5, -.6, .62)); back = g.lambert((.7, .5, .4)); f = g.facing()
    w = g.val("warm", 1.0)
    d = g.mix(colddark, dark, w); m = g.mix(coldmid, mid, w); l = g.mix(coldlight, light, w)
    col = g.mix(d, m, g.mul(g.range(lam, 0.0, .8), g.add(.45, g.mul(st, .75))))
    col = g.mix(col, l, g.mul(g.math("POWER", lam, 3.0), st, .85))
    col = g.mix(col, l, g.mul(g.math("POWER", back, 2.0), .35))
    u = g.attr("u")
    tendon = g.add(g.range(u, 0.0, .10, 1, 0), g.range(u, .90, 1.0))
    col = g.mix(col, g.mix("8fb4d8", "f6d8c8", w), g.mul(tendon, .12 if soft else .55))
    col = g.mix(col, g.mix("bfe6ff", rim, w), g.mul(g.math("POWER", f, 2.4), .75))
    head = g.val("head", -1.0)
    q = g.math("DIVIDE", g.math("SUBTRACT", u, head), .16)
    band = g.math("POWER", 2.718, g.mul(g.mul(q, q), -1.0))
    heat = g.add(g.mul(band, g.val("wave", 0.0)), g.val("flash", 0.0))
    col = g.mix(col, "f06018", g.math("MINIMUM", g.mul(heat, g.add(.15, g.mul(st, .7))), .85))
    col = g.mix(col, "ffc060", g.math("MINIMUM", g.mul(g.math("POWER", heat, 2.0), st, .45), 1.0))
    em = g.n("ShaderNodeEmission"); g.link(col, em.inputs["Color"])
    g.link(g.mul(g.val("gain", 1.0), g.add(1.0, g.mul(heat, .08))), em.inputs["Strength"])
    out = g.n("ShaderNodeOutputMaterial")
    if not soft:
        g.link(em.outputs[0], out.inputs["Surface"]); return g.m
    z = g.position()["Z"]                    # tan dần vào thân thủy tinh ở cổ và hông, mép nhìn nghiêng mềm
    al = g.mul(g.range(z, .985, 1.085), g.range(z, 1.385, 1.465, 1, 0), g.range(f, .35, .97, 1.0, .18),
               g.attr("soft"), g.val("alpha", .96))
    tr = g.n("ShaderNodeBsdfTransparent"); mix = g.n("ShaderNodeMixShader")
    g.link(al, mix.inputs[0]); g.link(tr.outputs[0], mix.inputs[1]); g.link(em.outputs[0], mix.inputs[2])
    g.link(mix.outputs[0], out.inputs["Surface"]); g.m.surface_render_method = "DITHERED"
    return g.m

def ghost(name, cold="3a9fe0", warm="ff7a46", power=1.5, k=.20, fill=.016):
    """Cơ / cơ quan nhìn xuyên (cộng sáng), có thớ mờ."""
    g = mats.G(name)
    at = g.n("ShaderNodeAttribute"); at.attribute_name = "fib"
    nz = g.n("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.0; g.link(at.outputs["Vector"], nz.inputs["Vector"])
    st = g.range(nz.outputs["Fac"], .36, .66, .45, 1.35)
    total = g.mul(g.add(g.mul(g.math("POWER", g.facing(), power), k), fill), st, g.add(1.0, g.mul(g.val("flash", 0.0), 2.5)))
    col = g.mix(cold, warm, g.math("MINIMUM", g.add(g.val("warm", 0.0), g.val("flash", 0.0)), 1.0))
    return emit_add(g, col, total)
