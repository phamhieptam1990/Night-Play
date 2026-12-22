// P5: chọn ảnh 360° cho mỗi nước từ $P5/raw.json (p5-discover) -> $P5/sel.json. Ưu tiên ngoài trời/địa danh, đa dạng, tối đa 3-4 ảnh/nước (kể cả ảnh đã có từ P4).
// Danh sách duyệt tay + tên vi/en: p5-names.json {<đầu tiêu đề Commons không "File:">: {vi,en}}; mặc định CHỈ chọn ảnh có trong danh sách (--all = bỏ qua duyệt, tên tự làm sạch). Chạy: node scripts/vutru/p5-select.js [--list]
const fs = require('fs'), path = require('path');
const SP = process.env.P5 || '/private/tmp/claude-501/s/823909885428/scratchpad/p5', D = path.join(__dirname, '../../landing/vu-tru/data');
const raw = JSON.parse(fs.readFileSync(SP + '/raw.json')), P = JSON.parse(fs.readFileSync(D + '/panos.json')), C = JSON.parse(fs.readFileSync(D + '/countries.json')).countries;
const NM = fs.existsSync(path.join(__dirname, 'p5-names.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'p5-names.json'))) : {}, nameFor = t => { const k = Object.keys(NM).find(x => t.startsWith(x)); return k ? NM[k] : null; };
const CURATED = !process.argv.includes('--all') && Object.keys(NM).length > 0; // chỉ ảnh đã duyệt tay (có tên trong p5-names.json)
const rank = Object.fromEntries([...C].sort((a, b) => (b.pop || 0) - (a.pop || 0)).map((c, i) => [c.id, i]));
const OUT_KW = /park|beach|castle|mount|lake|temple|church|cathedral|square|bridge|river|fall|harbo|port\b|old town|view|lookout|summit|fort|palace|garden|island|bay|forest|valley|mosque|monument|market|street|plaza|cascad|waterfall|glacier|volcano|desert|coast|cliff|tower|ruin|plaza|pagoda|canyon/i;
const IN_KW = /interior|indoor|room|lobby|office|kitchen|classroom|apartment|bedroom|bathroom|garage|warehouse|living|hall\b|shop|restaurant|hotel/i;
const norm = t => t.replace(/\.[a-z]+$/i, '').toLowerCase().replace(/[0-9_()\-.,]+/g, ' ').replace(/\s+/g, ' ').trim();
const clean = t => t.replace(/\.[a-z]+$/i, '').replace(/^360\s*°?\s*(panorama|degree)?\s*(of|from|-|:)?\s*/i, '').replace(/\b(360|panoramic|panorama|photosphere|equirectangular|spherical|degree|degrees)\b/gi, ' ')
  .replace(/\(?\b(19|20)\d\d[-_ ]\d\d[-_ ]\d\d[^)]*\)?/g, ' ').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').replace(/^[ ,\-–:]+|[ ,\-–:]+$/g, '');
const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b[1] - a[1]) * r / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin((b[0] - a[0]) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// ảnh có thật ở nước này? có GPS -> trong bán kính quanh tâm nước; không GPS -> tên nước/thủ đô nguyên từ trong tiêu đề hoặc danh mục (không tính mô tả: hay trùng tính từ/nơi khác)
function inCountry(c, f) {
  const ctr = c.center || (c.capital && c.capital.ll); if (f.lat != null && f.lon != null && ctr) return km(ctr, [f.lon, f.lat]) <= Math.max(160, 1.7 * Math.sqrt((c.area || 20000) / Math.PI));
  const ns = [c.name.en, c.official && c.official.n, c.capital && c.capital.en, ...(ALT[c.id] || [])].filter(Boolean); const txt = f.cats.join(' | ') + ' | ' + f.title;
  return ns.some(n => new RegExp('(^|[^\\p{L}])' + esc(n) + '([^\\p{L}]|$)', 'u').test(txt));
}
const ALT = { CHN: ['China'], IRL: ['Ireland'], PSE: ['Palestine'], COD: ['DR Congo'], COG: ['Congo'], VNM: ['Vietnam'], MMR: ['Myanmar', 'Burma'], CZE: ['Czech Republic', 'Czechia'], USA: ['United States'], GBR: ['United Kingdom'], RUS: ['Russia'], KOR: ['South Korea'], TWN: ['Taiwan'] };
const sel = [], have = P.byCountry || {}, cnt = {};
const EXCL = { LSO: ['Clarens midday'] }; // ảnh đúng tên nhưng nằm ở nước láng giềng (Clarens thuộc Nam Phi)
const deep = fs.existsSync(SP + '/deep.json') ? JSON.parse(fs.readFileSync(SP + '/deep.json')) : {};
for (const c of C) {
  if (process.env.P5_STABLE && !deep[c.id] && (raw[c.id] || []).length < 3) continue; // chỉ nước đã tìm xong (để đánh số ảnh ổn định khi vừa tải vừa tìm)
  const cur = have[c.id] || [], cap = (rank[c.id] < 30 ? 4 : 3) - cur.length, titles = new Set(cur.map(x => x.title)); if (cap <= 0) continue;
  const seen = new Set(cur.map(x => norm(x.title).slice(0, 18))), authors = {}, list = [];
  const sc = f => (f.w >= 6000 ? 1 : 0) + (OUT_KW.test(f.title + ' ' + f.desc) ? 2 : 0) - (IN_KW.test(f.title) ? 2 : 0) + (f.lat != null ? 1 : 0) - (/^Mapillary|^Photo from Mapillary/.test(f.title.slice(5)) ? 1.5 : 0);
  for (const f of [...(raw[c.id] || [])].sort((a, b) => sc(b) - sc(a) || b.w - a.w)) {
    const t = f.title.slice(5); if (f.lat != null && [...cur, ...list].some(x => x.lat != null && km([x.lon, x.lat], [f.lon, f.lat]) < 1.5)) continue;
    if ((EXCL[c.id] || []).some(x => t.startsWith(x)) || (CURATED && !nameFor(t)) || titles.has(t) || /tiff?/.test(f.mime || '') || !inCountry(c, f)) continue; const key = norm(t).slice(0, 18) + '|' + (f.author || '').slice(0, 10);
    if (seen.has(norm(t).slice(0, 18)) || seen.has(key) || (authors[f.author] || 0) >= (/Mapillary/.test(t) ? 1 : 2) || (sc(f) < 0)) continue;
    seen.add(norm(t).slice(0, 18)); seen.add(key); authors[f.author] = (authors[f.author] || 0) + 1; list.push(f); if (list.length >= cap) break;
  }
  cnt[c.id] = cur.length; for (const f of list) { const n = ++cnt[c.id], t = f.title.slice(5), nm = nameFor(t) || { vi: clean(t) || c.name.vi, en: clean(t) || c.name.en };
    sel.push({ iso: c.id, base: `${c.id}-${n}`, title: t, page: f.page, url: f.url, w: f.w, h: f.h, author: f.author, license: f.license, licenseUrl: f.licenseUrl || null, desc: (f.desc || '').slice(0, 240), lat: f.lat, lon: f.lon, date: f.date || null, name: nm }); }
}
fs.writeFileSync(SP + '/sel.json', JSON.stringify(sel, null, 1));
console.log('chọn', sel.length, 'ảnh /', new Set(sel.map(x => x.iso)).size, 'nước mới/thêm; nước có ảnh sau chọn:', new Set([...Object.keys(have), ...sel.map(x => x.iso)]).size);
if (process.argv.includes('--list')) for (const s of sel) console.log(s.base, '|', s.title.slice(0, 55), '|', s.w, '|', (s.author || '').slice(0, 18), '|', s.license, '|', s.name.en.slice(0, 40));
