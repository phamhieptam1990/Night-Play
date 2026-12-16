// Ảnh minh hoạ từ vựng: ảnh đại diện (và vài ảnh kế) của bài Wikipedia tiếng Anh đúng nghĩa; giấy phép/tác giả lấy từ Wikimedia Commons.
// Chỉ nhận CC0 / Public domain / CC BY. Ra landing/ngoaingu/assets/words/<slug>.webp + data/images.json {từ:{f,by,lic,src,u}}.
// Dùng: node build-images.js [--limit N] [--redo từ,từ] [--sa]  (--sa: chỉ thống kê CC BY-SA, không lưu)
const fs = require('fs'), path = require('path');
const sharp = require('../../node_modules/sharp');
const { list } = require('./image-words');
const { title, SKIP, BADFILE } = require('./image-titles');
const ROOT = path.join(__dirname, '../../landing/ngoaingu');
const OUT = path.join(ROOT, 'assets/words'), JSON_F = path.join(ROOT, 'data/images.json');
const CACHE = process.env.IMG_CACHE || path.join(__dirname, '.img-cache.json');
const EXCL = new Set(fs.existsSync(path.join(__dirname, 'image-exclude.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'image-exclude.json'), 'utf8')) : []);
const UA = 'ngoaingu-word-images/2.0 (educational vocabulary)';
const API = 'https://en.wikipedia.org/w/api.php', COM = 'https://commons.wikimedia.org/w/api.php';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const REJ_F = path.join(__dirname, 'image-rejects.json'); // {từ:[url ảnh đã loại]} do --redo tự ghi
const slug = w => w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const JUNK = /(icon|logo|symbol|flag_of|commons-|wiki|question|edit|ambox|portal|stub|oojs|folder|crystal|nuvola|disambig|pictogram|silhouette|map|diagram|chart|graph|locator|sprite|emblem|seal_of|coat_of|\bsvg)/i;
async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
      if (r.status === 429) { await sleep(((+r.headers.get('retry-after') || 15) + 3) * 1000); i--; continue; }
      if (r.ok) return r.json();
    } catch (e) { /* thử lại */ }
    await sleep(2500);
  }
  return null;
}
const strip = h => String(h || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
function classify(short) {
  const s = (short || '').trim();
  if (/\b(ND|NC)\b|GFDL|GPL|fair use/i.test(s)) return 'no';
  if (/^CC[ -]BY[ -]SA/i.test(s)) return 'sa';
  if (/^CC0|^CC Zero/i.test(s) || /public domain|^PD\b|^PDM/i.test(s)) return 'pd';
  if (/^CC[ -]BY[ -]\d/i.test(s) || /^Attribution\b/i.test(s)) return 'by';
  return 'no';
}
// Danh sách ảnh ứng viên (đại diện + vài ảnh trong bài) và giấy phép cho một tiêu đề.
async function candidates(t, cache) {
  if (cache[t]) return cache[t];
  const j = await getJson(API + '?action=query&format=json&redirects=1&prop=pageimages&piprop=original|name&titles=' + encodeURIComponent(t));
  await sleep(1500);
  if (!j) return { miss: true, c: [] };
  const pg = j.query && Object.values(j.query.pages)[0];
  if (!pg || pg.missing !== undefined) return (cache[t] = { miss: true, c: [] });
  const names = [];
  if (pg.original && pg.pageimage) names.push('File:' + pg.pageimage.replace(/_/g, ' '));
  const pj = await getJson(API + '?action=parse&format=json&redirects=1&prop=images&page=' + encodeURIComponent(t));
  await sleep(1500);
  for (const im of (pj && pj.parse && pj.parse.images) || []) {
    const n = 'File:' + im.replace(/_/g, ' ');
    if (/\.(jpe?g|png|webp)$/i.test(n) && !JUNK.test(n) && !names.includes(n)) names.push(n);
  }
  const sel = names.slice(0, 9), c = [];
  const ij = sel.length ? await getJson(COM + '?action=query&format=json&prop=imageinfo&iiprop=extmetadata|url|size|mime&iiurlwidth=900&titles=' + encodeURIComponent(sel.join('|'))) : null;
  await sleep(1500);
  const byT = {}, norm = {};
  for (const p of Object.values((ij && ij.query && ij.query.pages) || {})) byT[p.title] = p;
  for (const n of (ij && ij.query && ij.query.normalized) || []) norm[n.from] = n.to;
  for (const n of sel) {
    const p = byT[norm[n] || n], ii = p && p.imageinfo && p.imageinfo[0];
    if (!ii || !/^image\/(jpeg|png|webp)$/.test(ii.mime)) continue;
    const m = ii.extmetadata || {}, short = (m.LicenseShortName || {}).value || '';
    c.push({ file: n.replace(/^File:/, ''), w: ii.width, h: ii.height, thumb: ii.thumburl || ii.url, url: ii.url, page: ii.descriptionurl,
      lic: short, cls: classify(short), by: strip((m.Artist || {}).value) || strip((m.Credit || {}).value) || 'Unknown', lead: n === names[0] && !!pg.pageimage });
  }
  return (cache[t] = { title: pg.title, c });
}
async function toWebp(buf) {
  for (const q of [72, 62, 52, 42]) {
    const out = await sharp(buf).rotate().resize(360, 360, { fit: 'cover', position: 'attention' }).webp({ quality: q }).toBuffer();
    if (out.length <= 30000 || q === 42) return out;
  }
}
async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, 'utf8')) : {};
  const db = fs.existsSync(JSON_F) ? JSON.parse(fs.readFileSync(JSON_F, 'utf8')) : {};
  const redo = new Set((arg('--redo') || '').split(',').filter(Boolean)), limit = +arg('--limit') || 1e9;
  const stat = { leadPD: 0, leadBY: 0, leadSA: 0, leadNo: 0, saOnly: [], none: [], miss: [] }; let done = 0;
  const rej = fs.existsSync(REJ_F) ? JSON.parse(fs.readFileSync(REJ_F, 'utf8')) : {};
  const used = new Set(Object.values(db).map(v => v.u));
  for (const { w } of list) {
    if (done >= limit) break;
    if (SKIP.has(w) || EXCL.has(w)) continue;   // EXCL: từ đã duyệt mắt 2026-12-16 và loại vì ảnh sai/khó nhận ra
    if (db[w] && !redo.has(w)) continue;
    if (db[w] && redo.has(w)) { (rej[w] = rej[w] || []).push(db[w].u); fs.writeFileSync(REJ_F, JSON.stringify(rej, null, 1)); used.delete(db[w].u); }
    delete db[w]; done++;
    let pick = null, sawSA = false, leadCls = null;
    for (const t of title(w)) {
      const r = await candidates(t, cache);
      if (leadCls === null && r.c.length && r.c[0].lead) leadCls = r.c[0].cls;
      for (const x of r.c) {
        if (BADFILE.has(x.file) || used.has(x.url) || (rej[w] || []).includes(x.url)) continue;
        if (!x.w || x.w < 300 || x.h < 300 || x.w / x.h > 2 || x.h / x.w > 2) continue;
        if (x.cls === 'sa') sawSA = true;
        if (x.cls === 'pd' || x.cls === 'by') { pick = x; break; }
      }
      if (pick) break;
    }
    stat['lead' + ({ pd: 'PD', by: 'BY', sa: 'SA' }[leadCls] || 'No')]++;
    if (!pick) { (sawSA ? stat.saOnly : stat.none).push(w); console.log('THIEU', w, sawSA ? '(chỉ có SA)' : ''); fs.writeFileSync(CACHE, JSON.stringify(cache)); continue; }
    if (process.argv.includes('--sa')) continue;
    try {
      const r = await fetch(pick.thumb, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(40000) });
      if (!r.ok) throw new Error(r.status);
      const buf = await toWebp(Buffer.from(await r.arrayBuffer()));
      fs.writeFileSync(path.join(OUT, slug(w) + '.webp'), buf);
      db[w] = { f: slug(w) + '.webp', by: pick.by.slice(0, 120), lic: pick.lic, src: pick.page, u: pick.url };
      used.add(pick.url); console.log('ok', w, '<-', pick.file.slice(0, 50), pick.lic);
    } catch (e) { stat.miss.push(w); console.log('LOI tải', w, String(e)); }
    await sleep(1200);
    fs.writeFileSync(JSON_F, JSON.stringify(db, null, 1)); fs.writeFileSync(CACHE, JSON.stringify(cache));
  }
  fs.writeFileSync(JSON_F, JSON.stringify(db, null, 1)); fs.writeFileSync(CACHE, JSON.stringify(cache));
  console.log('xong', Object.keys(db).length, 'ảnh. Ảnh đại diện: PD/CC0', stat.leadPD, 'BY', stat.leadBY, 'BY-SA', stat.leadSA, 'khác', stat.leadNo);
  console.log('chỉ có SA:', stat.saOnly.join(' ')); console.log('không có:', stat.none.join(' ')); console.log('lỗi tải:', stat.miss.join(' '));
}
main();
