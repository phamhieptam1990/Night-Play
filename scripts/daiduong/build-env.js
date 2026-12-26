// Tải + tối ưu tài nguyên đáy biển (bản quét Sketchfab + ảnh Poly Haven) vào landing/dai-duong/env/. Node >= 20.
// Chạy: TT_TOOLS=<thư mục có node_modules: @gltf-transform/*, meshoptimizer, sharp> ENV_WORK=<thư mục tạm ngoài landing> node scripts/daiduong/build-env.js [id…]
// Token ~/.config/sketchfab/token (không in, không ghi). Giấy phép đọc LẠI từ API trước khi tải, chỉ nhận CC0 / CC BY / CC BY-SA.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions'), sharp = req('sharp');
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const PICKS = require('./env-picks.js'), { permissiveSimplify } = require('./model-fix.js');
const atlas = require('./env-atlas.js');
const OUT = path.join(__dirname, '..', '..', 'landing', 'dai-duong', 'env'), WORK = process.env.ENV_WORK;
const OK = { cc0: 'CC0', by: 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };
const tokenFile = path.join(os.homedir(), '.config', 'sketchfab', 'token');
const TOKEN = fs.existsSync(tokenFile) ? fs.readFileSync(tokenFile, 'utf8').trim() : '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u, opt) => { for (let t = 0; ; t++) { try { const r = await fetch(u, opt); if (r.ok || t >= 4 || (r.status < 500 && r.status !== 429)) return r; await sleep(20000); }
  catch (e) { if (t >= 4) throw e; await sleep(5000); } } };
const api = async (u, auth) => { const r = await get(u, { headers: { 'User-Agent': 'asset-fetch', ...(auth ? { Authorization: 'Token ' + TOKEN } : {}) } });
  if (!r.ok) throw new Error(u.split('?')[0] + ' ' + r.status); return r.json(); };

async function download(p) {
  const dir = path.join(WORK, p.id), info = path.join(dir, 'info.json');
  if (fs.existsSync(info)) return JSON.parse(fs.readFileSync(info, 'utf8'));
  const m = await api('https://api.sketchfab.com/v3/models/' + p.uid);
  if (!OK[m.license && m.license.slug]) throw new Error('giấy phép không hợp lệ: ' + (m.license && m.license.label));
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const d = await api('https://api.sketchfab.com/v3/models/' + p.uid + '/download', true), a = d.glb || d.gltf;
  const buf = Buffer.from(await (await get(a.url)).arrayBuffer()), file = path.join(dir, d.glb ? 'in.glb' : 'scene.gltf');
  if (d.glb) fs.writeFileSync(file, buf);
  else { fs.writeFileSync(path.join(dir, 'a.zip'), buf); execFileSync('unzip', ['-oq', 'a.zip'], { cwd: dir }); }
  const r = { file, title: m.name, author: m.user.displayName, license: OK[m.license.slug], sourceUrl: m.viewerUrl };
  fs.writeFileSync(info, JSON.stringify(r)); return r;
}

