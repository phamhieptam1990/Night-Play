// Cắt từ models/bridge.glb (đã có cả 3 cụm: cabin lái x≈81, la bàn x≈12, cầu đuôi x≈-120) chỉ cụm cabin lái (x>75) → models/bridge-helm.glb, đỉnh đã ở toạ độ tàu.
// Chạy (Node >= 20): TT_TOOLS=<thư mục node_modules gltf-transform + meshoptimizer> node scripts/titanic/build-bridge-helm.js
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), fn = req('@gltf-transform/functions');
const { MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const M = path.join(__dirname, '..', '..', 'landing', 'titanic', 'models');
(async () => {
  await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(path.join(M, 'bridge.glb')); await doc.transform(fn.dequantize());
  let tri = 0;
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    const s = node.getScale(), t = node.getTranslation();
    for (const p of mesh.listPrimitives()) {
      const pos = p.getAttribute('POSITION'), a = pos.getArray(), idx = p.getIndices().getArray(), keep = [];
      for (let i = 0; i < a.length; i += 3) { a[i] = a[i] * s[0] + t[0]; a[i + 1] = a[i + 1] * s[1] + t[1]; a[i + 2] = a[i + 2] * s[2] + t[2]; }
      for (let i = 0; i < idx.length; i += 3) { const cx = (a[idx[i] * 3] + a[idx[i + 1] * 3] + a[idx[i + 2] * 3]) / 3; if (cx > 75) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
      p.getIndices().setArray(new Uint32Array(keep)); pos.setArray(a); tri += keep.length / 3;
    }
    node.setScale([1, 1, 1]); node.setTranslation([0, 0, 0]);
  }
  await doc.transform(fn.prune(), fn.quantize({ quantizePosition: 16 }), fn.meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  await io.write(path.join(M, 'bridge-helm.glb'), doc); console.log('tam giác', tri);
})();
