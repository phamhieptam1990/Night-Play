// Thay đuôi: cắt bỏ đuôi cũ của mô hình rồi dựng ống mới, thon đều theo một đường cong rủ xuống; màu lấy từ giữa đuôi cũ.
const { graph, geodesic } = require('./tail.js');
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map((x) => x * k);
const len = (a) => Math.hypot(...a), norm = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Catmull-Rom qua các điểm, rồi lấy lại mẫu cách đều
function curve(ctrl, n) {
  const P = [ctrl[0], ...ctrl, ctrl[ctrl.length - 1]], fine = [];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 16; k++) {
    const t = k / 16;
    fine.push([0, 1, 2].map((j) => 0.5 * (2 * P[i][j] + (P[i + 1][j] - P[i - 1][j]) * t + (2 * P[i - 1][j] - 5 * P[i][j] + 4 * P[i + 1][j] - P[i + 2][j]) * t * t
      + (3 * P[i][j] - P[i - 1][j] - 3 * P[i + 1][j] + P[i + 2][j]) * t * t * t)));
  }
  fine.push(ctrl[ctrl.length - 1]);
  const arc = [0]; for (let i = 1; i < fine.length; i++) arc.push(arc[i - 1] + len(sub(fine[i], fine[i - 1])));
  const L = arc[arc.length - 1];
  return Array.from({ length: n + 1 }, (_, k) => {
    const s = (L * k) / n; let i = 1; while (i < fine.length - 1 && arc[i] < s) i++;
    return add(fine[i - 1], mul(sub(fine[i], fine[i - 1]), (s - arc[i - 1]) / (arc[i] - arc[i - 1] || 1)));
  });
}

// snap: kết quả snapshot() chụp trước khi cắt (được nối thêm phần ống). root: điểm gốc trong mông; isTail(điểm). tip/length: chóp và độ dài đuôi cũ; path(gốc) -> các điểm mới
      // snap: kết quả snapshot() chụp trước khi cắt (được nối thêm phần ống). root: điểm gốc trong mông; isTail(điểm). tip/length: chóp và độ dài đuôi cũ; path(gốc) -> các điểm mới;
// radius(u 0..1): bán kính dọc đuôi. Trả về { feet: y thấp nhất của phần thân (không tính đuôi), base }.
function replaceTail(doc, snap, { tip, length, path, radius, root, isTail }) {
  const g = graph(doc);
  let start = 0, bd = 1e9;
  g.pos.forEach((q, i) => { const x = len(sub(q, tip)); if (x < bd) { bd = x; start = i; } });
  const d = geodesic(g, start, length * 1.08), ring = g.pos.filter((_, i) => d[i] > length - 0.1 && d[i] <= length + 0.02);
  const base = root || mul(ring.reduce(add, [0, 0, 0]), 1 / ring.length);
  console.log(' gốc đuôi', base.map((x) => +x.toFixed(2)).join());
  // cắt: chắc chắn là đuôi khi còn xa gốc; sát gốc thì chỉ cắt điểm mà isTail nhận (giữ nguyên mông)
  const gone = (i) => d[i] < length - 0.4 || (d[i] < length && (!isTail || isTail(g.pos[i])));
  let feet = 1e9; g.pos.forEach((q, i) => { if (!(d[i] <= length)) feet = Math.min(feet, q[1]); });
  let mid = 0, md = 1e9; g.pos.forEach((_, i) => { const x = Math.abs(d[i] - length / 2); if (x < md) { md = x; mid = i; } });
  let src = null;   // đỉnh giữa đuôi cũ: nguồn màu cho ống
  for (const { p, map } of g.refs) {
    const i = map.indexOf(mid), s = snap.find((x) => x.p === p);
    if (i >= 0 && s && !src) src = { s, i, o: [...s.p0.subarray(i * 3, i * 3 + 3)] };
    const I = p.getIndices(), keep = [];
    for (let k = 0; k < I.getCount(); k += 3) {
      const t = [0, 1, 2].map((j) => I.getScalar(k + j));
      if (!t.every((v) => gone(map[v]))) keep.push(...t);
    }
    p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(keep)).setBuffer(doc.getRoot().listBuffers()[0]));
  }
  const N = 64, S = 20, axis = curve(path(base), N), pos = [], p0 = [], col = [], idx = [];
  const six = src.s.col.subarray(src.i * 6, src.i * 6 + 6);
  const push = (q, off, along) => { pos.push(...q); p0.push(...add(add(src.o, off), [0, (along % 0.05) - 0.025, 0])); col.push(...six); };
  let side = null;
  for (let i = 0; i <= N; i++) {
    const t = norm(sub(axis[Math.min(N, i + 1)], axis[Math.max(0, i - 1)]));
    side = norm(side ? sub(side, mul(t, side.reduce((a, x, k) => a + x * t[k], 0))) : cross(t, [0.3, 0.2, 0.93]));
    const up = cross(t, side), r = radius(i / N);
    for (let k = 0; k < S; k++) {
      const a = (k / S) * Math.PI * 2, off = add(mul(side, Math.cos(a) * r), mul(up, Math.sin(a) * r));
      push(add(axis[i], off), off, i * 0.03);
    }
    if (i) for (let k = 0; k < S; k++) {
      const a = (i - 1) * S + k, b = (i - 1) * S + ((k + 1) % S), c = a + S, e = b + S;
      idx.push(a, b, c, b, e, c);
    }
  }
  const cap = pos.length / 3, end = norm(sub(axis[N], axis[N - 1]));
  push(add(axis[N], mul(end, radius(1) * 1.4)), [0, 0, 0], N * 0.03);
  for (let k = 0; k < S; k++) idx.push(N * S + k, N * S + ((k + 1) % S), cap);
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(doc.getRoot().listBuffers()[0]);
  const tube = doc.createPrimitive().setAttribute('POSITION', acc('VEC3', new Float32Array(pos))).setIndices(acc('SCALAR', new Uint32Array(idx)));
  snap.push({ p: tube, p0: new Float32Array(p0), col: Uint8Array.from(col), mat: src.s.mat });
  return { feet, base };
}
module.exports = { replaceTail };
