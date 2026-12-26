// Nướng lại mô hình: lưới thấp sạch (hàn theo vị trí, không đường nối UV) + atlas mỗi tam giác một ô, màu lấy từ đỉnh gần nhất của lưới gốc
// rồi đi qua colorFn(vị trí gốc, màu gốc, độ chi tiết, màu mờ, pháp tuyến). Cần TT_TOOLS.
const { req, prims, texOf, lum } = require('./lib.js');
const sharp = req('sharp'), { MeshoptSimplifier } = req('meshoptimizer');

// đỉnh gốc: vị trí trước khi nắn + màu (nét + mờ)
async function snapshot(doc) {
  const out = [], cache = new Map();
  for (const p of prims(doc)) {
    const mat = p.getMaterial(), t = mat.getBaseColorTexture();
    if (t && !cache.has(t)) cache.set(t, [await texOf(p), await texOf(p, 5)]);
    const [img, soft] = t ? cache.get(t) : [null, null], P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0');
    const n = P.getCount(), p0 = new Float32Array(n * 3), col = new Uint8Array(n * 6), v = [0, 0, 0], u = [0, 0], f = mat.getBaseColorFactor();
    for (let i = 0; i < n; i++) {
      p0.set(P.getElement(i, v), i * 3);
      for (const [k, im] of [img, soft].entries()) {
        let c = [f[0] * 255, f[1] * 255, f[2] * 255];
        if (im && U) {
          U.getElement(i, u);
          const x = Math.min(im.w - 1, Math.floor((u[0] - Math.floor(u[0])) * im.w)), y = Math.min(im.h - 1, Math.floor((u[1] - Math.floor(u[1])) * im.h)), o = (y * im.w + x) * 4;
          c = [im.data[o], im.data[o + 1], im.data[o + 2]];
        }
        col.set(c, i * 6 + k * 3);
      }
    }
    out.push({ p, p0, col, mat: mat.getName() });
  }
  return out;
}

