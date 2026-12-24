// Sửa lỗi nhìn thấy ở mô hình đã tải (chạy sau build-models.js): TT_TOOLS=<node_modules> node scripts/rungxanh/fix-models.js
//  - tu-can-toco: bỏ vỏ viền trắng (làm sáng chói quanh thân) và thanh sô-cô-la có nhãn chữ kẹp ở chân
//  - vet-do-ara: bỏ vật liệu "unlit" (bóng như nhựa), thêm pháp tuyến, vẽ vảy lông và dịu màu
// Tệp đã sửa mang asset.extras.rxFixed nên chạy lại không sửa hai lần.
const fs = require('fs'), path = require('path');
const { req, fn, noise } = require('./derive/lib.js');
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), sharp = req('sharp');
const { MeshoptDecoder, MeshoptEncoder } = req('meshoptimizer');
const DIR = path.join(__dirname, '..', '..', 'landing', 'rung-xanh', 'models');

// vảy lông trong không gian UV: hàng so le, mép dưới mỗi vảy tối hơn, thêm sọc dọc mảnh
async function feathers(tex) {
  const { data, info } = await sharp(Buffer.from(tex.getImage())).resize(1024, 1024).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    const o = (y * info.width + x) * 4, row = Math.floor(y / 20), u = ((x + (row % 2) * 6 + noise([x, y, 0], 0.05) * 7) % 12 + 12) % 12 / 12 - 0.5;
    const v = (y % 20) / 20, edge = v - (1 - u * u * 2.2) * 0.85;
    const k = 0.97 + (edge > 0 ? -0.09 : 0.05 * v) + (Math.abs(u) < 0.07 ? 0.05 : 0) + noise([x * 3, y * 0.4, 1], 0.12) * 0.07 + noise([x, y, 2], 0.012) * 0.1;
    const l = data[o] * 0.3 + data[o + 1] * 0.59 + data[o + 2] * 0.11;
    for (let c = 0; c < 3; c++) data[o + c] = Math.max(0, Math.min(255, (l + (data[o + c] - l) * 0.9) * k));
  }
  tex.setImage(await sharp(data, { raw: info }).webp({ quality: 82 }).toBuffer()).setMimeType('image/webp');
}

// pháp tuyến mượt: cộng pháp tuyến mặt theo vị trí đỉnh (mô hình gốc không có)
function smoothNormals(doc, p) {
  const P = p.getAttribute('POSITION'), I = p.getIndices(), sum = new Map(), a = [], b = [], c = [];
  const key = (i) => P.getElement(i, []).join();
  for (let i = 0; i < I.getCount(); i += 3) {
    const t = [I.getScalar(i), I.getScalar(i + 1), I.getScalar(i + 2)];
    P.getElement(t[0], a); P.getElement(t[1], b); P.getElement(t[2], c);
    const u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => c[k] - a[k]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    for (const j of t) sum.set(key(j), (sum.get(key(j)) || [0, 0, 0]).map((x, k) => x + n[k]));
  }
  const out = new Float32Array(P.getCount() * 3);
  for (let i = 0; i < P.getCount(); i++) { const n = sum.get(key(i)) || [0, 1, 0], l = Math.hypot(...n) || 1; out.set(n.map((x) => x / l), i * 3); }
  p.setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(out).setBuffer(doc.getRoot().listBuffers()[0]));
}

const FIX = {
  'tu-can-toco': async (doc) => {
    for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
      const mat = p.getMaterial();
      if (mat && ['mat_a266641e', 'mat_bdb0a8c3'].includes(mat.getName())) p.dispose();
    }
    await doc.transform(fn.prune());
  },
  'vet-do-ara': async (doc) => {
    for (const x of doc.getRoot().listExtensionsUsed()) if (x.extensionName === 'KHR_materials_unlit') x.dispose();
    for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) smoothNormals(doc, p);
    for (const m of doc.getRoot().listMaterials()) { m.setAlphaMode('MASK').setAlphaCutoff(0.5).setRoughnessFactor(0.92).setMetallicFactor(0); await feathers(m.getBaseColorTexture()); }
  },
};

(async () => {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const mj = path.join(DIR, 'models.json'), list = JSON.parse(fs.readFileSync(mj, 'utf8'));
  for (const [id, apply] of Object.entries(FIX)) {
    const file = path.join(DIR, id + '.glb'), doc = await io.read(file), asset = doc.getRoot().getAsset();
    doc.setLogger({ debug() {}, info() {}, warn() {}, error() {} });
    if (!asset.extras?.rxFixed) {
      await apply(doc); asset.extras = { ...asset.extras, rxFixed: true };
      await io.write(file, doc);
    }
    const rec = list.find((r) => r.speciesId === id);
    rec.tris = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((s, p) => s + p.getIndices().getCount() / 3, 0);
    rec.sizeKB = Math.round(fs.statSync(file).size / 1024); rec.modified = true;
    if (!/modified/.test(rec.attribution)) rec.attribution += ' (đã chỉnh sửa / modified)';
    console.log('ok', id, rec.tris, 'tam giác', rec.sizeKB, 'KB');
  }
  fs.writeFileSync(mj, JSON.stringify(list, null, 1) + (fs.readFileSync(mj, 'utf8').endsWith('\n') ? '\n' : ''));
})();
