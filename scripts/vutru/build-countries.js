#!/usr/bin/env node
// D1: sinh landing/vu-tru/data/{countries.json, countries-vi.json, countries-en.json, panos.json, geo/*}
// Nguồn: Natural Earth (PD), Wikidata (CC0), Wikipedia REST (CC BY-SA 4.0), Wikimedia Commons (metadata). Cache: d1-net.js
const fs = require('fs'), path = require('path');
const geo = require('./d1-geo'), wd = require('./d1-wikidata'), sm = require('./d1-summary'), facts = require('./d1-facts');
const D = path.join(__dirname, '../../landing/vu-tru/data');
const PANO_RAW = '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/panos-raw.json';
const WDID = { XKS: 'XKX' };             // Wikidata -> mã trong trang
const CONT = { Asia: 'AS', Europe: 'EU', Africa: 'AF', 'North America': 'NA', 'South America': 'SA', Oceania: 'OC' };
// Thứ tự ưu tiên 20 nước "đặt chân" đợt 1 (nước có pano xác minh được chọn trước, còn lại lấp bằng nước dự phòng)
const LANDING = 'VNM JPN KOR CHN THA IND FRA ITA GBR DEU ESP EGY ZAF KEN USA CAN BRA PER AUS NZL ISL NOR MEX'.split(' ');
const flagEmoji = c => c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map(ch => 127397 + ch.charCodeAt(0))) : '';
const CONT_FIX = { MDV: 'AS', MUS: 'AF', SYC: 'AF' };
const LANG_FIX = { URY: [{ vi: 'tiếng Tây Ban Nha', en: 'Spanish' }] };
// Wikidata gộp cả lãnh thổ hải ngoại -> chỉnh tay cho các nước bị ảnh hưởng (chỉ ghi giá trị đã biết chắc)
const OVR = {
  USA: { langs: [{ vi: 'tiếng Anh', en: 'English' }], tz: ['UTC−05:00', 'UTC−06:00', 'UTC−07:00', 'UTC−08:00', 'UTC−09:00', 'UTC−10:00'] },
  HKG: { capital: { vi: 'Hồng Kông', en: 'Hong Kong', ll: [114.17, 22.32] } },
  FRA: { currency: [{ vi: 'Euro', en: 'euro', code: 'EUR' }] },
};
// Dân số: Wikidata có thể cũ -> nếu Ngân hàng Thế giới (CC BY 4.0) có năm mới hơn thì dùng
async function worldBank() {
  const j = await require('./d1-net').getJSON('https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrv=1&per_page=400');
  const o = {}; for (const r of (j && j[1]) || []) if (r.value && /^[A-Z]{3}$/.test(r.countryiso3code)) o[r.countryiso3code] = { pop: r.value, year: +r.date };
  return o;
}
const pick = (arr, fn) => (arr || []).map(fn).filter(Boolean);

