// Chia bộ phận theo "khung xương" đặt tay: mỗi đoạn [tên, điểm đầu, điểm cuối, bán kính]; điểm thuộc đoạn có khoảng cách/bán kính nhỏ nhất.
function nearest(segs, p) {
  let best = null, bd = 1e9, bt = 0;
  for (const [name, a, b, r] of segs) {
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], n = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2;
    const t = n ? Math.max(0, Math.min(1, (ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / n)) : 0;
    const d = Math.hypot(ap[0] - ab[0] * t, ap[1] - ab[1] * t, ap[2] - ab[2] * t) / r;
    if (d < bd) { bd = d; best = name; bt = t; }
  }
  return { part: best, t: bt, d: bd };
}
const chain = (name, pts, r) => pts.slice(1).map((b, i) => [name, pts[i], b, r]);
module.exports = { nearest, chain };