const allPrims = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
const triCount = (doc) => allPrims(doc).reduce((a, p) => a + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0);
async function shrink(doc, max) {
  for (const err of [0.01, 0.05, 0.3]) {
    if (triCount(doc) <= max) return;
    await doc.transform(fn.simplify({ simplifier: MeshoptSimplifier, ratio: max / triCount(doc), error: err, lockBorder: false }), fn.prune());
  }
  if (triCount(doc) > max * 1.1) { await MeshoptSimplifier.ready; permissiveSimplify(doc, MeshoptSimplifier, max); await doc.transform(fn.weld(), fn.prune()); }
}
// cắt bỏ phần thừa của bản quét (toạ độ sau flatten; bản quét đã có trục Y hướng lên)
function cut(doc, c) {
  const b = fn.getBounds(doc.getRoot().listScenes()[0]), sx = b.max[0] - b.min[0], sy = b.max[1] - b.min[1], sz = b.max[2] - b.min[2];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    const M = node.getWorldMatrix();
    for (const p of mesh.listPrimitives()) {
      const pos = p.getAttribute('POSITION'), ia = p.getIndices(), idx = ia ? ia.getArray() : Uint32Array.from({ length: pos.getCount() }, (_, i) => i), out = [], v = [0, 0, 0];
      const world = (i) => { pos.getElement(i, v); return [0, 1, 2].map((k) => M[k] * v[0] + M[4 + k] * v[1] + M[8 + k] * v[2] + M[12 + k]); };
      for (let i = 0; i < idx.length; i += 3) {
        const t = [world(idx[i]), world(idx[i + 1]), world(idx[i + 2])], g = [0, 1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3);
        const r = Math.hypot((g[0] - (b.min[0] + b.max[0]) / 2) / sx, (g[2] - (b.min[2] + b.max[2]) / 2) / sz);
        if ((c.y && (g[1] - b.min[1]) / sy < c.y) || (c.r && r > c.r)) continue;
        out.push(idx[i], idx[i + 1], idx[i + 2]);
      }
      p.setIndices(doc.createAccessor().setType('SCALAR').setArray(Uint32Array.from(out)));
    }
  }
}
// một mức chi tiết = một tệp glb; ảnh chỉ giữ ở tệp "hi" (bản "lo" dùng chung ảnh lúc chạy)
async function level(io, inFile, outFile, max, tex, crop) {
  const doc = await io.read(inFile);
  for (const a of doc.getRoot().listAnimations()) a.dispose();
  for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
    for (const t of p.listTargets()) { p.removeTarget(t); t.dispose(); }
    for (const s of p.listSemantics()) if (!['POSITION', 'TEXCOORD_0'].includes(s)) p.setAttribute(s, null);   // pháp tuyến tính lại (mịn) lúc chạy
  }
  await doc.transform(fn.dedup(), fn.flatten());
  await atlas(doc, sharp, tex);
  if (crop) cut(doc, crop);
  await doc.transform(fn.join(), fn.weld(), fn.prune());
  await shrink(doc, max);
  await doc.transform(fn.prune({ keepAttributes: true }));
  if (tex) await doc.transform(fn.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [tex, tex], quality: 78 }));
  await doc.transform(fn.meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(outFile, doc);
  return { tris: Math.round(triCount(doc)), KB: Math.round(fs.statSync(outFile).size / 1024), mats: allPrims(doc).length };
}
// đổi spec-gloss → metal-rough trước khi xử lý
async function prepared(io, inFile, dir) {
  const out = path.join(dir, 'prep.glb'); if (fs.existsSync(out)) return out;
  const doc = await io.read(inFile); await doc.transform(fn.metalRough(), fn.weld()); fs.mkdirSync(dir, { recursive: true }); await io.write(out, doc); return out;
}
// bản đã có sẵn trong landing/dai-duong/models (ghi công lấy từ models.json)
function local(p) {
  const dir = path.join(OUT, '..', 'models'), m = JSON.parse(fs.readFileSync(path.join(dir, 'models.json'), 'utf8')).find((x) => x.speciesId === p.local);
  return { file: path.join(dir, m.file), title: m.title, author: m.author, license: m.license, sourceUrl: m.sourceUrl };
}
async function texture(t) {
  const files = await api('https://api.polyhaven.com/files/' + t.ph), r = {};
  for (const [key, name] of [['Diffuse', 'diff'], ['nor_gl', 'nor']]) {
    const url = files[key]['1k'].jpg.url, buf = Buffer.from(await (await get(url, { headers: { 'User-Agent': 'asset-fetch' } })).arrayBuffer());
    await sharp(buf).resize(t.size, t.size).webp({ quality: name === 'nor' ? 72 : 76 }).toFile(path.join(OUT, `${t.id}-${name}.webp`));
    r[name] = `${t.id}-${name}.webp`;
  }
  return { id: t.id, title: t.ph, author: 'Poly Haven', license: 'CC0', sourceUrl: 'https://polyhaven.com/a/' + t.ph, files: r };
}

(async () => {
  if (!TOKEN || !WORK) { console.error('Thiếu token hoặc ENV_WORK'); process.exit(2); }
  await MeshoptSimplifier.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(WORK, { recursive: true });
  const only = process.argv.slice(2), cf = path.join(OUT, 'credits.json');
  const prev = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, 'utf8')) : [], res = [];
  for (const t of PICKS.textures.filter((x) => !only.length || only.includes(x.id))) { res.push(await texture(t)); console.log('ok', t.id); }
  for (const p of PICKS.models.filter((x) => !only.length || only.includes(x.id))) {
    try {
      const info = p.local ? local(p) : await download(p), src = await prepared(io, info.file, path.join(WORK, p.id));
      const hi = await level(io, src, path.join(OUT, p.id + '.glb'), p.hi, p.tex, p.crop), lo = await level(io, src, path.join(OUT, p.id + '-lo.glb'), p.lo, 0, p.crop);
      res.push({ id: p.id, title: info.title, author: info.author, license: info.license, sourceUrl: info.sourceUrl, files: { hi: p.id + '.glb', lo: p.id + '-lo.glb' } });
      console.log('ok', p.id, info.license, 'hi', hi.tris, hi.KB + 'KB', 'lo', lo.tris, lo.KB + 'KB', 'prim', hi.mats);
    } catch (e) { console.error('x', p.id, e.message); }
  }
  const merged = [...prev.filter((x) => !res.some((r) => r.id === x.id)), ...res].sort((a, b) => a.id.localeCompare(b.id));
  for (const c of merged) c.attribution = `"${c.title}" by ${c.author} (${c.sourceUrl}), ${c.license}`;
  fs.writeFileSync(cf, JSON.stringify(merged, null, 1));
})();
