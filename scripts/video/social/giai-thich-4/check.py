"""Đo chuyển động 4-13 s: khoảng cách hai vai (đơn vị và pixel trên khung), trong khung, chạm nhau. python check.py"""
import math
import motion as mo

def main():
    print(" t    cách(đv) cách(px)  germ(px)     hunter(px)   germ/thợ săn (px dài)")
    bad, series = [], []
    for i in range(int(4.0 * 10), 13 * 10 + 1):
        t = i / 10; g, h = mo.germ(t), mo.hunt(t)
        a, b = mo.project(g, t), mo.project(h, t, mo.depth(t))
        d = math.dist(a[:2], b[:2]); series.append(d)
        ok = all(80 < x < 1000 and 230 < y < 1320 for x, y, _ in (a, b))
        if not ok: bad.append((t, [int(v) for v in a[:2]], [int(v) for v in b[:2]]))
        if i % 3 == 0 and t < 11.5:
            print(f"{t:5.1f} {math.dist(g, h):5.2f} {d:6.0f}   {a[0]:4.0f},{a[1]:4.0f}  {b[0]:4.0f},{b[1]:4.0f}   {mo.GL * a[2]:3.0f} / {2 * mo.R * b[2]:3.0f}")
    ext = [(round(4 + i / 10, 1), round(series[i])) for i in range(1, len(series) - 1) if (series[i] - series[i - 1]) * (series[i + 1] - series[i]) <= 0]
    print("đỉnh/đáy khoảng cách (px):", ext)
    print("ra ngoài vùng an toàn:", bad[:12], len(bad))
    worst = {}
    for i in range(-80, int(12.1 * 60)):
        t = i / 60; g = mo.germ(t); hd = mo.heading(mo.germ, t)
        for x, z, r in mo.GATE_CELLS + mo.POCKET:
            d = min(math.dist((g[0] + hd[0] * k, g[1] + hd[1] * k), (x, z)) for k in (-.7, -.35, 0, .35, .7)) - r - mo.GR
            if d < worst.get((x, round(z)), (9, 0))[0]: worst[(x, round(z))] = (round(d, 2), round(t, 2))
    print("germ - tế bào (âm = lấn):", worst)

if __name__ == "__main__": main()
