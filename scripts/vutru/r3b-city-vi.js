// R3b: tên thành phố tiếng Việt (nhãn Wikidata) -> landing/vu-tru/data/i18n/city-vi.json { "Tên en trong dữ liệu": "Tên vi" } (chỉ khi khác).
// Chạy: node scripts/vutru/r3b-city-vi.js  (cần mạng, gọi query.wikidata.org)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/vu-tru/data');
const want = new Map(); // tên -> [lon,lat]
for (const f of fs.readdirSync(root + '/geo/c')) for (const c of JSON.parse(fs.readFileSync(root + '/geo/c/' + f)).cities || []) if (!want.has(c.n)) want.set(c.n, c.ll);
for (const c of JSON.parse(fs.readFileSync(root + '/countries.json')).countries) for (const k of c.cities || []) if (!want.has(k.n)) want.set(k.n, k.ll);
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const MANUAL = { 'Can Tho': 'Cần Thơ', Hue: 'Huế', 'Nha Trang': 'Nha Trang' }; // Wikidata thiếu nhãn vi khớp tên
(async () => {
  const names = [...want.keys()], out = {};
  for (let i = 0; i < names.length; i += 25) {
    const part = names.slice(i, i + 25);
    const sparql = 'SELECT ?n ?vi ?co WHERE { VALUES ?n { ' + part.map((n) => '"' + esc(n) + '"@en').join(' ') + ' } ?c rdfs:label ?n; wdt:P1082 ?p; wdt:P625 ?co; rdfs:label ?vi . FILTER(lang(?vi)="vi") }';
    for (let t = 0; t < 4; t++) {
      try {
        const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(sparql), { headers: { 'User-Agent': 'vutru-build/1.0', Accept: 'application/sparql-results+json' } });
        if (!r.ok) throw new Error(r.status); const j = await r.json(); const best = {};
        for (const b of j.results.bindings) {
          const m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.co.value); if (!m) continue; const n = b.n.value, ll = want.get(n), d = Math.abs(+m[1] - ll[0]) + Math.abs(+m[2] - ll[1]);
          if (d < 0.4 && (!best[n] || d < best[n][0])) best[n] = [d, b.vi.value];
        }
        for (const n in best) { const v = best[n][1].replace(/^Thành phố Hồ Chí Minh$/, 'TP. Hồ Chí Minh').replace(/^(Thành phố|Thủ đô) (?!Hồ)/, ''); if (v !== n) out[n] = v; }
        break;
      } catch (e) { await new Promise((r) => setTimeout(r, 3000)); }
    }
  }
  Object.assign(out, MANUAL);
  fs.writeFileSync(root + '/i18n/city-vi.json', JSON.stringify(out, null, 0));
  console.log('tên', want.size,  'có vi khác en', Object.keys(out).length);
})();
