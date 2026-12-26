// Tải (Sketchfab API) + tối ưu mô hình 3D sinh vật biển cho iPhone. Node >= 20.
// Chạy: TT_TOOLS=<thư mục có node_modules: @gltf-transform/{core,functions,extensions}, meshoptimizer, sharp> node scripts/daiduong/build-models.js [speciesId…]
// Token: ~/.config/sketchfab/token (không in ra, không ghi vào repo). Ra: landing/daiduong/models/<id>.glb + models.json. Trung gian: models/_work/ (gitignore).
// Giấy phép đọc LẠI từ API trước khi tải; chỉ nhận CC0 / CC BY / CC BY-SA.
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process'), { createRequire } = require('module');
const req = createRequire(path.join(process.env.TT_TOOLS || '.', 'x.js'));
const core = req('@gltf-transform/core'), fn = req('@gltf-transform/functions'), ext = req('@gltf-transform/extensions');
const { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } = req('meshoptimizer');
const PICKS = require('./picks.js'), { permissiveSimplify, smoothNormals, cutBottom } = require('./model-fix.js');
const OUT = path.join(__dirname, '..', '..', 'landing', 'dai-duong', 'models'), WORK = path.join(OUT, '_work');
const MAX_TRIS = 20000, MAX_TEX = 1024, MAX_KB = 1536, OK = { cc0: 'CC0', by: 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };
const tokenFile = path.join(os.homedir(), '.config', 'sketchfab', 'token');
const TOKEN = fs.existsSync(tokenFile) ? fs.readFileSync(tokenFile, 'utf8').trim() : '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u, opt) => { for (let t = 0; ; t++) { try { const r = await fetch(u, opt); if (r.ok || t >= 4 || (r.status < 500 && r.status !== 429)) return r; await sleep(20000); } catch (e) { if (t >= 4) throw e; await sleep(5000); } } };
const api = async (u, auth) => { const r = await get(u, { headers: auth ? { Authorization: 'Token ' + TOKEN } : {} }); if (!r.ok) throw new Error(u.split('?')[0] + ' ' + r.status); return r.json(); };

