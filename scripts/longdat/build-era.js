// Mô hình "sống lại" cho cảnh Dựng lại và con dơi (CC BY), tối ưu vào landing/long-dat/models/song-*.glb + data/era-models.json.
// Chạy: TT_TOOLS=<node_modules gltf-transform, meshoptimizer, sharp> ERA_DL=<thư mục chứa ld-dl-<key>/x/scene.gltf> node scripts/longdat/build-era.js [key…]
// Tải gói trước bằng Sketchfab API (token ~/.config/sketchfab/token); giấy phép được đọc lại từ API công khai ở bước này.
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions');
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const ROOT = path.join(__dirname, '..', '..', 'landing', 'long-dat'), MJ = path.join(ROOT, 'data', 'era-models.json');
const OK = { cc0: 'CC0', by: 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };
const PICKS = require('./era-picks.js');

async function optimize(inFile, outFile, p) {
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(inFile);
  await doc.transform(fn.metalRough(), fn.dedup(), fn.prune(), fn.weld());
  for (const m of doc.getRoot().listMaterials()) m.setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null).setEmissiveTexture(null)
    .setMetallicFactor(0).setRoughnessFactor(0.85).setEmissiveFactor([0, 0, 0]);
  const tris = () => doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, q) => a + (q.getIndices() ? q.getIndices().getCount() / 3 : 0), 0), 0);
  for (const error of [0.01, 0.04, 0.15, 0.6]) {
    if (tris() <= p.tris) break;
    await doc.transform(fn.simplify({ simplifier: MeshoptSimplifier, ratio: p.tris / tris(), error, lockBorder: false }));
  }
  for (const a of doc.getRoot().listAnimations()) {   // chỉ giữ các hoạt ảnh cần
    if (!p.clips || !p.clips.test(a.getName())) { a.listChannels().forEach((c) => c.dispose()); a.listSamplers().forEach((x) => x.dispose()); a.dispose(); }
  }
  await doc.transform(fn.resample(), fn.prune(), fn.textureCompress({ encoder: req('sharp'), targetFormat: 'webp', resize: [p.tex || 512, p.tex || 512], quality: 78 }),
    fn.meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(outFile, doc);
  return { tris: Math.round(tris()), sizeKB: Math.round(fs.statSync(outFile).size / 1024), animations: doc.getRoot().listAnimations().map((a) => a.getName()) };
}

(async () => {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  const prev = fs.existsSync(MJ) ? JSON.parse(fs.readFileSync(MJ, 'utf8')) : [], res = [];
  const only = process.argv.slice(2);
  for (const p of PICKS.filter((x) => !only.length || only.includes(x.key))) {
    const m = await (await fetch('https://api.sketchfab.com/v3/models/' + p.uid)).json();
    const lic = OK[m.license && m.license.slug];
    if (!lic) { console.error('x', p.key, 'giấy phép không hợp lệ'); continue; }
    const out = path.join(ROOT, 'models', `song-${p.key}.glb`);
    const o = await optimize(path.join(process.env.ERA_DL, 'ld-dl-' + p.key, 'x', 'scene.gltf'), out, p);
    res.push({ key: p.key, file: `song-${p.key}.glb`, speciesId: p.speciesId, forward: p.fwd, ...o, ...(p.note ? { note: p.note } : {}), author: m.user.displayName, license: lic,
      url: m.viewerUrl, title: m.name, attribution: `"${m.name}" by ${m.user.displayName} (${m.viewerUrl}) is licensed under ${lic}` });
    console.log('ok', p.key, o.tris, o.sizeKB + 'KB', o.animations.length);
  }
  const all = [...prev.filter((x) => !res.some((r) => r.key === x.key)), ...res].filter((x) => PICKS.some((p) => p.key === x.key));
  fs.writeFileSync(MJ, JSON.stringify(all.sort((a, b) => a.key.localeCompare(b.key)), null, 1));
})();
