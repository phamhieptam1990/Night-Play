// Công cụ "dựng từ mô hình họ gần": gộp lưới, giảm sơ bộ, cắt phần thừa, hàm màu/nhiễu. Cần TT_TOOLS.
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions'), sharp = req('sharp');
const { MeshoptSimplifier, MeshoptDecoder, MeshoptEncoder } = req('meshoptimizer');

const io = () => new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

// Đọc, đưa mọi đỉnh về toạ độ thế giới (flatten + transformMesh), hàn đỉnh. maxTris: giảm sơ bộ cho bản quét hàng triệu tam giác.
async function load(file, maxTris = 0) {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  const r = io(), doc = await r.read(file);
  doc.setLogger({ debug() {}, info() {}, warn() {}, error() {} });
  await doc.transform(fn.dedup(), fn.flatten());
  for (const n of doc.getRoot().listNodes()) {
    const m = n.getMesh(); if (!m || n.getSkin()) continue;
    fn.transformMesh(m, n.getWorldMatrix()); n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }
  await doc.transform(fn.join(), fn.weld());
  const tris = prims(doc).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
  if (maxTris && tris > maxTris) await doc.transform(fn.simplify({ simplifier: MeshoptSimplifier, ratio: maxTris / tris, error: 0.01 }), fn.prune());
  return { doc, io: r };
}
const prims = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());

function bounds(doc) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], v = [0, 0, 0];
  for (const p of prims(doc)) {
    const P = p.getAttribute('POSITION'), I = p.getIndices();
    for (let i = 0; i < I.getCount(); i++) { P.getElement(I.getScalar(i), v); for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], v[k]); mx[k] = Math.max(mx[k], v[k]); } }
  }
  return { mn, mx };
}

// Bỏ tam giác mà drop(tâm, màu trung bình, prim) trả true (cắt bệ, đá)
async function cut(doc, drop) {
  for (const p of prims(doc)) {
    const P = p.getAttribute('POSITION'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices(), img = await texOf(p), keep = [], v = [0, 0, 0], u = [0, 0];
    for (let i = 0; i < I.getCount(); i += 3) {
      const t = [I.getScalar(i), I.getScalar(i + 1), I.getScalar(i + 2)], c = [0, 0, 0], col = [0, 0, 0];
      for (const j of t) {
        P.getElement(j, v); for (let k = 0; k < 3; k++) c[k] += v[k] / 3;
        if (img && U) { U.getElement(j, u); const s = sample(img, u[0], u[1]); for (let k = 0; k < 3; k++) col[k] += s[k] / 3; }
      }
      if (!drop(c, col, p)) keep.push(...t);
    }
    p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(keep)).setBuffer(doc.getRoot().listBuffers()[0]));
  }
  await doc.transform(fn.prune());
}

async function texOf(p, blur = 0) {
  const t = p.getMaterial() && p.getMaterial().getBaseColorTexture();
  if (!t) return null;
  let im = sharp(Buffer.from(t.getImage()));
  if (blur) im = im.blur(blur);
  const { data, info } = await im.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, tex: t };
}
const sample = (img, u, v) => {
  const x = Math.min(img.w - 1, Math.floor((u - Math.floor(u)) * img.w)), y = Math.min(img.h - 1, Math.floor((v - Math.floor(v)) * img.h)), o = (y * img.w + x) * 4;
  return [img.data[o], img.data[o + 1], img.data[o + 2]];
};

// nhiễu giá trị 3D (mép mảng lông răng cưa, không thẳng như kẻ)
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function noise(p, f) {
  const x = p[0] * f, y = p[1] * f, z = p[2] * f, ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), s = (t) => t * t * (3 - 2 * t);
  const fx = s(x - ix), fy = s(y - iy), fz = s(z - iz), L = (a, b, t) => a + (b - a) * t;
  const h = (i, j, k) => hash(ix + i, iy + j, iz + k);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), fx), L(h(0, 1, 0), h(1, 1, 0), fx), fy), L(L(h(0, 0, 1), h(1, 0, 1), fx), L(h(0, 1, 1), h(1, 1, 1), fx), fy), fz) * 2 - 1;
}
const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
const mix = (a, b, t) => { const k = Math.max(0, Math.min(1, t)); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k); };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

module.exports = { req, fn, load, prims, bounds, cut, texOf, noise, lum, mix, smooth };