async function download(p, uid) {
  const m = await api('https://api.sketchfab.com/v3/models/' + uid);
  if (!OK[m.license && m.license.slug]) throw new Error('giấy phép không hợp lệ: ' + (m.license && m.license.label));
  const dir = path.join(WORK, p.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const d = await api('https://api.sketchfab.com/v3/models/' + uid + '/download', true), a = d.glb || d.gltf;
  const buf = Buffer.from(await (await get(a.url)).arrayBuffer());
  if (d.glb) fs.writeFileSync(path.join(dir, 'in.glb'), buf);
  else { fs.writeFileSync(path.join(dir, 'a.zip'), buf); execFileSync('unzip', ['-oq', 'a.zip'], { cwd: dir }); }
  const file = d.glb ? 'in.glb' : 'scene.gltf';
  return { m, file: path.join(dir, file) };
}

async function optimize(inFile, outFile, len, maxTex = MAX_TEX, tint = null, rotX = 0, noMorph = false, cutY = 0) {
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(inFile);
  await doc.transform(fn.metalRough(), fn.dedup(), fn.prune(), fn.flatten(), fn.join(), fn.weld());
  const tris = () => doc.getRoot().listMeshes().reduce((s, m) => s + m.listPrimitives().reduce((a, p) => a + (p.getIndices() ? p.getIndices().getCount() / 3 : 0), 0), 0);
  if (tint) for (const mt of doc.getRoot().listMaterials()) mt.setBaseColorFactor(tint);   // đổi màu (vd. mực ma cà rồng thật gần đen-đỏ sẫm)
  if (rotX) {   // mô hình dựng đứng (trục thân theo Y): xoay quanh X cho thân nằm ngang (engine chỉ xoay quanh Y)
    const sc = doc.getRoot().listScenes()[0], h = Math.sin((rotX * Math.PI) / 360), w = Math.cos((rotX * Math.PI) / 360), n = doc.createNode('rotX').setRotation([h, 0, 0, w]);
    for (const c of sc.listChildren()) { sc.removeChild(c); n.addChild(c); }
    sc.addChild(n);
  }
  if (noMorph) {   // morph target nhiều khung nặng vài MB: bỏ, dùng bản tĩnh (engine tự lắc nhẹ thân)
    for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) for (const t of p.listTargets()) { p.removeTarget(t); t.dispose(); }
    for (const a of doc.getRoot().listAnimations()) a.dispose();
    await doc.transform(fn.prune());
  }
  if (cutY) { cutBottom(doc, cutY); await doc.transform(fn.prune()); }
  const t0 = tris();
  // bản quét ảnh rất nặng: tăng sai số dần cho tới khi đạt <= MAX_TRIS
  for (const err of [0.02, 0.1, 0.5, 1, 1, 1, 1, 1]) {
    if (tris() <= MAX_TRIS) break;
    await doc.transform(fn.simplify({ simplifier: MeshoptSimplifier, ratio: MAX_TRIS / tris(), error: err, lockBorder: false }), fn.prune());
  }
  if (tris() > MAX_TRIS) { await MeshoptSimplifier.ready; permissiveSimplify(doc, MeshoptSimplifier, MAX_TRIS); await doc.transform(fn.weld(), fn.prune()); }
  if (t0 > MAX_TRIS * 3) smoothNormals(doc);   // bản quét: pháp tuyến sau giảm bị nhiễu → tính lại
  if (doc.getRoot().listAnimations().length) await doc.transform(fn.resample({ tolerance: 0.001 }));   // bớt khoá hình thừa
  await doc.transform(fn.textureCompress({ encoder: req('sharp'), targetFormat: 'webp', resize: [maxTex, maxTex], quality: 80 }), fn.meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  // chuẩn hoá kích thước thật: tính bbox → scale ghi vào models.json (không đổi hình học)
  const b = fn.getBounds(doc.getRoot().listScenes()[0]), sz = [0, 1, 2].map((i) => b.max[i] - b.min[i]);
  await io.write(outFile, doc);
  const anims = doc.getRoot().listAnimations().map((a) => a.getName() || 'anim');
  return { tris: Math.round(tris()), sizeKB: Math.round(fs.statSync(outFile).size / 1024), animations: anims, size: sz.map((v) => +v.toFixed(3)), scale: +(len / Math.max(...sz)).toFixed(5), forward: sz[0] >= sz[2] ? '+x' : '+z' };
}

(async () => {
  if (!TOKEN) { console.error('Thiếu token: tạo ' + tokenFile); process.exit(2); }
  const only = process.argv.slice(2), list = PICKS.filter((p) => !only.length || only.includes(p.id)), res = [];
  fs.mkdirSync(OUT, { recursive: true });
  for (const p of list) {
    for (const uid of [p.uid, p.alt].filter(Boolean)) {
      try {
        const { m, file } = await download(p, uid), outFile = path.join(OUT, p.id + '.glb'); let o = await optimize(file, outFile, p.len, MAX_TEX, p.tint, p.rotX, p.noMorph, p.cutY);
        for (const tx of [512, 256]) if (o.sizeKB > MAX_KB) o = await optimize(file, outFile, p.len, tx, p.tint, p.rotX, p.noMorph, p.cutY);   // quá nặng: hạ độ phân giải texture
        if (o.sizeKB > MAX_KB) console.error('! ' + p.id + ' ' + o.sizeKB + ' KB > ' + MAX_KB);
        const lic = OK[m.license.slug];
        res.push({ speciesId: p.id, file: p.id + '.glb', ...o, forward: p.fwd || o.forward, scaleMeters: p.len, author: m.user.displayName, license: lic, sourceUrl: m.viewerUrl, title: m.name,
          attribution: '"' + m.name + '" by ' + m.user.displayName + ' (' + m.viewerUrl + ') is licensed under ' + lic });
        console.log('ok', p.id, o.tris, o.sizeKB + 'KB', o.animations.length + ' anim'); break;
      } catch (e) { console.error('x', p.id, uid, e.message); }
    }
  }
  const prev = fs.existsSync(path.join(OUT, 'models.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'models.json'), 'utf8')) : [];
  const merged = [...prev.filter((x) => !res.some((r) => r.speciesId === x.speciesId)), ...res].sort((a, b) => a.speciesId.localeCompare(b.speciesId));
  fs.writeFileSync(path.join(OUT, 'models.json'), JSON.stringify(merged, null, 1));
})();
