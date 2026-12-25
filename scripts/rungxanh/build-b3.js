// Dựng mô hình đợt B3: đọc mô hình gốc (không flatten, giữ xương/hoạt ảnh), chạy apply, tối ưu, ghi vào khu + models.json.
// Chạy: TT_TOOLS=<node_modules> node scripts/rungxanh/build-b3.js [id…]   (DERIVED_DRY=1 chỉ ghi tệp thử vào rung-xanh/models/_work)
const fs = require('fs'), path = require('path');
const { optimize } = require('./build-models.js'), { req, load, bounds, fn } = require('./derive/lib.js');
const PICKS = require('./derive/picks-b3.js');
const ROOT = path.join(__dirname, '..', '..'), L = path.join(ROOT, 'landing'), WORK = path.join(L, 'rung-xanh', 'models', '_work');
const core = req('@gltf-transform/core'), ext = req('@gltf-transform/extensions'), { MeshoptDecoder, MeshoptEncoder } = req('meshoptimizer');
const DL = path.join(ROOT, '..', 'luu-phien-24-12', 'tim-3d-b3');
const LIC = { cc0: 'CC0', by: 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };

// nguồn: { uid } = tệp đã tải trong tim-3d-b3; { from: [khu, id] } = mô hình đang có của khu; own = tự dựng
function source(p) {
  if (p.own) return { ...p.own };
  if (p.from) {
    const r = JSON.parse(fs.readFileSync(path.join(L, p.from[0], 'models', 'models.json'), 'utf8')).find((x) => x.speciesId === p.from[1]);
    return { file: path.join(L, p.from[0], 'models', r.file), title: r.title, author: r.author, license: r.license, url: r.sourceUrl || r.url };
  }
  const dir = path.join(DL, p.uid.slice(0, 8)), m = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  return { file: path.join(dir, m.file), title: m.name, author: m.author, license: LIC[m.license], url: m.url };
}

async function read(p, src) {
  await MeshoptDecoder.ready; await MeshoptEncoder.ready;
  if (p.own) return { doc: new core.Document(), io: new core.NodeIO() };
  if (p.flat) return load(src.file, p.pre || 0);
  const io = new core.NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(src.file);
  doc.setLogger({ debug() {}, info() {}, warn() {}, error() {} });
  await doc.transform(fn.metalRough(), fn.dequantize());
  return { doc, io };
}

(async () => {
  const only = process.argv.slice(2), list = PICKS.filter((p) => !only.length || only.includes(p.id));
  for (const p of list) {
    const src = source(p), { doc, io } = await read(p, src), tmp = path.join(WORK, 'derived-' + p.id + '.glb');
    await p.apply(doc);
    for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === 'EXT_meshopt_compression') e.dispose();
    await io.write(tmp, doc);
    const dir = process.env.DERIVED_DRY ? WORK : path.join(L, p.zone, 'models'), out = path.join(dir, p.id + '.glb');
    let o;
    for (const tx of [1024, 512, 256]) { o = await optimize(tmp, out, p.len, p.tris || 20000, p.tex ? Math.min(tx, p.tex) : tx, null, p.rotX || 0); if (o.sizeKB <= 1024) break; }
    const b = bounds((await read({ flat: true }, { file: out })).doc);
    console.log('ok', p.id, o.tris, 'tam giác', o.sizeKB, 'KB', 'bounds', b.mn.map((v) => v.toFixed(2)).join(), '|', b.mx.map((v) => v.toFixed(2)).join(), o.animations.join());
    if (process.env.DERIVED_DRY) continue;
    const credit = p.own ? src.title + ' (CC0, ' + src.author + ')' : '"' + src.title + '" by ' + src.author + ' (' + src.url + ') is licensed under ' + src.license;
    const rec = { speciesId: p.id, file: p.id + '.glb', ...o, forward: p.fwd || o.forward, scaleMeters: p.len, spanMeters: p.span || p.len, built: !!p.note,
      ...(p.note ? (p.zone === 'long-dat' ? { note: { vi: p.note[0], en: p.note[1] } } : { note: p.note[0], noteEn: p.note[1] }) : {}),
      ...(p.ref ? { reference: p.ref } : {}), author: src.author, license: src.license, sourceUrl: src.url, url: src.url, title: src.title, modified: true,
      attribution: credit + (p.own ? '' : ' (đã chỉnh sửa / modified)') };
    const mj = p.zone === 'long-dat' ? path.join(L, 'long-dat', 'data', 'models.json') : path.join(dir, 'models.json');
    const prev = JSON.parse(fs.readFileSync(mj, 'utf8'));
    fs.writeFileSync(mj, JSON.stringify([...prev.filter((x) => x.speciesId !== p.id), rec].sort((a, c) => a.speciesId.localeCompare(c.speciesId)), null, 1));
  }
})();
