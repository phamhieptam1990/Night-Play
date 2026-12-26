// Hoa lụa, lá, nơ ruy băng và lông vũ cho mũ quý bà (hình thật, không phải viên tròn).
const P = require('./props');
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k);
const unit = (a) => { const L = Math.hypot(...a) || 1; return a.map((x) => x / L); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// đoá hồng: ba lớp cánh khum, lớp trong dựng đứng hơn và nhạt hơn
function flower(c, r, n, meshes) {
  const z = unit(n), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
  [[1, 6, 0.25, 0], [0.68, 5, 0.62, 0.5], [0.4, 4, 1.05, 0.2]].forEach(([k, count, cup, turn], layer) => {
    for (let i = 0; i < count; i++) {
      const a = turn + (i / count) * Math.PI * 2, at = (ang, rr, up) => add(add(add(c, x, Math.cos(ang) * rr), y, Math.sin(ang) * rr), z, up + layer * r * 0.09);
      const R = r * k, w = Math.PI / count;
      P.fan([at(a, 0, 0), at(a - w * 1.15, R * 0.68, R * cup * 0.45),
        at(a - w * 0.5, R, R * cup * 0.8), at(a + w * 0.5, R * 0.96, R * cup), at(a + w * 1.15, R * 0.68, R * cup * 0.55)], meshes[layer]);
    }
  });
}
function leaf(a, b, w, m) {
  const d = add(b, a, -1), side = unit(cross(d, [0, 1, 0.2])), at = (t, s, up = 0) => add(add(add(a, d, t), side, s * w), [0, 1, 0], up);
  P.fan([a, at(0.3, 0.8), at(0.65, 0.65, 0.02), b, at(0.65, -0.65, 0.02), at(0.3, -0.8)], m);
}
function bow(c, a, r) {
  const m = P.mesh(), t = [Math.cos(a), 0, -Math.sin(a)], out = [Math.sin(a), 0, Math.cos(a)];
  for (const s of [-1, 1]) {
    const at = (u, dy, o) => add(add(add(c, t, s * u), [0, 1, 0], dy), out, o);
    P.fan([at(0, 0, 0.03), at(r * 0.8, r * 0.55, 0.06), at(r * 1.15, r * 0.1, 0.1), at(r * 0.85, -r * 0.3, 0.05)], m);
    P.fan([at(0, -0.02, 0.02), at(r * 0.35, -r * 0.2, 0.05), at(r * 0.75, -r * 0.85, 0.08), at(r * 0.3, -r * 0.75, 0.05)], m);
  }
  P.ball(add(c, out, 0.06), r * 0.22, 1, 1.2, 1, m, 6);
  return m;
}
bow.leaf = leaf;
// lông đà điểu: sống cong, tơ hai bên dài ngắn khác nhau, đầu rủ xuống
function feather(a, b, w, m) {
  const d = add(b, a, -1), side = unit(cross(d, [0.2, 1, 0])), N = 11;
  const spine = (t) => add(add(a, d, t), [0, 1, 0], Math.sin(t * Math.PI) * 0.28 - t * t * t * 0.3);
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1.5) / N, len = w * Math.sin(Math.min(1, 0.18 + t0 * 0.9) * Math.PI) ** 0.6 * (0.8 + 0.35 * ((i * 7) % 3) / 2);
    for (const s of [-1, 1]) P.fan([spine(t0), add(add(spine(t1 + 0.04), side, s * len), [0, 1, 0], -len * 0.35), spine(Math.min(1.05, t1))], m);
  }
}
module.exports = { flower, feather, bow };