async function bake(doc, snap, colorFn, { tris = 19500, size = 1024, rough = 0.95 } = {}) {
  await MeshoptSimplifier.ready;
  const ids = new Map(), pos = [], idx = [], cloud = [];
  for (const { p, p0, col, mat } of snap) {
    const P = p.getAttribute('POSITION'), I = p.getIndices(), map = new Int32Array(P.getCount()), v = [0, 0, 0];
    for (let i = 0; i < P.getCount(); i++) {
      P.getElement(i, v); const key = v.map((x) => Math.round(x * 3000)).join();
      if (!ids.has(key)) {
        ids.set(key, pos.length / 3); pos.push(...v);
        cloud.push({ q: [...v], o: [p0[i * 3], p0[i * 3 + 1], p0[i * 3 + 2]], c: col.subarray(i * 6, i * 6 + 6), mat });
      }
      map[i] = ids.get(key);
    }
    for (let i = 0; i < I.getCount(); i += 3) {
      const [a, b, c] = [0, 1, 2].map((j) => map[I.getScalar(i + j)]);
      if (a !== b && b !== c && a !== c) idx.push(a, b, c);
    }
  }
  let ind = new Uint32Array(idx);
  const fpos = new Float32Array(pos);
  for (const err of [0.004, 0.01, 0.03, 0.08]) if (ind.length > tris * 3) ind = MeshoptSimplifier.simplify(ind, fpos, 3, tris * 3, err)[0];
  if (ind.length > tris * 3) ind = MeshoptSimplifier.simplifySloppy(ind, fpos, 3, null, tris * 3, 0.02)[0];
  const lo = [0, 1, 2].map((k) => cloud.reduce((m, c) => Math.min(m, c.q[k]), 1e9)), hi = [0, 1, 2].map((k) => cloud.reduce((m, c) => Math.max(m, c.q[k]), -1e9));
  const G = Math.max(...[0, 1, 2].map((k) => hi[k] - lo[k])) / 160, grid = new Map();
  const cell = (q) => q.map((x, k) => Math.floor((x - lo[k]) / G));
  for (const c of cloud) { const k = cell(c.q).join(); (grid.get(k) || grid.set(k, []).get(k)).push(c); }
  const near = (q) => {
    const [a, b, c] = cell(q); let best = null, bd = 1e9;
    for (let r = 1; r <= 6 && !best; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        for (const s of grid.get((a + i) + ',' + (b + j) + ',' + (c + k)) || []) {
          const d = (s.q[0] - q[0]) ** 2 + (s.q[1] - q[1]) ** 2 + (s.q[2] - q[2]) ** 2; if (d < bd) { bd = d; best = s; }
        }
      }
    }
    return best || cloud[0];
  };
  // pháp tuyến mượt
  const nrm = new Float32Array(pos.length);
  const at = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let t = 0; t < ind.length; t += 3) {
    const [a, b, c] = [ind[t], ind[t + 1], ind[t + 2]].map(at), u = b.map((x, k) => x - a[k]), v = c.map((x, k) => x - a[k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) nrm[ind[t + j] * 3 + k] += n[k];
  }
  // thứ tự tam giác theo mã Morton để ô cạnh nhau trên atlas cũng gần nhau trên thân (mipmap không lẫn màu xa)
  const n = ind.length / 3, code = (t) => {
    const c = [0, 1, 2].map((k) => Math.floor(((pos[ind[t * 3] * 3 + k] - lo[k]) / (hi[k] - lo[k] + 1e-9)) * 255));
    let m = 0; for (let bit = 7; bit >= 0; bit--) for (let k = 0; k < 3; k++) m = m * 2 + ((c[k] >> bit) & 1);
    return m;
  };
  const order = Array.from({ length: n }, (_, t) => [code(t), t]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const per = Math.ceil(Math.sqrt(Math.ceil(n / 2))), S = Math.floor(size / per), img = Buffer.alloc(size * size * 3, 128);
  const morton2 = (i) => { let x = 0, y = 0; for (let b = 0; b < 12; b++) { x |= ((i >> (2 * b)) & 1) << b; y |= ((i >> (2 * b + 1)) & 1) << b; } return [x, y]; };
  const slots = []; for (let i = 0; slots.length < Math.ceil(n / 2); i++) { const [x, y] = morton2(i); if (x < per && y < per) slots.push([x, y]); }
  const V = [], N = [], T = [];
  for (let s = 0; s < n; s++) {
    const t = order[s], [cx, cy] = slots[s >> 1], upper = s & 1, x0 = cx * S, y0 = cy * S, a = 0.8, b = S - 1.8;
    const uv = upper ? [[S - a, S - a], [S - b, S - a], [S - a, S - b]] : [[a, a], [b, a], [a, b]], ids3 = [ind[t * 3], ind[t * 3 + 1], ind[t * 3 + 2]];
    for (let j = 0; j < 3; j++) {
      const i = ids3[j], l = Math.hypot(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]) || 1;
      V.push(...at(i)); N.push(nrm[i * 3] / l, nrm[i * 3 + 1] / l, nrm[i * 3 + 2] / l); T.push((x0 + uv[j][0]) / size, (y0 + uv[j][1]) / size);
    }
    const P3 = ids3.map(at);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (upper ? x + y < S - 1 : x + y >= S) continue;
      const u = upper ? S - a - (x + 0.5) : x + 0.5 - a, v = upper ? S - a - (y + 0.5) : y + 0.5 - a, d = b - a;
      let l1 = u / d, l2 = v / d; l1 = Math.max(-0.1, l1); l2 = Math.max(-0.1, l2);
      const q = [0, 1, 2].map((k) => P3[0][k] * (1 - l1 - l2) + P3[1][k] * l1 + P3[2][k] * l2), c = near(q);
      const orig = [c.c[0], c.c[1], c.c[2]], soft = [c.c[3], c.c[4], c.c[5]], op = q.map((x2, k) => c.o[k] + x2 - c.q[k]);
      const nn = [0, 1, 2].map((k) => nrm[ids3[0] * 3 + k] * (1 - l1 - l2) + nrm[ids3[1] * 3 + k] * l1 + nrm[ids3[2] * 3 + k] * l2), ln = Math.hypot(...nn) || 1;
      const col = colorFn(op, orig, Math.max(0.55, Math.min(1.5, (lum(orig) + 6) / (lum(soft) + 6))), soft, nn.map((x2) => x2 / ln)) || orig, o = ((y0 + y) * size + x0 + x) * 3;
      for (let k = 0; k < 3; k++) img[o + k] = Math.max(0, Math.min(255, Math.round(col[k])));
    }
  }
  const root = doc.getRoot(), buf = root.listBuffers()[0];
  for (const m of root.listMeshes()) m.dispose();
  for (const nd of root.listNodes()) nd.dispose();
  for (const m of root.listMaterials()) m.dispose();
  for (const t of root.listTextures()) t.dispose();
  const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
  const png = await sharp(img, { raw: { width: size, height: size, channels: 3 } }).png().toBuffer();
  const tex = doc.createTexture('long').setImage(new Uint8Array(png)).setMimeType('image/png');
  const mat = doc.createMaterial('long').setBaseColorTexture(tex).setMetallicFactor(0).setRoughnessFactor(rough);
  const prim = doc.createPrimitive().setMaterial(mat).setAttribute('POSITION', acc('VEC3', new Float32Array(V))).setAttribute('NORMAL', acc('VEC3', new Float32Array(N)))
    .setAttribute('TEXCOORD_0', acc('VEC2', new Float32Array(T))).setIndices(acc('SCALAR', Uint32Array.from({ length: V.length / 3 }, (_, i) => i)));
  root.listScenes()[0].addChild(doc.createNode('model').setMesh(doc.createMesh('model').addPrimitive(prim)));
}
module.exports = { snapshot, bake };
