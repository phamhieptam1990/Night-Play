// Vá lỗ thủng trên lưới (vòng mép hở nhỏ): hàn đỉnh theo vị trí, nối các cạnh chỉ thuộc một tam giác thành vòng rồi bịt bằng quạt tam giác.
const { req, prims } = require('./lib.js');

function loops(p, grid = 5000) {
  const P = p.getAttribute('POSITION'), I = p.getIndices(), id = new Map(), vid = [], rep = [], pos = [], v = [0, 0, 0];
  for (let i = 0; i < P.getCount(); i++) {
    P.getElement(i, v); const k = v.map((x) => Math.round(x * grid)).join();
    if (!id.has(k)) { id.set(k, rep.length); rep.push(i); pos.push([...v]); }
    vid[i] = id.get(k);
  }
  const half = new Map(), und = new Map();
  for (let i = 0; i < I.getCount(); i += 3) {
    const t = [0, 1, 2].map((j) => vid[I.getScalar(i + j)]);
    for (let j = 0; j < 3; j++) {
      const a = t[j], b = t[(j + 1) % 3]; if (a === b) continue;
      const k = a < b ? a + '_' + b : b + '_' + a; und.set(k, (und.get(k) || 0) + 1); half.set(k, a + '_' + b);
    }
  }
  const next = new Map(), link = (a, b) => (next.get(a) || next.set(a, new Set()).get(a)).add(b);
  for (const [k, n] of und) if (n % 2 === 1) { const [a, b] = k.split('_').map(Number); link(a, b); link(b, a); }
  const out = [], take = (a, b) => { next.get(a).delete(b); next.get(b).delete(a); };
  for (const start of [...next.keys()]) {
    while (next.get(start).size) {
      const chain = [start]; let cur = start, closed = false;
      for (let n = 0; n < 2000 && next.get(cur).size; n++) {
        const to = [...next.get(cur)][0]; take(cur, to); cur = to;
        const at = chain.indexOf(cur);
        if (at >= 0) { if (at === 0) { closed = true; break; } chain.length = at + 1; continue; }
        chain.push(cur);
      }
      if (chain.length < 3) continue;
      // chiều bịt: ngược với tam giác kề cạnh đầu
      const k = chain[0] < chain[1] ? chain[0] + '_' + chain[1] : chain[1] + '_' + chain[0];
      if (half.get(k) === chain[0] + '_' + chain[1]) chain.reverse();
      out.push({ idx: chain.map((c) => rep[c]), pts: chain.map((c) => pos[c]), closed });
    }
  }
  return out;
}

// maxR: chỉ bịt vòng có bán kính nhỏ hơn (toạ độ mô hình), để không bịt mép thật (cánh, tai)
function fillHoles(doc, maxR, where = () => true) {
  let n = 0;
  for (const p of prims(doc)) {
    const add = [], I = p.getIndices();
    for (const l of loops(p)) {
      const c = [0, 1, 2].map((k) => l.pts.reduce((a, q) => a + q[k], 0) / l.pts.length);
      if (!l.closed || Math.max(...l.pts.map((q) => Math.hypot(...q.map((x, k) => x - c[k])))) > maxR || !where(c)) continue;
      for (let i = 1; i < l.idx.length - 1; i++) add.push(l.idx[0], l.idx[i], l.idx[i + 1]);
      n++;
    }
    const all = new Uint32Array(I.getCount() + add.length);
    for (let i = 0; i < I.getCount(); i++) all[i] = I.getScalar(i);
    all.set(add, I.getCount());
    p.setIndices(doc.createAccessor().setType('SCALAR').setArray(all).setBuffer(doc.getRoot().listBuffers()[0]));
  }
  return n;
}
// Tam giác quay ngược so với pháp tuyến đỉnh (lỗi giảm lưới, lưới hai mặt nhìn thành ô tối): lật lại.
function fixWinding(doc) {
  let n = 0;
  for (const p of prims(doc)) {
    const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), I = p.getIndices(), a = Uint32Array.from({ length: I.getCount() }, (_, i) => I.getScalar(i));
    for (let i = 0; i < a.length; i += 3) {
      const [x, y, z] = [0, 1, 2].map((j) => P.getElement(a[i + j], [])), e = y.map((v, k) => v - x[k]), f = z.map((v, k) => v - x[k]);
      const face = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
      const dot = [0, 1, 2].reduce((s, j) => s + N.getElement(a[i + j], []).reduce((t, v, k) => t + v * face[k], 0), 0);
      if (dot < 0) { [a[i + 1], a[i + 2]] = [a[i + 2], a[i + 1]]; n++; }
    }
    p.setIndices(doc.createAccessor().setType('SCALAR').setArray(a).setBuffer(doc.getRoot().listBuffers()[0]));
  }
  return n;
}
module.exports = { loops, fillHoles, fixWinding };
