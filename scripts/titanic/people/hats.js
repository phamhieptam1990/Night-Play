// Mũ tự dựng từ biên dạng xoay của riêng dự án (không dùng lưới hay ảnh bề mặt nào tải về): mũ quả dưa và mũ rộng vành quý bà.
const P = require('./props');
const TAU = Math.PI * 2, N = 56;
// vòng quanh đầu ở độ cao y: elip bao ngoài đầu + tóc
function oval(head, L, y, extra) {
  const cz = L.eyeZ - 0.9, r = (a) => P.radius([head], 0, y, cz, a, 1.5);
  const front = r(0), back = r(Math.PI), side = Math.max(r(Math.PI / 2), r(-Math.PI / 2));
  return { cz: cz + (front - back) / 2, rx: side + extra, rz: (front + back) / 2 + extra };
}
// rows: [[rx, rz, y theo góc a]] → lưới kín quanh trục
function sweep(cz, rows, m = P.mesh()) {
  const base = m.v.length;
  rows.forEach(([rx, rz, y], j) => { for (let i = 0; i <= N; i++) { const a = (i / N) * TAU;
    m.v.push([Math.sin(a) * rx(a), y(a), cz + Math.cos(a) * rz(a)]); m.uv.push([i / N, j / (rows.length - 1)]); } });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const a = base + j * (N + 1) + i, b = a + N + 1; m.tri.push([a, a + 1, b + 1], [a, b + 1, b]); }
  return m;
}
const k = (v) => () => v;
// quả dưa: chỏm tròn cứng, băng ruy băng, vành hẹp cuộn cao hai bên, mép viền
function bowler(head, L) {
  const y0 = L.top - 0.5, o = oval(head, L, y0, 0.07), tilt = (a) => Math.cos(a) * 0.05;
  const crownY = [[1, 0], [1.015, 0.2], [1.0, 0.42], [0.93, 0.64], [0.79, 0.81], [0.57, 0.93], [0.3, 0.99], [0.015, 1.01]];
  const crown = sweep(o.cz, crownY.map(([s, dy]) => [k(o.rx * s), k(o.rz * s), (a) => y0 + dy + tilt(a)]));
  const band = sweep(o.cz, [[1.025, 0.015], [1.033, 0.11], [1.03, 0.2]].map(([s, dy]) => [k(o.rx * s), k(o.rz * s), (a) => y0 + dy + tilt(a)]));
  const curl = (a) => 0.2 * Math.pow(Math.abs(Math.sin(a)), 2.4) - 0.035;
  const ring = (out, lift, up) => [k(o.rx + out * 0.9), k(o.rz + out), (a) => y0 + curl(a) * lift + up + tilt(a)];
  const brim = sweep(o.cz, [ring(0, 0, 0.02), ring(0.17, 0.3, -0.005), ring(0.3, 0.75, 0.01), ring(0.36, 1, 0.045)]);
  const lip = sweep(o.cz, [ring(0.36, 1, 0.045), ring(0.385, 1, 0.085), ring(0.355, 1, 0.1)]);
  return { pieces: [[crown, '#27232a', 0.1], [brim, '#27232a', 0.1], [band, '#121015', 0.22], [lip, '#141116', 0.05]] };
}
// rộng vành: chỏm thấp rộng, vành lượn sóng nhẹ, hơi nghiêng một bên
function picture(head, L) {
  const y0 = L.top - 0.47, o = oval(head, L, y0, 0.14), R = 2.05;
  const lean = (x) => -0.07 * x;
  const at = (x, a) => y0 + lean(Math.sin(a) * x);
  const crownY = [[1.04, 0], [1.08, 0.2], [1.04, 0.4], [0.88, 0.55], [0.55, 0.62], [0.015, 0.64]];
  const crown = sweep(o.cz, crownY.map(([s, dy]) => [k(o.rx * s), k(o.rz * s), (a) => at(o.rx * s, a) + dy]));
  const ring = (t) => {
    const rx = (a) => o.rx + (R - o.rx) * t * (1 + 0.035 * Math.sin(3 * a + 0.6)), rz = (a) => o.rz + (R - 0.12 - o.rz) * t * (1 + 0.035 * Math.sin(3 * a + 0.6));
    return [rx, rz, (a) => y0 + lean(Math.sin(a) * rx(a)) + t * t * (0.14 * Math.sin(2 * a + 0.9) - 0.06) + 0.05 * Math.sin(t * Math.PI)];
  };
  const brim = sweep(o.cz, [0, 0.25, 0.5, 0.75, 0.92, 1].map(ring));
  const lip = sweep(o.cz, [ring(1), [ring(1.015)[0], ring(1.015)[1], (a) => ring(1)[2](a) + 0.04], [ring(0.97)[0], ring(0.97)[1], (a) => ring(0.97)[2](a) + 0.045]]);
  return { pieces: [[crown, '#46364f', 0.2], [brim, '#46364f', 0.2], [lip, '#46364f', 0.2]] };
}
function makeHat(kind, head, L) {
  const h = (kind === 'bowler' ? bowler : picture)(head, L), all = P.mesh();
  for (const [m] of h.pieces) { const base = all.v.length; all.v.push(...m.v); all.tri.push(...m.tri.map((t) => t.map((i) => i + base))); }
  return { ...h, v: all.v, tri: all.tri };
}
module.exports = { makeHat };
