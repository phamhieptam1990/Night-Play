// Đồ dựng bằng mã: mũ sĩ quan, cúc đồng, vạch tay áo, dây đeo quần, thắt lưng, xẻng, hoa trên mũ. Mỗi món: {v, uv, tri, bone | vw, slot}.
const V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function mesh() { const m = { v: [], uv: [], tri: [] }; return m; }
// mặt tròn xoay quanh trục y: profile [[bán kính, cao]], sx/sz co dẹt
function lathe(profile, c, seg = 24, sx = 1, sz = 1, m = mesh(), tilt = 0) {
  const base = m.v.length;
  profile.forEach(([r, y], j) => { for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, z = Math.cos(a) * r * sz; m.v.push([c[0] + Math.sin(a) * r * sx, c[1] + y - z * tilt, c[2] + z]); m.uv.push([i / seg, j / (profile.length - 1)]); } });
  for (let j = 0; j < profile.length - 1; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i, b = a + seg + 1; m.tri.push([a, a + 1, b + 1], [a, b + 1, b]); }
  return m;
}
function ball(c, r, sx = 1, sy = 1, sz = 1, m = mesh(), seg = 8) {
  const prof = []; for (let j = 0; j <= seg / 2 + 1; j++) { const a = -Math.PI / 2 + (j / (seg / 2 + 1)) * Math.PI; prof.push([Math.cos(a) * r, Math.sin(a) * r * sy]); }
  return lathe(prof, c, seg, sx, sz, m);
}
// ống nối hai điểm
function tube(p0, p1, r0, r1, seg = 8, m = mesh()) {
  const d = V(p1, p0), L = Math.hypot(...d), z = d.map((x) => x / L), up = Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]], xl = Math.hypot(...x); x.forEach((_, i) => (x[i] /= xl));
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], base = m.v.length;
  [[p0, r0], [p1, r1]].forEach(([p, r], j) => { for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2; m.v.push([0, 1, 2].map((k) => p[k] + (Math.cos(a) * x[k] + Math.sin(a) * y[k]) * r)); m.uv.push([i / seg, j]); } });
  for (let i = 0; i < seg; i++) { const a = base + i, b = a + seg + 1; m.tri.push([a, a + 1, b + 1], [a, b + 1, b]); }
  return m;
}
// bề mặt trước (dir=1) hoặc sau (dir=-1) của các lưới tại (x,y): trả z
function surf(parts, x, y, dir) {
  let best = null;
  for (const p of parts) for (const t of p.tri) {
    const [a, b, c] = t.map((i) => p.v[i]);
    const det = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(det) < 1e-12) continue;
    const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / det, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / det, w = 1 - u - v;
    if (u < -0.001 || v < -0.001 || w < -0.001) continue;
    const z = u * a[2] + v * b[2] + w * c[2]; if (best === null || z * dir > best * dir) best = z;
  }
  return best;
}
// dải băng bám bề mặt theo đường gấp [[x,y]] → m
function strap(parts, path, width, dir, lift, m = mesh()) {
  const pts = [];
  for (let s = 0; s < path.length - 1; s++) for (let i = 0; i < 8; i++) { const k = i / 8; pts.push([0, 1].map((a) => path[s][a] + (path[s + 1][a] - path[s][a]) * k)); }
  pts.push(path[path.length - 1]);
  let lastZ = 0; const base = m.v.length;
  pts.forEach(([x, y], i) => {
    const z = [-width / 2, width / 2].map((o) => { const s = surf(parts, x + o, y, dir); if (s !== null) lastZ = s; return (s ?? lastZ) + dir * lift; });
    m.v.push([x - width / 2, y, z[0]], [x + width / 2, y, z[1]]); m.uv.push([0, i / pts.length], [1, i / pts.length]);
    if (i) { const a = base + (i - 1) * 2; m.tri.push([a, a + 1, a + 3], [a, a + 3, a + 2]); }
  });
  return m;
}
module.exports = { mesh, lathe, ball, tube, strap, surf };