(async () => {
  fs.mkdirSync(path.join(D, 'geo/c'), { recursive: true });
  console.log('1/5 bản đồ'); const G = await geo.build(path.join(D, 'geo'));
  console.log('2/5 Wikidata'); const sov = await wd.sovereigns();
  const isos = [...new Set([...sov, ...wd.TERR])]; const W = await wd.fetchAll(isos);
  const WB = await worldBank();
  for (const iso of isos) { const b = WB[WDID[iso] || iso] || WB[iso], w = W[iso]; if (b && w && (!w.pop || b.year > (w.popYear || 0))) { w.pop = b.pop; w.popYear = b.year; w.popSrc = 'World Bank'; } }
  console.log('3/5 Wikipedia'); const links = await sm.sitelinks(isos);
  const list = [];
  for (const iso of isos) {
    const w = W[iso]; if (!w) continue; const id = WDID[iso] || iso; const g = G.info[id]; const ne = g && g.ne;
    const cont = (ne && CONT[ne.cont]) || CONT_FIX[id] || null;
    const capNE = g && g.cities.find(c => c.cap);
    const cap = (w.capital || [])[0];
    const codes = new Set(pick(w.lang, l => l.code));
    const nat = (w.native || []).find(n => codes.has(n.l)) || (w.native || [])[0];
    const pop = w.pop || (ne && ne.pop) || null;
    const c = {
      id, iso2: w.iso2 || null, qid: w.qid, territory: wd.TERR.includes(iso) || undefined,
      name: { vi: w.vi || (ne && ne.vi) || w.en, en: w.en }, official: nat ? { n: nat.n, l: nat.l } : undefined,
      capital: cap ? { vi: cap.vi || cap.en, en: cap.en, ll: capNE ? capNE.ll : undefined, all: (w.capital || []).length > 1 ? w.capital.map(x => ({ vi: x.vi || x.en, en: x.en })) : undefined } : undefined,
      continent: cont, pop, popYear: w.pop ? w.popYear || null : 2019, area: w.area || null,
      density: pop && w.area ? +(pop / w.area).toFixed(1) : null,
      langs: (w.lang || []).length ? pick(w.lang, l => (l.vi || l.en) && { vi: l.vi || l.en, en: l.en || l.vi }) : (LANG_FIX[id] || []),
      currency: pick(w.cur, x => x.en && { vi: x.vi || x.en, en: x.en, code: x.code }),
      tz: (w.tz || []).filter(t => /^UTC[+−-]/.test(t)).length ? (w.tz || []).filter(t => /^UTC[+−-]/.test(t)).sort() : (w.tz || []).slice(0, 8), call: (w.call || []).slice(0, 2), tld: (w.tld || [])[0] || null,
      gdp: w.gdp ? { v: w.gdp, y: w.gdpYear || null } : (ne && ne.gdp && pop ? { v: Math.round(ne.gdp * 1e6 / pop), y: 2019, est: true } : undefined),
      flag: { emoji: flagEmoji(w.iso2), file: w.flag || null },
      greeting: facts.greeting(id) || undefined,
      center: g && g.center, bbox: g && g.bbox, cities: g && g.cities,
    };
    Object.assign(c, OVR[id] || {});
    if (c.gdp && c.gdp.est && ne && ne.pop) c.gdp.v = Math.round(ne.gdp * 1e6 / ne.pop);
    list.push(c);
  }
  list.sort((a, b) => a.name.en.localeCompare(b.name.en));
  const vn = (list.find(c => c.id === 'VNM') || {}).area; const mk = facts.makeFacts(list, vn);
  console.log('4/5 tóm tắt', list.length, 'nước');
  const textVi = {}, textEn = {};
  for (const c of list) {
    const l = links[c.id === 'XKX' ? 'XKS' : c.id] || {};
    const [sv, se] = [await sm.fetchSummary('vi', l.vi), await sm.fetchSummary('en', l.en)];
    const ft = mk(c);
    if (sv && sv.text) textVi[c.id] = { summary: sv.text, wiki: sv.url, facts: ft.map(f => f.vi) }; else textVi[c.id] = { facts: ft.map(f => f.vi) };
    if (se && se.text) textEn[c.id] = { summary: se.text, wiki: se.url, facts: ft.map(f => f.en) }; else textEn[c.id] = { facts: ft.map(f => f.en) };
  }
  // pano
  console.log('5/5 pano');
  const raw = fs.existsSync(PANO_RAW) ? JSON.parse(fs.readFileSync(PANO_RAW)) : {};
  const panos = {}; const missing = [];
  const BAD = /\b360\s*[x×]\s*\d{2,3}|cylindric|\bhalf\b|180°|stereograph|little planet|tiny planet|cubemap|cube map/i;
  const byId = Object.fromEntries(list.map(c => [c.id, c]));
  for (const [iso, arr0] of Object.entries(raw)) {
    const out = []; const bb = byId[iso] && byId[iso].bbox;
    const inside = f => !(f.lat != null && f.lon != null && bb) || (f.lon > bb[0] - 3 && f.lon < bb[2] + 3 && f.lat > bb[1] - 3 && f.lat < bb[3] + 3);
    const arr = arr0.filter(f => !BAD.test(f.title + ' ' + f.desc) && inside(f)).sort((a, b) => ((b.lat != null) - (a.lat != null)) || (Math.min(b.w, 16000) - Math.min(a.w, 16000)));
    for (const f of arr) { if (out.length >= 3) break; if (out.some(o => o.title.slice(0, 14) === f.title.slice(5, 19))) continue;
      out.push({ title: f.title.slice(5), page: f.page, file: f.url, w: f.w, h: f.h, author: f.author, license: f.license, licenseUrl: f.licenseUrl || null,
        credit: `${f.author || 'Unknown'} / Wikimedia Commons / ${f.license}`, name: { en: f.name || f.title.slice(5).replace(/\.[a-z]+$/i, '') }, desc: f.desc.slice(0, 240), lat: f.lat, lon: f.lon, date: f.date || null, verified: true }); }
    if (out.length) panos[iso] = out; else missing.push(iso);
  }
  const landing = []; for (const iso of LANDING) { if (landing.length < 23 && panos[iso]) landing.push(iso); }
  for (const iso of LANDING) { if (landing.length < 23 && !landing.includes(iso)) landing.push(iso); }
  const vnFirst = ['VNM', ...landing.filter(x => x !== 'VNM')].slice(0, 23);
  const L = new Set(vnFirst);
  for (const c of list) { if (L.has(c.id)) c.landing = true; c.panoCount = (panos[c.id] || []).length; }
  fs.writeFileSync(path.join(D, 'panos.json'), JSON.stringify({ note: 'Metadata xác minh từ Wikimedia Commons API (imageinfo/extmetadata). Chưa tải ảnh về.', landing: vnFirst, noPano: vnFirst.filter(i => !panos[i]), byCountry: panos }, null, 1));
  const core = list.map(c => { const { cities, bbox, center, ...r } = c; return { ...r, center, bbox, cities }; });
  fs.writeFileSync(path.join(D, 'countries.json'), JSON.stringify({ version: 1, generated: new Date().toISOString().slice(0, 10), license: 'Natural Earth (PD), Wikidata (CC0)', landing: vnFirst, countries: core }));
  fs.writeFileSync(path.join(D, 'countries-vi.json'), JSON.stringify({ source: 'Wikipedia (CC BY-SA 4.0)', lang: 'vi', text: textVi }));
  fs.writeFileSync(path.join(D, 'countries-en.json'), JSON.stringify({ source: 'Wikipedia (CC BY-SA 4.0)', lang: 'en', text: textEn }));
  console.log('xong', list.length, 'landing', vnFirst.join(' '));
})().catch(e => { console.error(e); process.exit(1); });
