// Dựng mô hình cho loài chưa có 3D từ mô hình họ gần (vẽ lại màu lông, nắn đuôi), rồi tối ưu như mô hình thường.
// Chạy: TT_TOOLS=<node_modules> node scripts/rungxanh/build-derived.js [id…]   (DERIVED_OUT=<thư mục> cho khu khác, DERIVED_DRY=1 chỉ ghi tệp thử)
const fs = require('fs'), path = require('path');
const { download, optimize } = require('./build-models.js'), { load, bounds, req } = require('./derive/lib.js');
const PICKS = require('./derive/picks.js');
const ROOT = path.join(__dirname, '..', '..'), RX = path.join(ROOT, 'landing', 'rung-xanh', 'models'), WORK = path.join(RX, '_work');
const OTHER = process.env.DERIVED_OUT || path.join(ROOT, '..', 'luu-phien-24-12', 'mo-hinh-moi');
const LIC = { cc0: 'CC0', by: 'CC BY 4.0', 'by-sa': 'CC BY-SA 4.0' };

async function source(p) {
  const dir = path.join(WORK, 'base-' + p.uid.slice(0, 8)), meta = path.join(dir, 'meta.json');
  if (fs.existsSync(meta)) return JSON.parse(fs.readFileSync(meta, 'utf8'));
  const { m, file } = await download({ id: 'base-' + p.uid.slice(0, 8) }, p.uid);
  const info = { file, title: m.name, author: m.user.displayName, license: LIC[m.license.slug], url: m.viewerUrl };
  fs.writeFileSync(meta, JSON.stringify(info));
  return info;
}

(async () => {
  const only = process.argv.slice(2), list = PICKS.filter((p) => !only.length || only.includes(p.id));
  for (const p of list) {
    const src = p.own || await source(p), core = req('@gltf-transform/core');
    const { doc, io } = p.own ? { doc: new core.Document(), io: new core.NodeIO() } : await load(src.file, p.pre || 0);   // own: tự dựng cả lưới
    // mô hình dùng nguyên (không apply): tối ưu thẳng từ tệp gốc để không làm hỏng xương/hoạt ảnh
    const tmp = p.apply ? path.join(WORK, 'derived-' + p.id + '.glb') : src.file, made = p.apply ? await p.apply(doc) : null;
    if (p.apply) await io.write(tmp, doc);
    const b = bounds(doc), size = Math.max(...[0, 1, 2].map((i) => b.mx[i] - b.mn[i]));
    const live = p.live && path.join(ROOT, 'landing', p.zone, 'models');
    const dir = live || (p.zone === 'rung-xanh' ? RX : path.join(OTHER, p.zone)), out = process.env.DERIVED_DRY ? path.join(WORK, p.id + '.glb') : path.join(dir, p.id + '.glb');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    let o;
    for (const tx of [1024, 512, 256]) { o = await optimize(tmp, out, p.len, p.tris || 20000, tx, null, p.rotX || 0); if (o.sizeKB <= (p.live ? 1024 : 1536)) break; }
    console.log('ok', p.id, o.tris, 'tam giác', o.sizeKB, 'KB', 'size', size.toFixed(2), '->', out);
    if (process.env.DERIVED_DRY) continue;
    // sink (m): phần đuôi rủ thấp hơn bàn chân, khi đặt lên cành phải hạ xuống chừng đó
    const sink = made?.feet > b.mn[1] ? +(((made.feet - b.mn[1]) / size) * p.len).toFixed(3) : undefined;
    const by = (s) => '"' + s.title + '" by ' + s.author + ' (' + s.url + ') is licensed under ' + s.license;
    const credit = by(src) + (p.photo ? '; wing photo ' + by(p.photo) : ''), license = p.photo ? p.photo.license : src.license;
    const rec = { speciesId: p.id, file: p.id + '.glb', ...o, forward: p.fwd || o.forward, scaleMeters: p.len, spanMeters: p.len, sink, built: !p.live || !!(p.apply && p.note),
      ...(p.note ? (p.zone === 'long-dat' ? { note: p.note } : { note: p.note.vi, noteEn: p.note.en }) : {}), ...(p.ref ? { reference: p.ref(ROOT) } : {}),
      author: src.author, license, sourceUrl: src.url, url: src.url, title: src.title, modified: !!p.apply, attribution: credit + (p.apply ? ' (đã chỉnh sửa / modified)' : '') };
    const mj = p.zone === 'long-dat' && p.live ? path.join(ROOT, 'landing', 'long-dat', 'data', 'models.json') : path.join(dir, 'models.json'), prev = fs.existsSync(mj) ? JSON.parse(fs.readFileSync(mj, 'utf8')) : [];
    fs.writeFileSync(mj, JSON.stringify([...prev.filter((x) => x.speciesId !== p.id), rec].sort((a, c) => a.speciesId.localeCompare(c.speciesId)), null, 1));
  }
})();
