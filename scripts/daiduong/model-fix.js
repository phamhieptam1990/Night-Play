// Xử lý thêm cho bản quét ảnh (hàng trăm nghìn tam giác): giảm tiếp qua đường vết nối UV + tính lại pháp tuyến mịn.
const prims = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).filter((p) => !p.getAttribute('JOINTS_0') && p.getIndices());
const UVW = 8;
const count = (doc) => prims(doc).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);

// simplify "Permissive" (gộp qua vết nối thuộc tính) + "Prune" (bỏ mảnh rời nhỏ), chia chỉ tiêu theo tỉ lệ tam giác
function permissiveSimplify(doc, S, maxTris) {
  const total = count(doc); if (total <= maxTris) return;
  const k = maxTris / total;
  for (const p of prims(doc)) {
    const ia = p.getIndices(), idx = Uint32Array.from(ia.getArray()), pos = p.getAttribute('POSITION').getArray();
    const target = Math.max(3, Math.floor((idx.length * k) / 3) * 3);
    const uv = p.getAttribute('TEXCOORD_0');   // có UV: tính cả UV vào sai số để ảnh không bị kéo lệch khi gộp qua vết nối
    const [out] = uv ? S.simplifyWithAttributes(idx, pos, 3, Float32Array.from(uv.getArray()), 2, [UVW, UVW], null, target, 1, ['Permissive', 'Prune'])
      : S.simplify(idx, pos, 3, target, 1, ['Permissive', 'Prune']);
    ia.setArray(out.length < 65535 * 3 ? Uint16Array.from(out) : out);
  }
}

// pháp tuyến mịn: cộng pháp tuyến mặt (theo diện tích) vào đỉnh trùng vị trí (kể cả hai bên vết nối UV)
function smoothNormals(doc) {
  for (const p of prims(doc)) {
    const pos = p.getAttribute('POSITION'), n = pos.getCount(), idx = p.getIndices().getArray(), P = pos.getArray(), key = new Map(), grp = new Uint32Array(n);
    for (let i = 0; i < n; i++) { const k = P[i * 3].toFixed(5) + ',' + P[i * 3 + 1].toFixed(5) + ',' + P[i * 3 + 2].toFixed(5); if (!key.has(k)) key.set(k, key.size); grp[i] = key.get(k); }
    const acc = new Float32Array(key.size * 3);
    for (let t = 0; t < idx.length; t += 3) {
      const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const j of [idx[t], idx[t + 1], idx[t + 2]]) { const g = grp[j] * 3; acc[g] += nx; acc[g + 1] += ny; acc[g + 2] += nz; }
    }
    const N = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const g = grp[i] * 3, l = Math.hypot(acc[g], acc[g + 1], acc[g + 2]) || 1; N[i * 3] = acc[g] / l; N[i * 3 + 1] = acc[g + 1] / l; N[i * 3 + 2] = acc[g + 2] / l; }
    const acr = p.getAttribute('NORMAL'); if (acr) acr.setArray(N);
  }
}
// Vá lỗ hở đáy sau khi bỏ bệ: nối mỗi cạnh biên (dưới yMax) về tâm vòng biên, tô màu tối (chân/đuôi chim)
function capHoles(doc, mesh, P, idx, ys, yMax) {
  const pos = (i) => P.getElement(i, []), key = (i) => pos(i).map((v) => v.toFixed(4)).join(), edges = new Map(), par = new Map();
  for (let t = 0; t < idx.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = idx[t + e], b = idx[t + (e + 1) % 3], ka = key(a), kb = key(b);
    if (edges.has(kb + '|' + ka)) edges.delete(kb + '|' + ka); else edges.set(ka + '|' + kb, [a, b, ka, kb]);
  }
  const low = [...edges.values()].filter(([a, b]) => ys[a] < yMax && ys[b] < yMax);
  const find = (k) => { while (par.has(k) && par.get(k) !== k) k = par.get(k); return k; };
  for (const [, , ka, kb] of low) { const x = find(ka), y = find(kb); par.set(x, y); par.set(y, y); }
  const loops = new Map(), out = [];
  for (const e of low) { const r = find(e[2]); if (!loops.has(r)) loops.set(r, []); loops.get(r).push(e); }
  for (const loop of loops.values()) {
    const c = [0, 1, 2].map((k) => loop.reduce((s, [a]) => s + pos(a)[k], 0) / loop.length);
    for (const [a, b] of loop) out.push(...pos(b), ...pos(a), ...c);
  }
  if (!out.length) return;
  const buf = doc.getRoot().listBuffers()[0], acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const mat = doc.createMaterial('cap').setBaseColorFactor([0.012, 0.012, 0.014, 1]).setRoughnessFactor(0.9).setMetallicFactor(0).setDoubleSided(true);
  mesh.addPrimitive(doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('VEC3', new Float32Array(out)))
    .setIndices(acc('SCALAR', Uint32Array.from({ length: out.length / 3 }, (_, i) => i))));
}
// Bản quét bảo tàng đứng trên bệ: bỏ tam giác nằm dưới frac chiều cao (bệ); sau đó weld/prune dọn đỉnh thừa
function cutBottom(doc, frac) {
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    const M = node.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const P = p.getAttribute('POSITION'), idx = p.getIndices(), I = idx.getArray(), ys = [], keep = [];
      for (let i = 0; i < P.getCount(); i++) { const a = P.getElement(i, []); ys.push(M[1] * a[0] + M[5] * a[1] + M[9] * a[2] + M[13]); }
      let lo = Infinity, hi = -Infinity; for (const y of ys) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      for (let i = 0; i < I.length; i += 3) if ((ys[I[i]] + ys[I[i + 1]] + ys[I[i + 2]]) / 3 >= lo + (hi - lo) * frac) keep.push(I[i], I[i + 1], I[i + 2]);
      idx.setArray(new I.constructor(keep));
      capHoles(doc, mesh, P, keep, ys, lo + (hi - lo) * frac * 1.8);
    }
  }
}
module.exports = { permissiveSimplify, smoothNormals, cutBottom };
