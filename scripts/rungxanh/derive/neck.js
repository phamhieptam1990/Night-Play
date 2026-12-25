// Cò trắng: mô hình gốc ghép cổ từ hai ống, chỗ gập lòi một vòng gờ. Bỏ đoạn cổ đó, thay bằng một ống cổ chữ S liền mạch.
const { prims } = require('./lib.js');
const K = Math.SQRT1_2;
// đường tâm cổ trong mặt phẳng dọc thân: [u (tới trước), y, bán kính]; thân hướng chéo (-x, +z), lệch bên W
const PATH = [[0.046, 0.438, 0.022], [0.056, 0.462, 0.0205], [0.048, 0.488, 0.0185], [0.026, 0.503, 0.0175],
  [0.005, 0.518, 0.0175], [-0.002, 0.536, 0.0178], [0.008, 0.553, 0.0185], [0.034, 0.566, 0.0195]];
const W = -0.046;
const spline = (a, b, c, d, t) => a.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t));

async function neck(doc) {
  const p = prims(doc)[0], P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices();
  const pos = [], nor = [], uv = [], idx = [], old = [], q = [];
  for (let i = 0; i < P.getCount(); i++) { pos.push(...P.getElement(i, q)); nor.push(...N.getElement(i, q)); uv.push(...U.getElement(i, [])); }
  let skin = null, near = 1e9;
  for (let i = 0; i < I.getCount(); i += 3) {
    const t = [0, 1, 2].map((j) => I.getScalar(i + j)), c = [0, 1, 2].map((k) => (pos[t[0] * 3 + k] + pos[t[1] * 3 + k] + pos[t[2] * 3 + k]) / 3);
    const u = (c[2] - c[0]) * K, head = u > 0.022 && c[1] > 0.541;
    if (c[1] > 0.479 && !head) {
      const d = Math.hypot(u - 0.056, c[1] - 0.485); if (d < near) { near = d; skin = t[0]; }
      old.push(t); continue;
    }
    idx.push(...t);
  }
  const su = [uv[skin * 2], uv[skin * 2 + 1]], SEG = 6, SIDE = 16, rings = [];
  const at = (i) => PATH[Math.max(0, Math.min(PATH.length - 1, i))];
  for (let i = 0; i < PATH.length - 1; i++) for (let s = 0; s < SEG; s++) rings.push(spline(at(i - 1), at(i), at(i + 1), at(i + 2), s / SEG));
  rings.push(PATH[PATH.length - 1]);
  const first = pos.length / 3, lat = [K, 0, K];   // trục ngang (lệch bên) của thân
  rings.forEach(([u, y, r], j) => {
    const a = rings[Math.max(0, j - 1)], b = rings[Math.min(rings.length - 1, j + 1)], du = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(du, dy);
    const up = [(dy / l) * K, du / l, (-dy / l) * K];   // vuông góc đường tâm, trong mặt phẳng dọc: (-dy, du) theo (u, y)
    const centre = [(W - u) * K, y, (W + u) * K];
    for (let k = 0; k <= SIDE; k++) {
      const t = (k / SIDE) * Math.PI * 2, n = [0, 1, 2].map((m) => Math.cos(t) * up[m] + Math.sin(t) * lat[m]);
      pos.push(...centre.map((v, m) => v + n[m] * r)); nor.push(...n); uv.push(...su);
    }
  });
  const v = (i) => pos.slice(i * 3, i * 3 + 3);
  for (let j = 0; j < rings.length - 1; j++) for (let k = 0; k < SIDE; k++) {
    const a = first + j * (SIDE + 1) + k, b = a + SIDE + 1;
    for (const t of [[a, a + 1, b], [b, a + 1, b + 1]]) {   // chiều tam giác theo pháp tuyến
      const [x, y, z] = t.map(v), e = y.map((c, m) => c - x[m]), f = z.map((c, m) => c - x[m]);
      const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      if (n.reduce((s, c, m) => s + c * nor[t[0] * 3 + m], 0) < 0) [t[1], t[2]] = [t[2], t[1]];
      idx.push(...t);
    }
  }
  const buf = doc.getRoot().listBuffers()[0], acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  for (const s of p.listSemantics()) if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(s)) p.setAttribute(s, null);
  p.setAttribute('POSITION', acc('VEC3', new Float32Array(pos))).setAttribute('NORMAL', acc('VEC3', new Float32Array(nor)))
    .setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(uv))).setIndices(acc('SCALAR', new Uint32Array(idx)));
}
module.exports = { neck };
