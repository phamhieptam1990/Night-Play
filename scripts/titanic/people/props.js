// Khối hình cơ bản để dựng đồ: mặt tròn xoay, ống, băng ôm sát bề mặt (cổ áo, khăn, đai), khuy, cánh hoa. Mỗi món: {v, uv, tri}.
const V = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function mesh() { const m = { v: [], uv: [], tri: [] }; return m; }
// mặt tròn xoay quanh trục y: profile [[bán kính, cao]], sx/sz co dẹt
function lathe(profile, c, seg = 24, sx = 1, sz = 1, m = mesh(), tilt = 0) {
  const base = m.v.length;
  profile.forEach(([r, y], j) => { for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, z = Math.cos(a) * r * sz;
    m.v.push([c[0] + Math.sin(a) * r * sx, c[1] + y - z * tilt, c[2] + z]); m.uv.push([i / seg, j / (profile.length - 1)]); } });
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
  [[p0, r0], [p1, r1]].forEach(([p, r], j) => { for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2;
    m.v.push([0, 1, 2].map((k) => p[k] + (Math.cos(a) * x[k] + Math.sin(a) * y[k]) * r)); m.uv.push([i / seg, j]); } });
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
// bán kính xa nhất (≤ max) của bề mặt theo tia ngang từ trục (cx, y, cz) theo góc a
function radius(parts, cx, y, cz, a, max) {
  const dx = Math.sin(a), dz = Math.cos(a); let best = 0;
  for (const p of parts) for (const t of p.tri) {
    const [A, B, C] = t.map((i) => p.v[i]);
    if ((A[1] - y) * (B[1] - y) > 0 && (A[1] - y) * (C[1] - y) > 0) continue;
    const e1 = V(B, A), e2 = V(C, A), px = -dz * e2[1], py = dz * e2[0] - dx * e2[2], pz = dx * e2[1];
    const det = e1[0] * px + e1[1] * py + e1[2] * pz; if (Math.abs(det) < 1e-10) continue;
    const tx = cx - A[0], ty = y - A[1], tz = cz - A[2], u = (tx * px + ty * py + tz * pz) / det; if (u < 0 || u > 1) continue;
    const qx = ty * e1[2] - tz * e1[1], qy = tz * e1[0] - tx * e1[2], qz = tx * e1[1] - ty * e1[0], v = (dx * qx + dz * qz) / det; if (v < 0 || u + v > 1) continue;
    const r = (e2[0] * qx + e2[1] * qy + e2[2] * qz) / det; if (r > best && r <= max) best = r;
  }
  return best;
}
// băng ôm sát: levels = [[y, lộ ra ngoài bề mặt]]; bán kính làm mượt theo góc để mép gọn; rise = sau gáy cao hơn trước bao nhiêu
function band(parts, cx, cz, levels, max, seg = 28, m = mesh(), rise = 0) {
  const up = (i) => (rise * (1 - Math.cos((i / seg) * Math.PI * 2))) / 2;
  const base = m.v.length;
  const rows = levels.map(([y, off]) => {
    let r = Array.from({ length: seg }, (_, i) => radius(parts, cx, y + up(i), cz, (i / seg) * Math.PI * 2, max));
    const mean = r.filter((x) => x).reduce((s, x) => s + x, 0) / (r.filter((x) => x).length || 1);
    r = r.map((x) => x || mean);
    for (let k = 0; k < 2; k++) r = r.map((x, i) => Math.max(x, (r[(i + seg - 1) % seg] + x * 2 + r[(i + 1) % seg]) / 4));
    return r.map((x, i) => [y + up(i), x + off]);
  });
  rows.forEach((row, j) => { for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2, [y, r] = row[i % seg];
    m.v.push([cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]); m.uv.push([i / seg, j / (rows.length - 1)]); } });
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < seg; i++) { const a = base + j * (seg + 1) + i, b = a + seg + 1; m.tri.push([a, a + 1, b + 1], [a, b + 1, b]); }
  return m;
}
// tấm phẳng từ danh sách điểm (quạt tam giác quanh điểm đầu)
function fan(pts, m = mesh()) {
  const base = m.v.length;
  pts.forEach((p, i) => { m.v.push(p); m.uv.push([i / pts.length, 0]); });
  for (let i = 1; i < pts.length - 1; i++) m.tri.push([base, base + i, base + i + 1]);
  return m;
}
// khuy tròn dẹt, hơi vồng, hướng ra theo pháp tuyến n
function disc(c, r, n = [0, 0, 1], m = mesh(), seg = 10, dome = 0.45) {
  const L = Math.hypot(...n), z = n.map((x) => x / L), up = Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]], xl = Math.hypot(...x); x.forEach((_, i) => (x[i] /= xl));
  const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]], base = m.v.length;
  m.v.push(c.map((v, k) => v + z[k] * r * dome)); m.uv.push([0.5, 0.5]);
  for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2; m.v.push(c.map((v, k) => v + (Math.cos(a) * x[k] + Math.sin(a) * y[k]) * r)); m.uv.push([0, 0]); }
  for (let i = 0; i < seg; i++) m.tri.push([base, base + 1 + i, base + 2 + i]);
  return m;
}
// làm mượt một vòng giá trị
const smoothRing = (v, n = 3, up = true) => {
  for (let k = 0; k < n; k++) v = v.map((x, i) => { const m = (v[(i + v.length - 1) % v.length] + x * 2 + v[(i + 1) % v.length]) / 4; return up ? Math.max(x, m) : m; });
  return v;
};
// cuộn vải quanh cổ: tiết diện bầu dục (w ngang, h đứng), chạy theo độ cao y0(a), ôm cổ
function roll(neck, cz, y0, w, h, seg = 36, side = 8, m = mesh()) {
  let r = Array.from({ length: seg }, (_, i) => { const a = (i / seg) * Math.PI * 2; return radius(neck, 0, y0(a), cz, a, 1.1) || 0.75; });
  r = smoothRing(r, 4);
  const base = m.v.length;
  for (let i = 0; i <= seg; i++) {
    const a = ((i % seg) / seg) * Math.PI * 2, R = r[i % seg] + w * 0.25;
    for (let k = 0; k <= side; k++) {
      const t = (k / side) * Math.PI * 2, rr = R + Math.cos(t) * w;
      const fold = Math.sin(i * 1.7 + k * 1.9) * 0.022 + Math.sin(i * 0.8 - k * 2.6) * 0.016;   // nếp nhăn của vải
      m.v.push([Math.sin(a) * (rr + fold), y0(a) + Math.sin(t) * h - Math.cos(t) * h * 0.55 + fold, cz + Math.cos(a) * (rr + fold)]);
      m.uv.push([i / seg, k / side]);
    }
  }
  for (let i = 0; i < seg; i++) for (let k = 0; k < side; k++) { const a = base + i * (side + 1) + k, b = a + side + 1; m.tri.push([a, b, b + 1], [a, b + 1, a + 1]); }
  return m;
}
// cắt tam giác theo mặt d(v) = 0, bỏ phía d > 0: mép cắt là đường trơn, không kéo đỉnh làm gấp mặt
function clip(p, d) {
  const val = p.v.map(d), cache = new Map(), out = [];
  const mix = (a, b) => {
    const key = Math.min(a, b) + '/' + Math.max(a, b); if (cache.has(key)) return cache.get(key);
    const t = val[a] / (val[a] - val[b]), lerp = (x, y) => x.map((q, k) => q + (y[k] - q) * t), n = p.v.length, w = new Map();
    p.v.push(lerp(p.v[a], p.v[b])); p.uv.push(lerp(p.uv[a], p.uv[b])); val.push(0);
    for (const [i, s] of [[a, 1 - t], [b, t]]) for (const [bone, x] of p.vw[i]) w.set(bone, (w.get(bone) || 0) + x * s);
    p.vw.push([...w]); if (p.src) p.src.push(1e6 + n);
    cache.set(key, n); return n;
  };
  for (const tri of p.tri) {
    const poly = [];
    for (let k = 0; k < 3; k++) { const a = tri[k], b = tri[(k + 1) % 3]; if (val[a] <= 0) poly.push(a); if ((val[a] <= 0) !== (val[b] <= 0)) poly.push(mix(a, b)); }
    for (let k = 2; k < poly.length; k++) out.push([poly[0], poly[k - 1], poly[k]]);
  }
  p.tri = out;
}
module.exports = { clip, roll, mesh, lathe, ball, tube, strap, surf, radius, band, fan, disc };
