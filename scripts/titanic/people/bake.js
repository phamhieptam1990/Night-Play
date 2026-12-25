// Nướng khối sáng tối vào ảnh bề mặt: AO theo đỉnh (lưới voxel + tia), rồi vẽ từng điểm ảnh theo vị trí 3D (painters).
const CELL = 0.07;
function voxels(parts) {
  const set = new Set(), key = (x, y, z) => (Math.round(x / CELL) + 512) * 1048576 + (Math.round(y / CELL) + 512) * 1024 + Math.round(z / CELL) + 512;
  for (const p of parts) {
    if (p.noOcclude) continue;
    for (const t of p.tri) {
      const [a, b, c] = t.map((i) => p.v[i]);
      const len = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]));
      const n = Math.max(1, Math.ceil(len / (CELL * 0.8)));
      for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
        const u = i / n, v = j / n, w = 1 - u - v;
        set.add(key(a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v));
      }
    }
  }
  return (x, y, z) => set.has(key(x, y, z));
}
// pháp tuyến mịn theo đỉnh gốc (hoặc vị trí)
function normals(p) {
  const key = (i) => (p.src ? p.src[i] : p.v[i].map((x) => Math.round(x * 2000)).join()), sum = new Map();
  for (const t of p.tri) {
    const [a, b, c] = t.map((i) => p.v[i]), u = [0, 1, 2].map((k) => b[k] - a[k]), w = [0, 1, 2].map((k) => c[k] - a[k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (const i of t) { const k = key(i), s = sum.get(k) || [0, 0, 0]; sum.set(k, s.map((x, j) => x + n[j])); }
  }
  return p.v.map((_, i) => { const n = sum.get(key(i)) || [0, 0, 1], L = Math.hypot(...n) || 1; return n.map((x) => x / L); });
}
const DIRS = Array.from({ length: 40 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 40, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
function occlusion(parts) {
  const hit = voxels(parts);
  for (const p of parts) {
    if (p.slot === 'solid') continue;
    p.n = normals(p);
    p.ao = p.v.map((v, i) => {
      const n = p.n[i]; let occ = 0, tot = 0;
      for (const d of DIRS) {
        const dot = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; if (dot < 0.25) continue;
        tot += dot;
        for (let t = 0.12; t < 1.1; t += CELL) if (hit(v[0] + n[0] * 0.1 + d[0] * t, v[1] + n[1] * 0.1 + d[1] * t, v[2] + n[2] * 0.1 + d[2] * t)) { occ += dot * (1 - t / 1.25); break; }
      }
      return 1 - (tot ? occ / tot : 0);
    });
  }
}
// tô từng điểm ảnh của phần p lên ảnh atlas thô (RGBA size×size)
function paintPart(raw, size, p) {
  const owner = new Uint8Array(size * size), col = [0, 0, 0];
  for (const tol of [0, -0.12]) for (const t of p.tri) {
    const q = t.map((i) => [p.uv[i][0] * size, p.uv[i][1] * size]);
    const det = (q[1][1] - q[2][1]) * (q[0][0] - q[2][0]) + (q[2][0] - q[1][0]) * (q[0][1] - q[2][1]); if (Math.abs(det) < 1e-9) continue;
    const pad = tol ? 2 : 0;
    const x0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[0]))) - pad), x1 = Math.min(size - 1, Math.ceil(Math.max(...q.map((v) => v[0]))) + pad);
    const y0 = Math.max(0, Math.floor(Math.min(...q.map((v) => v[1]))) - pad), y1 = Math.min(size - 1, Math.ceil(Math.max(...q.map((v) => v[1]))) + pad);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (owner[y * size + x]) continue;
      const px = x + 0.5, py = y + 0.5;
      const u = ((q[1][1] - q[2][1]) * (px - q[2][0]) + (q[2][0] - q[1][0]) * (py - q[2][1])) / det;
      const v = ((q[2][1] - q[0][1]) * (px - q[2][0]) + (q[0][0] - q[2][0]) * (py - q[2][1])) / det, w = 1 - u - v;
      if (u < tol || v < tol || w < tol) continue;
      owner[y * size + x] = 1;
      const mix = (arr, k) => arr[t[0]][k] * u + arr[t[1]][k] * v + arr[t[2]][k] * w;
      const at = (y * size + x) * 4; col[0] = raw[at]; col[1] = raw[at + 1]; col[2] = raw[at + 2];
      const ao = p.ao[t[0]] * u + p.ao[t[1]] * v + p.ao[t[2]] * w;
      const g = { x: mix(p.v, 0), y: mix(p.v, 1), z: mix(p.v, 2), nx: mix(p.n, 0), ny: mix(p.n, 1), nz: mix(p.n, 2), ao };
      for (const f of p.layers) f(col, g);
      raw[at] = Math.max(0, Math.min(255, col[0])); raw[at + 1] = Math.max(0, Math.min(255, col[1])); raw[at + 2] = Math.max(0, Math.min(255, col[2]));
    }
  }
}
module.exports = { occlusion, paintPart, normals };
