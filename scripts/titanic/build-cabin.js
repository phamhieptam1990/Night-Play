// Giảm mô hình "Titanic Titanicpart 22 1st Class Cabin" (mega1912, CC-BY-4.0) ở models/_candidates/cabin1/ thành models/cabin-b52.glb (~100k tam giác, màu đỉnh giữ nguyên).
// Chạy: TT_TOOLS=<thư mục có node_modules: @gltf-transform/{core,extensions,functions}, meshoptimizer> node scripts/titanic/build-cabin.js [tỉ-lệ=0.25]
const path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), fn = req('@gltf-transform/functions');
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const M = path.join(__dirname, '..', '..', 'landing', 'titanic', 'models');
(async () => {
  await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready, MeshoptDecoder.ready]);
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(path.join(M, '_candidates', 'cabin1', 'scene.gltf')), ratio = +process.argv[2] || 0.25;
  await doc.transform(fn.flatten(), fn.dedup());
  let before = 0, after = 0, middle = 0;
  for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) {
    const pos = p.getAttribute('POSITION'), col = p.getAttribute('COLOR_0'), nor = p.getAttribute('NORMAL');
    let idx = p.getIndices().getArray(); idx = new Uint32Array(idx); before += idx.length / 3;
    // bỏ mặt sàn (thảm hoa vẽ bằng màu đỉnh, simplify làm vỡ): tam giác thấp (z cục bộ < 7) hướng lên; sàn thay bằng thảm texture ở tt-int-cabin-b52.js
    const pa = pos.getArray(), nz = nor.getArray(), keep = [];
    for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2]; if (pa[a * 3 + 2] < 8 && pa[b * 3 + 2] < 8 && pa[c * 3 + 2] < 8 && Math.abs(nz[a * 3 + 2]) > 0.15 && Math.abs(nz[b * 3 + 2]) > 0.15 && Math.abs(nz[c * 3 + 2]) > 0.15) continue; keep.push(a, b, c); }
    idx = new Uint32Array(keep); 
    // thuộc tính: pháp tuyến (3) + màu đỉnh (3) ghép chung, trọng số để giữ hoa văn thảm và đường góc tường
    const n = pos.getCount(), at = new Float32Array(n * 6), ca = col.getArray(), na = nor.getArray(), cs = col.getComponentType() === 5126 ? 1 : 1 / 255;
    for (let i = 0; i < n; i++) { at.set([na[i * 3], na[i * 3 + 1], na[i * 3 + 2]], i * 6); at.set([ca[i * col.getElementSize()] * cs, ca[i * col.getElementSize() + 1] * cs, ca[i * col.getElementSize() + 2] * cs], i * 6 + 3); }
    const target = Math.max(300, Math.floor(idx.length * ratio / 3) * 3); middle += idx.length / 3;
    const [out] = MeshoptSimplifier.simplifyWithAttributes(idx, pos.getArray(), 3, at, 6, [0.6, 0.6, 0.6, 3, 3, 3], null, target, 0.02, []);
    after += out.length / 3; p.getIndices().setArray(out);
  }
  await doc.transform(fn.prune(), fn.quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeColor: 8 }), fn.meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  doc.createExtension(ext.EXTMeshoptCompression).setRequired(true);
  await io.write(path.join(M, 'cabin-b52.glb'), doc);
  console.log('tam giác', before, '-> sau bỏ sàn', middle, '->', after);
})();
