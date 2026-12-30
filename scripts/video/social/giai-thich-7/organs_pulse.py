"""Chất liệu xung sáng chạy dọc ống (chép từ Video 6)."""
import mats

def pulse_material(name, color, base, amp, width):
    g = mats.G(name); u = g.attr("u"); head = g.val("head", -1.0)
    d = g.math("DIVIDE", g.math("SUBTRACT", u, head), width)
    band = g.math("POWER", 2.718, g.mul(g.mul(d, d), -1.0))
    soft = g.math("POWER", g.math("SUBTRACT", 1.0, g.facing()), .8)
    st = g.add(g.mul(g.val("base", base), soft), g.mul(band, amp, soft, g.val("amp", 1.0)))
    return g.additive(color, g.mul(st, g.val("gain", 1.0)))
