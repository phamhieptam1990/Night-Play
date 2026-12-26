// Chỉnh hình đầu (đơn vị dm): mí mắt hạ bớt cho mắt khỏi trừng + độ sụp khi chớp, khoé miệng bớt cau, khối tóc và ria dính sát mặt.
const { clamp, step, table } = require('./util');
const { normals } = require('./bake');
function landmarks(head, eyes, J) {
  const top = Math.max(...head.v.map((v) => v[1])), side = eyes.v.filter((v) => v[0] > 0);
  const mid = (a) => (Math.min(...side.map((v) => v[a])) + Math.max(...side.map((v) => v[a]))) / 2;
  const eyeX = mid(0), eyeY = mid(1), eyeZ = mid(2);
  let tip = [0, 0, -9]; for (const v of head.v) if (Math.abs(v[0]) < 0.12 && v[1] < eyeY - 0.15 && v[1] > eyeY - 0.7 && v[2] > tip[2]) tip = v;
  const knee = J('calf_l')[1], neck = J('neck_01'), shoulder = J('upperarm_l'), waist = J('spine_01')[1] + 0.35, hip = J('thigh_l')[1];
  return { top, eyeX, eyeY, eyeZ, noseY: tip[1], noseZ: tip[2], mouthY: tip[1] - 0.305, chinY: tip[1] - 0.73, neckY: neck[1], shX: shoulder[0], shY: shoulder[1], waist, hip, knee };
}
const EYE_DROP = 0.017, BLINK = 0.028;   // khép mắt do vạt mí ở facebits.js lo, mí thật chỉ nhích nhẹ
// đường chân tóc theo góc quanh đầu (0 = giữa trán, π = gáy): độ cao so với mắt
const HAIRLINE = {
  man: [[0, 0.8], [0.55, 0.7], [0.85, 0.42], [1.02, -0.1], [1.17, -0.14], [1.28, 0.24], [1.75, 0.2], [2.05, -0.3], [2.5, -0.62], [3.15, -0.68]],
  woman: [[0, 0.66], [0.55, 0.56], [0.9, 0.26], [1.15, -0.12], [1.7, -0.22], [2.2, -0.62], [3.15, -0.78]]
};
function hairMask(L, kind) {
  const keys = HAIRLINE[kind];
  return (x, y, z, jitter = 0, soft = 0.06) => {
    const th = Math.atan2(Math.abs(x), z - (L.eyeZ - 0.9));
    if (kind === 'man' && Math.abs(x) > 0.75 && y < L.eyeY + 0.22 && y > L.eyeY - 0.62 && z > L.eyeZ - 1.25 && z < L.eyeZ - 0.55) return 0;
    return step(-soft, soft, y - (L.eyeY + table(keys, th)) + jitter);
  };
}
function shapeHead(head, L, spec, hat) {
  const n = normals(head), kind = spec.female ? 'woman' : 'man', mask = hairMask(L, kind), keys = HAIRLINE[kind];
  const brim = hat ? L.top - 0.45 : 1e9;
  head.blink = head.v.map(() => 0);
  head.v = head.v.map((v, i) => {
    let [x, y, z] = v;
    // mí trên
    const dx = (Math.abs(x) - L.eyeX) / 0.22;
    if (z > L.eyeZ - 0.02 && Math.abs(dx) < 1 && y > L.eyeY + 0.005 && y < L.eyeY + 0.21) {
      const w = (1 - dx * dx) * (1 - step(0.075, 0.2, y - L.eyeY));
      y -= EYE_DROP * w; z += EYE_DROP * 0.25 * w; head.blink[i] = BLINK * w;
    }
    // khoé miệng nhếch nhẹ
    const d = Math.hypot(Math.abs(x) - 0.26, y - L.mouthY);
    if (z > L.noseZ - 0.6 && d < 0.17) y += 0.024 * (1 - step(0, 0.17, d));
    // khối tóc: phồng theo pháp tuyến, mép mỏng dần về da
    const m = mask(x, y, z);
    if (m > 0) {
      const th = Math.atan2(Math.abs(x), z - (L.eyeZ - 0.9)), depth = step(0, spec.female ? 0.4 : 0.3, y - (L.eyeY + table(keys, th)));
      let t = spec.female ? 0.1 + 0.16 * step(0.3, 1.2, th) : 0.035 + 0.04 * step(L.eyeY + 0.5, L.top, y);
      t *= 1 - step(brim, brim + 0.25, y) * 0.9;
      const k = t * depth; x += n[i][0] * k; y += n[i][1] * k; z += n[i][2] * k;
    }
    return [x, y, z];
  });
}
// làm mượt vai: trung bình hoá trọng số xương và vị trí quanh khớp vai (tránh gồ góc khi hạ tay)
function smoothShoulders(p, L) {
  const id = (i) => (p.src ? p.src[i] : i), adj = new Map(), first = new Map(), edges = new Map(), border = new Set();
  p.v.forEach((_, i) => { if (!first.has(id(i))) first.set(id(i), i); });
  for (const t of p.tri) for (let k = 0; k < 3; k++) for (let j = 1; j < 3; j++) { const a = id(t[k]); if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(id(t[(k + j) % 3])); }
  // đỉnh nằm trên mép áo (cạnh chỉ thuộc một tam giác) giữ nguyên chỗ để mép không răng cưa
  for (const t of p.tri) for (let k = 0; k < 3; k++) { const e = [id(t[k]), id(t[(k + 1) % 3])].sort((a, b) => a - b).join(); edges.set(e, (edges.get(e) || 0) + 1); }
  for (const [e, n] of edges) if (n === 1) e.split(',').forEach((a) => border.add(+a));
  const near = (i) => { const v = p.v[i]; return 1 - step(0.6, 1.7, Math.hypot(Math.abs(v[0]) - L.shX, v[1] - L.shY, v[2])); };
  const run = (get, set, k) => {
    const next = new Map();
    for (const [a, i] of first) {
      const w = near(i) * k, ns = adj.get(a); if (w <= 0 || !ns) continue;
      next.set(a, set(get(i), [...ns].map((b) => get(first.get(b))), w));
    }
    return next;
  };
  for (let it = 0; it < 4; it++) {
    const vw = run((i) => p.vw[i], (self, others, w) => {
      const acc = new Map();
      for (const [b, x] of self) acc.set(b, (acc.get(b) || 0) + x * (1 - w * 0.7));
      for (const o of others) { const sum = o.reduce((s, x) => s + x[1], 0) || 1; for (const [b, x] of o) acc.set(b, (acc.get(b) || 0) + (x / sum) * ((w * 0.7) / others.length)); }
      return [...acc];
    }, 1);
    p.vw = p.vw.map((x, i) => vw.get(id(i)) || x);
    for (const k of [0.5, -0.52]) {
      const pos = run((i) => p.v[i], (self, others, w) => self.map((x, a) => x + (others.reduce((s, o) => s + o[a], 0) / others.length - x) * w), k);
      p.v = p.v.map((x, i) => (!border.has(id(i)) && pos.get(id(i))) || x);
    }
  }
  // nới nhẹ quanh vai để da bên trong không ló ra
  const n = normals(p);
  p.v = p.v.map((v, i) => { const k = near(i) * 0.05; return v.map((x, a) => x + n[i][a] * k); });
}
// độ cao đường cổ áo quanh trục cổ (trước thấp, sau cao)
const neckTop = (L, x, dz, front, back) => L.chinY + front + (back - front) * step(0.4, 2.3, Math.abs(Math.atan2(x, dz)));
// đường cổ áo gọn: mọi đỉnh áo quanh cổ cao hơn đường cổ (trước thấp, sau cao) được ép xuống đúng đường đó và nới khỏi cổ
function neckline(p, L, neckZ, front, back) {
  p.v = p.v.map(([x, y, z]) => {
    const dz = z - neckZ, r = Math.hypot(x, dz); if (r > 1.45 || r < 0.05 || y < L.chinY - 1.6) return [x, y, z];
    const top = neckTop(L, x, dz, front, back);
    const k = 0.09 * step(top - 0.6, top - 0.15, y) * (1 - step(0.9, 1.4, r));
    return [x + (x / r) * k, Math.min(y, top), z + (dz / r) * k];
  });
}
// nếp dọc váy: đẩy gấu ra/vào theo góc (lớp vẽ dùng cùng pha để tô bóng)
const pleat = (x, z, cz) => { const a = Math.atan2(x, z - cz); return Math.sin(a * 13 + Math.sin(a * 5) * 1.4); };
function pleats(p, L) {
  const hem = Math.min(...p.v.map((v) => v[1])), cz = p.v.reduce((s, v) => s + v[2], 0) / p.v.length;
  p.v = p.v.map(([x, y, z]) => {
    const h = clamp((L.waist - y) / (L.waist - hem)), r = Math.hypot(x, z - cz) || 1, k = 1 + (0.13 * Math.pow(h, 1.3) * pleat(x, z, cz)) / r;
    return [x * k, y, cz + (z - cz) * k];
  });
  return { cz, hem };
}
module.exports = { landmarks, shapeHead, hairMask, smoothShoulders, neckline, neckTop, pleats, pleat };
