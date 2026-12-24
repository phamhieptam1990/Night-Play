// Cắt bệ trưng bày khỏi bản quét tiêu bản (lửng): bỏ tam giác dưới mặt bệ (y < y1) và mảnh màu đá trong dải mỏng y1..y2 (chân đen được giữ lại).
// Dùng trong build-models.js (picks.cutBase = [y1, y2], tính theo phần chiều cao thật của mô hình) hoặc chạy lẻ: TT_TOOLS=… node scripts/longdat/cut-base.js <vào.glb> <ra.glb> y1 y2
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));

// bỏ mảnh vụn rời (vệt bóng còn sót của bệ): gom tam giác theo đỉnh trùng vị trí, giữ mảng >= min tam giác
function dropCrumbs(q, keep, min) {
  const pos = q.getAttribute('POSITION'), ids = new Map(), par = [], p = [0, 0, 0], of = new Map();
  const find = (a) => (par[a] === a ? a : (par[a] = find(par[a])));
  const id = (i) => {
    if (of.has(i)) return of.get(i);
    const key = pos.getElement(i, p).map((v) => v.toFixed(4)).join();
    if (!ids.has(key)) ids.set(key, par.push(par.length) - 1);
    of.set(i, ids.get(key));
    return ids.get(key);
  };
  for (let t = 0; t < keep.length; t += 3) {
    const a = find(id(keep[t]));
    for (const j of [1, 2]) par[find(id(keep[t + j]))] = a;
  }
  const n = {};
  for (let t = 0; t < keep.length; t += 3) n[find(id(keep[t]))] = (n[find(id(keep[t]))] || 0) + 1;
  let w = 0;
  for (let t = 0; t < keep.length; t += 3) if (n[find(id(keep[t]))] >= min) for (let j = 0; j < 3; j++) keep[w++] = keep[t + j];
  keep.length = w;
}

async function cutBase(doc, [f1, f2]) {
  const sharp = req('sharp'), fn = req('@gltf-transform/functions');
  const prims = [];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (mesh) for (const q of mesh.listPrimitives()) prims.push([q, node.getWorldMatrix()]);
  }
  const world = (m, p) => m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
  let lo = Infinity, hi = -Infinity;
  const data = prims.map(([q, m]) => {
    const pos = q.getAttribute('POSITION'), ys = [], p = [0, 0, 0];
    for (let i = 0; i < pos.getCount(); i++) {
      const y = world(m, pos.getElement(i, p));
      ys.push(y);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
    return ys;
  });
  const y1 = lo + (hi - lo) * f1, y2 = lo + (hi - lo) * f2;
  for (let k = 0; k < prims.length; k++) {
    const q = prims[k][0], ys = data[k], uv = q.getAttribute('TEXCOORD_0'), tex = q.getMaterial().getBaseColorTexture(), idx = q.getIndices();
    const { data: px, info } = await sharp(Buffer.from(tex.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const lum = (u, v) => {
      const x = Math.min(info.width - 1, Math.max(0, Math.round((u - Math.floor(u)) * info.width))), y = Math.min(info.height - 1, Math.max(0, Math.round((v - Math.floor(v)) * info.height)));
      const o = (y * info.width + x) * 3;
      return px[o] * 0.3 + px[o + 1] * 0.59 + px[o + 2] * 0.11;
    };
    const keep = [], t = [0, 0];
    for (let i = 0; i < idx.getCount(); i += 3) {
      const v = [idx.getScalar(i), idx.getScalar(i + 1), idx.getScalar(i + 2)], y = (ys[v[0]] + ys[v[1]] + ys[v[2]]) / 3;
      if (y < y1) continue;
      if (y < y2) {
        let u = 0, w = 0;
        for (const j of v) {
          uv.getElement(j, t);
          u += t[0] / 3;
          w += t[1] / 3;
        }
        if (lum(u, w) > 62) continue;
      }
      keep.push(...v);
    }
    dropCrumbs(q, keep, 250);
    q.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(keep)).setBuffer(doc.getRoot().listBuffers()[0]));
  }
  await doc.transform(fn.prune());
}
module.exports = { cutBase };

if (require.main === module) {
  (async () => {
    const [inFile, outFile, a, b] = process.argv.slice(2);
    const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), fn = req('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
    await MeshoptDecoder.ready;
    await MeshoptEncoder.ready;
    const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
    const doc = await io.read(inFile);
    await cutBase(doc, [+a, +b]);
    await doc.transform(fn.meshopt({ encoder: MeshoptEncoder, level: 'high' }));
    await io.write(outFile, doc);
  })();
}
