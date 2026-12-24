// Tải + tối ưu tài nguyên môi trường Rừng Xanh vào landing/rung-xanh/env/ (chỉ CC0: Poly Haven + ambientCG). Node >= 20.
// Chạy: TT_TOOLS=<thư mục có node_modules: @gltf-transform/*, meshoptimizer, sharp> ENV_WORK=<thư mục tạm ngoài landing> node scripts/rungxanh/build-env.js [id…]
const fs = require('fs'), path = require('path'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions'), sharp = req('sharp');
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const buildLeaves = require('./env-atlas.js');
const OUT = path.join(__dirname, '..', '..', 'landing', 'rung-xanh', 'env'), WORK = process.env.ENV_WORK;

// mô hình quét: tris = tổng tam giác sau giảm, tex = cạnh ảnh
const MODELS = [
  { id: 'duong-xi', ph: 'fern_02', tris: 2600, tex: 512, alpha: true },
  { id: 'la-to', ph: 'calathea_orbifolia_01', tris: 2400, tex: 512, alpha: true },
  { id: 'khuc-go', ph: 'dead_tree_trunk_02', tris: 2600, tex: 512 },
  { id: 'da-reu', ph: 'rock_moss_set_02', tris: 2100, tex: 512 }
];
// ảnh bề mặt: diff + nor (OpenGL)
const TEXTURES = [{ id: 'vo', ph: 'bark_brown_02', size: 1024 }, { id: 'dat', ph: 'forest_leaves_02', size: 1024 }, { id: 'reu', ph: 'brown_mud_leaves_01', size: 512, noNor: true }];
const LEAF_SETS = ['LeafSet024', 'LeafSet022', 'LeafSet023', 'LeafSet017', 'LeafSet011'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => { for (let t = 0; ; t++) { try { const r = await fetch(u, { headers: { 'User-Agent': 'asset-fetch' } }); if (r.ok) return r; if (t >= 4) throw new Error(u + ' ' + r.status); }
  catch (e) { if (t >= 4) throw e; } await sleep(5000); } };
const save = async (u, file) => { if (fs.existsSync(file)) return file; fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await (await get(u)).arrayBuffer())); return file; };
const files = async (ph) => (await get('https://api.polyhaven.com/files/' + ph)).json();

async function texture(t) {
  const f = await files(t.ph), dir = path.join(WORK, t.id), res = t.size > 512 ? '1k' : '1k';
  const one = async (key, name, q) => { const src = await save(f[key][res].jpg.url, path.join(dir, name + '.jpg'));
    await sharp(src).resize(t.size, t.size).webp({ quality: q }).toFile(path.join(OUT, `${t.id}-${name}.webp`)); };
  await one('Diffuse', 'diff', 74);
  if (!t.noNor) await one('nor_gl', 'nor', 70);
}

async function model(m) {
  const f = (await files(m.ph)).gltf['1k'].gltf, dir = path.join(WORK, m.id), main = await save(f.url, path.join(dir, 'in.gltf'));
  for (const [rel, v] of Object.entries(f.include)) await save(v.url, path.join(dir, rel));
  await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(main);
  for (const mat of doc.getRoot().listMaterials()) { mat.setNormalTexture(null).setOcclusionTexture(null).setMetallicRoughnessTexture(null); if (m.alpha) mat.setAlphaMode('MASK'); }
  const count = () => doc.getRoot().listMeshes().flatMap((x) => x.listPrimitives()).reduce((a, p) => a + p.getIndices().getCount() / 3, 0);
  await doc.transform(fn.flatten(), fn.weld(), fn.dedup(), fn.prune());
  for (const error of [0.01, 0.04, 0.15, 0.6]) {
    if (count() <= m.tris) break;
    await doc.transform(fn.simplify({ simplifier: MeshoptSimplifier, ratio: m.tris / count(), error, lockBorder: false }), fn.prune());
  }
  await doc.transform(fn.textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [m.tex, m.tex], quality: 74 }), fn.meshopt({ encoder: MeshoptEncoder, level: 'medium' }), fn.prune());
  await io.write(path.join(OUT, m.id + '.glb'), doc);
  console.log(m.id, Math.round(count()), 'tam giác');
}

(async () => {
  if (!WORK) throw new Error('thiếu ENV_WORK');
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2), want = (id) => !only.length || only.includes(id);
  for (const t of TEXTURES) if (want(t.id)) await texture(t);
  if (want('la')) await buildLeaves(sharp, WORK, OUT, LEAF_SETS, get);
  for (const m of MODELS) if (want(m.id)) await model(m);
  for (const n of fs.readdirSync(OUT)) console.log(n, Math.round(fs.statSync(path.join(OUT, n)).size / 1024), 'KB');
})().catch((e) => { console.error(e.message); process.exit(1); });
