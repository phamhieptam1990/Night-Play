// Sửa tóc cho hợp mũ (bỏ lọn tóc mai cứng, không cho tóc đâm xuyên mũ) và dựng ria mép. Đơn vị dm.
const P = require('./props');
function tidyHair(hair, head, spec, hat) {
  const top = Math.max(...head.v.map((v) => v[1])), xs = head.v.filter((v) => v[1] > top - 1.4), zc = (Math.min(...xs.map((v) => v[2])) + Math.max(...xs.map((v) => v[2]))) / 2;
  const centroid = (t, a) => (hair.v[t[0]][a] + hair.v[t[1]][a] + hair.v[t[2]][a]) / 3;
  hair.tri = hair.tri.filter((t) => !(centroid(t, 1) < top - (spec.female ? 1.05 : 0.55) && centroid(t, 2) > zc - 0.1 && Math.abs(centroid(t, 0)) > 0.4));
  if (spec.female && hat) { const brim = top - 0.35; hair.v.forEach((v) => { if (v[1] > brim) v[1] = brim + (v[1] - brim) * 0.3; }); return; }
  const limit = spec.extras.includes('cap') ? top - 0.5 : hat ? Math.min(...hat.v.map((v) => v[1])) + 0.25 : 1e9;
  hair.tri = hair.tri.filter((t) => centroid(t, 1) < limit);
  hair.v.forEach((v) => { if (v[1] > limit) v[1] = limit; });
}
function moustache(head, color) {
  // chóp mũi = đỉnh nhô nhất của đầu; môi trên nằm ngay dưới
  let tip = head.v[0]; for (const v of head.v) if (Math.abs(v[0]) < 0.15 && v[2] > tip[2]) tip = v;
  const y = tip[1] - 0.22, m = P.mesh();
  for (const s of [-1, 1]) {
    const pts = [[0.02, 0.01, 0.014], [0.14, -0.01, 0.052], [0.26, -0.065, 0.034], [0.34, -0.1, 0.008]].map(([x, dy, r]) => { const z = P.surf([head], s * x, y + dy, 1); return [[s * x, y + dy, (z ?? tip[2] - 0.2) + r * 0.95], r]; });
    for (let i = 1; i < pts.length; i++) P.tube(pts[i - 1][0], pts[i][0], pts[i - 1][1], pts[i][1], 6, m);
  }
  Object.assign(m, { slot: 'solid', color, paint: { color, grain: 0.5 } }); return m;
}
module.exports = { tidyHair, moustache };
