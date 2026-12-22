// Dựng bộ glb nhẹ của RMS Titanic từ mô hình "RMS Titanic [remastered]" (Horizon, CC-BY-4.0) đặt ở landing/titanic/models/_candidates/remastered/.
// Chạy:  TT_TOOLS=<thư mục có node_modules: @gltf-transform/{core,functions,extensions}, meshoptimizer, sharp> node scripts/titanic/build-models.js [tên-tệp…]
// (Node >= 20). Ra: landing/titanic/models/{hull-far,hull-near,boats-near,rig-near,bridge}.glb + ship-meta.json. Trung gian: models/_work/ (đã gitignore).
const fs = require('fs'), path = require('path');
const L = require('./model-lib.js'), { fn, core } = L;
const ROOT = path.join(__dirname, '..', '..', 'landing', 'titanic', 'models');
const SRC = path.join(ROOT, '_candidates', 'remastered', 'scene.gltf');
const SCALE = 269.1 / 57.47, Y_WATER = -2.6, Z_MID = 5.26;                       // mô hình dài 57,47 đơn vị = 269,1 m (số đo facts.json)
const KEEP_TEX = { 'wooden_deck_planks_baseColor.png': 'wood', 'black-hull_baseColor.png': 'black', 'Material.001_baseColor.png': 'canvas' };

// ngân sách tam giác theo lớp cho từng tệp ra
const OUT = {
  'hull-far': { prune: true, flat: ['canvas'], tex: 512, q: 80, b: { text: 300, funnel: 9000, paint: 42000, window: 15000, wood: 4000, boat: 12000, steel: 1500, misc: 2500 } },
  'hull-near': { tex: 1024, q: 82, b: { text: 2500, funnel: 40000, paint: 210000, window: 45000, rim: 30000, wood: 20000, misc: 6000 } },
  'boats-near': { tex: 1024, q: 82, b: { boat: 95000 } },
  'rig-near': { tex: 512, q: 80, b: { rig: 45000, steel: 25000 } },
  bridge: { tex: 512, q: 80, b: { instr: 45000 } }
};
const BORDER = new Set();                                                          // (không khoá mép: chữ/chi tiết rời cần được gộp)

