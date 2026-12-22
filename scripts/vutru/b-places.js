// B: "điểm đặt chân" mọi nước. Nguồn điểm: thủ đô + thành phố lớn (data/geo/c) + Di sản Thế giới UNESCO (Wikidata CC0, có toạ độ).
// Với mỗi điểm tìm ảnh pano Mapillary gần nhất (CC BY-SA 4.0; chỉ lưu id/toạ độ/tác giả/ngày, KHÔNG tải ảnh). Ra data/places/<ISO3>.json + index.json.
// Chạy: node scripts/vutru/b-places.js [--only=VNM,THA] [--resume]   (cần data/config.json có mapillaryToken; không in khoá)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../landing/vu-tru'), OUT = path.join(ROOT, 'data/places');
process.env.VUTRU_CACHE = process.env.VUTRU_CACHE || '/private/tmp/claude-501/s/217329359756/scratchpad/vutru-b/cache';
const { sparql } = require('./d1-net');
const TOKEN = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/config.json'))).mapillaryToken;
const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bbox = (lon, lat, m) => { let dl = m / 110574, dn = m / (111320 * Math.cos(lat * Math.PI / 180)); const k = Math.sqrt(0.0098 / (4 * dl * dn)); if (k < 1) { dl *= k; dn *= k; } return [lon - dn, lat - dl, lon + dn, lat + dl]; }; // diện tích <= 0.0098 độ² (giới hạn Graph API)
const distM = (a, b) => { const R = 6371000, r = Math.PI / 180, dLa = (b[1] - a[1]) * r, dLo = (b[0] - a[0]) * r, x = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
let calls = 0;
async function mly(b) {
  const u = 'https://graph.mapillary.com/images?fields=id,geometry,captured_at,creator&is_pano=true&limit=2&bbox=' + b.map(x => x.toFixed(6)).join(',');
  for (let i = 0; i < 5; i++) {
    try { calls++; const r = await fetch(u, { headers: { Authorization: 'OAuth ' + TOKEN }, signal: AbortSignal.timeout(30000) });
      if (r.status === 429 || r.status >= 500) { await sleep(2500 * (i + 1)); continue; } if (!r.ok) { if (r.status === 500 && /Checked \d+ images/.test(await r.text())) return []; /* ít ảnh pano trong khung: coi như không có */ if (r.status === 400 || r.status === 500) { await sleep(1200 * (i + 1)); continue; } return null; } return (await r.json()).data || []; } catch (e) { await sleep(1500 * (i + 1)); } }
  return null;
}
async function nearest(ll, tiers) {
  for (const half of tiers) { const list = await mly(bbox(ll[0], ll[1], half)); if (list == null) return undefined;
    const c = list.filter(d => d.geometry).map(d => ({ id: d.id, p: d.geometry.coordinates.map(x => +x.toFixed(5)), at: d.captured_at, by: d.creator && d.creator.username || '' }))
      .map(d => ({ ...d, d: Math.round(distM(ll, d.p)) })).sort((a, b) => a.d - b.d); if (c.length) return c[0]; }
  return null;
}
async function whs(q2iso) {
  const rows = await sparql('SELECT ?s ?c ?k WHERE { ?s wdt:P757 ?u; wdt:P625 ?c; wdt:P17 ?k. }'), out = {}, ids = [...new Set(rows.map(r => r.s.split('/').pop()))], lab = {};
  const { getJSON } = require('./d1-net');
  for (let i = 0; i < ids.length; i += 50) { const j = await getJSON('https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=labels&languages=en|vi&ids=' + ids.slice(i, i + 50).join('|'));
    for (const [k, e] of Object.entries((j && j.entities) || {})) lab[k] = { en: e.labels && e.labels.en && e.labels.en.value, vi: e.labels && e.labels.vi && e.labels.vi.value }; }
  for (const r of rows) { const iso = q2iso[r.k.split('/').pop()], m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(r.c), L = lab[r.s.split('/').pop()] || {}; if (!iso || !m || !L.en) continue;
    (out[iso] = out[iso] || new Map()).set(r.s, { n: { vi: L.vi || L.en, en: L.en }, ll: [+m[1], +m[2]], kind: 'whs' }); }
  return out;
}
async function pool(items, n, fn) { let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } })); }
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const cj = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/countries.json'))).countries, W = await whs(Object.fromEntries(cj.map(c => [c.qid, c.id]))), cityVi = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'data/i18n/city-vi.json'))); } catch (e) { return {}; } })();
  const cv = n => (cityVi.map || cityVi)[n] || n;
  const index = fs.existsSync(path.join(OUT, 'index.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'index.json'))) : {};
  const list = cj.filter(c => !only.length || only.includes(c.id));
  await pool(list.filter(c => only.length || !process.argv.includes('--resume') || !fs.existsSync(path.join(OUT, c.id + '.json'))), +(process.env.CONC || 5), async c => {
    const pts = [];
    let cities = []; try { cities = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/geo/c', c.id + '.json'))).cities || []; } catch (e) { /* không có */ }
    if (c.capital && c.capital.ll) pts.push({ n: { vi: c.capital.vi || c.capital.en, en: c.capital.en }, ll: c.capital.ll, kind: 'cap' });
    for (const k of cities) if (!pts.some(p => distM(p.ll, k.ll) < 8000)) pts.push({ n: { vi: cv(k.n), en: k.n }, ll: k.ll, kind: k.cap ? 'cap' : 'city' });
    for (const w of (W[c.id] || new Map()).values()) pts.push(w);
    const found = [], res = []; let net = 0;
    await pool(pts, 5, async (p, k) => { res[k] = await nearest(p.ll, p.kind === 'whs' ? [300, 1500] : [300, 2000, 5000]); });
    pts.forEach((p, k) => { const r = res[k]; if (r === undefined) { net++; return; }
      if (r && !found.some(f => distM(f.p, r.p) < 120)) found.push({ n: p.n, k: p.kind, id: r.id, p: r.p, d: r.d, by: r.by, at: r.at }); });
    const rank = { cap: 0, whs: 1, city: 2 }; found.sort((a, b) => rank[a.k] - rank[b.k] || a.d - b.d);
    const places = found.slice(0, 14);
    fs.writeFileSync(path.join(OUT, c.id + '.json'), JSON.stringify({ iso: c.id, source: 'Mapillary (CC BY-SA 4.0); điểm: Wikidata CC0 + Natural Earth', places }));
    index[c.id] = places.length; console.log(c.id, places.length + '/' + pts.length, net ? 'lỗi mạng ' + net : '');
    fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));
  });
  const ix = {}; for (const f of fs.readdirSync(OUT)) if (/^[A-Z]{3}\.json$/.test(f)) ix[f.slice(0, 3)] = JSON.parse(fs.readFileSync(path.join(OUT, f))).places.length; // dựng lại chỉ mục từ tệp (chạy song song không mất)
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(ix));
  console.log('xong, gọi API', calls);
})();
