// Đồ dùng chung cho các phép nắn B3: tô bóng, nắn đỉnh, bỏ mảnh, pháp tuyến hàn theo vị trí, thêm lưới mới.
const { prims, noise } = require('./lib.js');
const shade = (c, d, p, f = 90, k = 0.55) => { const g = 1 + 0.08 * noise(p, f); return c.map((v) => v * (1 - k + k * d) * g); };
// f(vị trí, chỉ số đỉnh, chỉ số lưới) → vị trí mới
const warp = (doc, f) => { prims(doc).forEach((pr, n) => { const P = pr.getAttribute('POSITION'), q = [0, 0, 0];
  for (let i = 0; i < P.getCount(); i++) { P.getElement(i, q); P.setElement(i, f(q, i, n)); } }); };
const drop = (doc, name) => { for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) if (p.getMaterial().getName() === name) p.dispose(); };
// pháp tuyến trơn hàn theo vị trí (không tách ở đường nối UV); trả hàm (lưới, đỉnh) → pháp tuyến
function normals(doc, res) {
  const key = (v) => v.map((x) => Math.round(x * res * 20)).join(), sum = new Map(), list = prims(doc);
  for (const pr of list) {
    const P = pr.getAttribute('POSITION'), I = pr.getIndices();
    for (let t = 0; t < I.getCount(); t += 3) {
      const [a, b, c] = [0, 1, 2].map((j) => P.getElement(I.getScalar(t + j), []));
      const u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const q of [a, b, c]) { const k = key(q), s = sum.get(k) || sum.set(k, [0, 0, 0]).get(k); for (let j = 0; j < 3; j++) s[j] += n[j]; }
    }
  }
  const keys = list.map((pr) => { const P = pr.getAttribute('POSITION'); return Array.from({ length: P.getCount() }, (_, i) => key(P.getElement(i, []))); });
  return (n, i) => { const s = sum.get(keys[n][i]) || [0, 0, 0], l = Math.hypot(...s) || 1; return s.map((x) => x / l); };
}
// lưới mới (pháp tuyến tự tính); colors = màu đỉnh (tuyến tính) hoặc color = một màu sRGB
function addMesh(doc, name, V, I, { colors, color, rough = 0.8 }) {
  const root = doc.getRoot(), buf = root.listBuffers()[0], N = new Float32Array(V.length);
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => [0, 1, 2].map((k) => V[I[t + j] * 3 + k]));
    const u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) N[I[t + j] * 3 + k] += n[k];
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; for (let k = 0; k < 3; k++) N[i + k] /= l; }
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const f = color ? color.map((v) => Math.pow(v / 255, 2.2)) : [1, 1, 1];
  const mat = doc.createMaterial(name).setBaseColorFactor([...f, 1]).setMetallicFactor(0).setRoughnessFactor(rough).setDoubleSided(true);
  const prim = doc.createPrimitive().setMaterial(mat).setIndices(acc('SCALAR', Uint32Array.from(I)))
    .setAttribute('POSITION', acc('VEC3', new Float32Array(V))).setAttribute('NORMAL', acc('VEC3', N));
  if (colors) prim.setAttribute('COLOR_0', acc('VEC3', new Float32Array(colors)));
  root.listScenes()[0].addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
}
module.exports = { shade, warp, drop, normals, addMesh };