function fixMaterials(doc, o) {
  const root = doc.getRoot();
  for (const m of root.listMaterials()) {
    const n = m.getName(), c = L.CLASS[n] || 'misc';
    ['KHR_materials_transmission', 'KHR_materials_specular'].forEach((e) => { const x = m.getExtension(e); if (x) x.dispose(); });
    m.setNormalTexture(null); m.setMetallicRoughnessTexture(null); m.setOcclusionTexture(null);
    const bt = m.getBaseColorTexture();
    if (bt && (!KEEP_TEX[bt.getURI().split('/').pop()] || (o.flat || []).includes(KEEP_TEX[bt.getURI().split('/').pop()]))) m.setBaseColorTexture(null);   // cờ tín hiệu/ensign: bỏ ảnh, dùng màu trung bình (đặt ở bước trước)
    if (n === 'yellow_hull' || n === 'funnel_buff' || n === 'text_gold') m.setBaseColorFactor([0.70, 0.38, 0.10, 1]);             // vàng nhạt kiểu ống khói Titanic (buff)
    if (n === 'Material.001' && (o.flat || []).includes('canvas')) m.setBaseColorFactor([0.62, 0.58, 0.5, 1]);
    if (c === 'paint') { m.setMetallicFactor(0.08); m.setRoughnessFactor(0.55); }
    else if (c === 'steel' || c === 'rig') { m.setMetallicFactor(0.15); m.setRoughnessFactor(0.8); }
    else if (c === 'window') { m.setAlphaMode('OPAQUE'); m.setBaseColorFactor([0.012, 0.018, 0.03, 1]); m.setMetallicFactor(0.2); m.setRoughnessFactor(0.12); }
    else if (c === 'wood') { m.setMetallicFactor(0); m.setRoughnessFactor(0.85); }
    else if (c === 'boat') { m.setMetallicFactor(0); m.setRoughnessFactor(0.9); }
    else if (c === 'instr') { m.setMetallicFactor(Math.min(0.5, m.getMetallicFactor())); }
    else m.setMetallicFactor(Math.min(0.2, m.getMetallicFactor()));
    if (n === 'Binnacle_Glass') m.setAlphaMode('BLEND');
    if (m.getAlphaMode() === 'BLEND' && c !== 'instr') m.setAlphaMode('OPAQUE');
    m.setDoubleSided(c === 'wood' || c === 'misc' ? true : m.getDoubleSided());
  }
}
async function averageFlatColors(doc, cfg) {                                          // vật liệu có ảnh sẽ bị bỏ → nhân màu trung bình vào baseColorFactor
  for (const m of doc.getRoot().listMaterials()) {
    const bt = m.getBaseColorTexture(); if (!bt) continue;
    const key = KEEP_TEX[bt.getURI().split('/').pop()]; if (key && !(cfg.flat || []).includes(key)) continue;   // far: vải bạt xuồng dùng màu phẳng (đỡ vỡ UV khi gộp mạnh)
    const [r, g, b] = (await L.meanColor(bt.getImage())).map(L.srgb2lin), f = m.getBaseColorFactor();
    m.setBaseColorFactor([f[0] * r, f[1] * g, f[2] * b, f[3]]);
  }
}
// vật liệu của 4 ống khói (nút "funnel_N") tách thành lớp riêng để giữ chi tiết (mũ đen, đai) khi simplify
function splitFunnels(doc) {
  const sc = doc.getRoot().listScenes()[0], cache = {};
  sc.traverse((n) => {
    if (/^Text_\d+$/.test(n.getName())) {                                       // chữ "TITANIC" ở mũi: ~300k tam giác rời nhau, tách riêng để xử lý riêng
      n.traverse((c) => { const m = c.getMesh(); if (!m) return; m.listPrimitives().forEach((p) => { const mat = p.getMaterial(); cache.text_gold = cache.text_gold || mat.clone().setName('text_gold'); p.setMaterial(cache.text_gold); }); });
      return;
    }
    if (!/^funnel(_\d+|\.\d+_\d+)$/.test(n.getName())) return;
    n.traverse((c) => { const m = c.getMesh(); if (!m) return; m.listPrimitives().forEach((p) => {
      const mat = p.getMaterial(), nn = mat && mat.getName(), to = nn === 'yellow_hull' ? 'funnel_buff' : nn === 'funnel_black' ? 'funnel_cap' : null;
      if (!to) return; cache[to] = cache[to] || mat.clone().setName(to); p.setMaterial(cache[to]);
    }); });
  });
}
async function build(name, cfg, meta) {
  const t0 = Date.now(), { doc, io } = await L.loadDoc(SRC), root = doc.getRoot();
  await averageFlatColors(doc, cfg);
  const wood = root.listMaterials().find((m) => m.getName() === 'wooden_deck_planks'), poli = root.listMaterials().find((m) => m.getName().startsWith('Poliigon'));
  for (const mesh of root.listMeshes()) for (const p of mesh.listPrimitives()) if (p.getMaterial() === poli) p.setMaterial(wood);   // gỗ Poliigon (trả phí) → ván boong của chính mô hình
  if (poli) { poli.dispose(); }
  splitFunnels(doc);
  L.wrapScene(doc, SCALE, Y_WATER, Z_MID);
  await doc.transform(fn.flatten());
  for (const n of root.listNodes()) {
    const m = n.getMesh(); if (!m) continue;
    for (const p of m.listPrimitives()) if (!(L.classOf(p.getMaterial()) in cfg.b)) p.dispose();       // bỏ lớp không thuộc tệp này
    if (!m.listPrimitives().length) { m.dispose(); n.dispose(); continue; }
    fn.transformMesh(m, n.getMatrix()); n.setMatrix([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  }
  fixMaterials(doc, cfg);
  await doc.transform(fn.join({ keepMeshes: false, keepNamed: false }), fn.weld({ tolerance: 0.0005 }));
  await L.MeshoptSimplifier.ready;
  const prims = []; root.listMeshes().forEach((m) => m.listPrimitives().forEach((p) => prims.push(p)));
  const byClass = {}; prims.forEach((p) => { const c = L.classOf(p.getMaterial()); (byClass[c] = byClass[c] || []).push(p); });
  const report = {};
  for (const c of ['window', 'rim']) (byClass[c] || []).forEach((p) => L.frontFilter(p));
  for (const [c, list] of Object.entries(byClass)) {
    const w = list.map((p) => Math.pow(L.triCount(p), 0.7)), sw = w.reduce((a, b) => a + b, 0);
    list.forEach((p, i) => {
      const tgt = Math.max(40, (cfg.b[c] * w[i]) / sw), before = L.triCount(p), mat = p.getMaterial().getName();
      const hard = c === 'paint' || c === 'funnel' || c === 'wood';
      const got = L.simplifyTo(p, tgt, { border: BORDER.has(c), nw: hard ? 1.2 : 0.4, noSloppy: hard, prune: !!cfg.prune && hard }); const r = (report[mat] = report[mat] || [0, 0]); r[0] += Math.round(before); r[1] += Math.round(got);
    });
  }
  await doc.transform(fn.dedup(), fn.prune(), fn.weld({ tolerance: 0 }));
  await doc.transform(fn.textureCompress({ encoder: L.sharp, targetFormat: 'webp', resize: [cfg.tex, cfg.tex], quality: cfg.q }));
  await L.MeshoptEncoder.ready;
  await doc.transform(fn.reorder({ encoder: L.MeshoptEncoder }), fn.quantize({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }), fn.meshopt({ encoder: L.MeshoptEncoder, level: 'high' }));
  fs.mkdirSync(ROOT, { recursive: true });
  const file = path.join(ROOT, name + '.glb'); await io.write(file, doc);
  let tris = 0; root.listMeshes().forEach((m) => m.listPrimitives().forEach((p) => (tris += L.triCount(p))));
  console.log(`${name}.glb  ${(fs.statSync(file).size / 1048576).toFixed(2)} MB  ${Math.round(tris)} tri  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if (process.env.VERBOSE) console.log(JSON.stringify(report));
}
// Vị trí đỉnh 4 ống khói (hệ trục cuối: mũi +x, đường nước y=0) để gắn khói; đo từ các đỉnh của nút "funnel*" (chỉ vật liệu sơn ống)
async function shipMeta() {
  const { doc } = await L.loadDoc(SRC), tops = [];
  const sc = doc.getRoot().listScenes()[0];
  sc.traverse((n) => {
    if (!/^funnel(_\d+|\.\d+_\d+)$/.test(n.getName()) || n.getName().startsWith('funnel-')) return;
    const pts = [];
    n.traverse((c) => {
      const m = c.getMesh(); if (!m) return; const M = c.getWorldMatrix();
      m.listPrimitives().forEach((p) => {
        const mn = p.getMaterial() && p.getMaterial().getName(); if (mn !== 'yellow_hull' && mn !== 'funnel_black') return;
        const a = p.getAttribute('POSITION').getArray();
        for (let i = 0; i < a.length; i += 3) pts.push([M[0] * a[i] + M[4] * a[i + 1] + M[8] * a[i + 2] + M[12], M[1] * a[i] + M[5] * a[i + 1] + M[9] * a[i + 2] + M[13], M[2] * a[i] + M[6] * a[i + 1] + M[10] * a[i + 2] + M[14]]);
      });
    });
    if (!pts.length) return;
    const ymax = Math.max(...pts.map((p) => p[1])), ymin = Math.min(...pts.map((p) => p[1])), top = pts.filter((p) => p[1] > ymax - (ymax - ymin) * 0.06);
    const cx = top.reduce((a, p) => a + p[0], 0) / top.length, cz = top.reduce((a, p) => a + p[2], 0) / top.length;
    tops.push([-(cz - Z_MID) * SCALE, (ymax - Y_WATER) * SCALE, cx * SCALE]);
  });
  tops.sort((a, b) => b[0] - a[0]);
  fs.writeFileSync(path.join(ROOT, 'ship-meta.json'), JSON.stringify({ length: 269.1, scale: +SCALE.toFixed(4), funnelTops: tops.map((t) => t.map((v) => +v.toFixed(2))) }));
  console.log('ship-meta.json funnels:', JSON.stringify(tops.map((t) => t.map((v) => +v.toFixed(1)))));
}
(async () => {
  const want = process.argv.slice(2), meta = {};
  if (!want.length || want.includes('meta')) await shipMeta();
  for (const [n, c] of Object.entries(OUT)) if (!want.length || want.includes(n)) await build(n, c, meta);
})().catch((e) => { console.error(e); process.exit(1); });
