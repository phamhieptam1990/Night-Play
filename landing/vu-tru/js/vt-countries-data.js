// Dữ liệu quốc gia dùng chung cho cảnh địa cầu và giao diện: nạp tệp, giải mã topo, point-in-polygon, tìm không dấu, giờ địa phương.
import { panoUrl } from './vt-remote.js';
const J = (u) => fetch(u).then((r) => (r.ok ? r.json() : Promise.reject(new Error(u))));
let cache = null, worldP = null, cityVi = {}; const detailP = {};
// Tên thành phố theo ngôn ngữ: vi lấy nhãn Wikidata (data/i18n/city-vi.json), thiếu thì giữ tên en. Gọi sau loadCountries().
export const cityName = (city, lang) => { const n = city && (city.n || city.name) || ''; return lang === 'vi' ? (cityVi[n] || n) : n; };

export function loadCountries() {
  if (cache) return cache;
  cache = Promise.all([J('data/countries.json'), J('data/countries-vi.json').catch(() => ({})), J('data/countries-en.json').catch(() => ({})), J('data/panos.json').catch(() => ({})), J('data/i18n/city-vi.json?v=2').catch(() => ({}))]).then(([c, vi, en, pn, cv]) => {
    cityVi = cv || {};
    const list = c.countries, byId = Object.fromEntries(list.map((x) => [x.id, x]));
    return { list, byId, landing: new Set(c.landing || []), text: { vi: (vi.text || {}), en: (en.text || {}) }, panos: pn.byCountry || {}, source: { vi: vi.source, en: en.source } };
  });
  return cache;
}
export const loadWorld = () => (worldP = worldP || J('data/geo/world-110.json'));
export const loadDetail = (id) => (detailP[id] = detailP[id] || J('data/geo/c/' + id + '.json').catch(() => null));

// topo không có transform: arcs là toạ độ [lon,lat] thật; chỉ số âm = đảo chiều
const arcPts = (topo, i) => (i < 0 ? topo.arcs[~i].slice().reverse() : topo.arcs[i]);
const ring = (topo, idxs) => { const p = []; idxs.forEach((i) => { const a = arcPts(topo, i); p.push(...(p.length ? a.slice(1) : a)); }); return p; };
// trả mảng đa giác; mỗi đa giác = [vành ngoài, ...lỗ]; mỗi vành = [[lon,lat],...]
export function geomPolys(topo, g) { return g.type === 'Polygon' ? [g.arcs.map((r) => ring(topo, r))] : g.arcs.map((p) => p.map((r) => ring(topo, r))); }
export const topoGeoms = (topo, obj) => topo.objects[obj || Object.keys(topo.objects)[0]].geometries;

const inRing = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const inPoly = (p, x, y) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y));
// chỉ mục tra cứu: mọi đa giác của 110m kèm bbox
export function buildIndex(topo) {
  const items = [];
  topoGeoms(topo).forEach((g) => geomPolys(topo, g).forEach((poly) => {
    let x0 = 999, x1 = -999, y0 = 999, y1 = -999; poly[0].forEach(([x, y]) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; });
    items.push({ id: g.id, poly, b: [x0, y0, x1, y1] });
  }));
  return { items, at(lon, lat) { for (const it of items) if (lon >= it.b[0] && lon <= it.b[2] && lat >= it.b[1] && lat <= it.b[3] && inPoly(it.poly, lon, lat)) return it.id; return null; } };
}

export const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
export function searchCountries(data, q, cont) {
  const f = fold(q.trim());
  return data.list.filter((c) => (!cont || c.continent === cont) && (!f || fold(c.name.vi + ' ' + c.name.en + ' ' + (c.official && c.official.n || '') + ' ' + c.id + ' ' + c.iso2).includes(f)))
    .sort((a, b) => fold(a.name.vi).localeCompare(fold(b.name.vi)));
}
export const panoFor = (data, id, i = 0) => { const a = data.panos[id]; const p = Array.isArray(a) ? a[i] : (i ? null : a); return p && (p.file || p.local || p.url || p.src) ? { ...p, src: panoUrl(p.file || p.local || p.url || p.src) } : null; };

// múi giờ: chọn múi gần kinh độ thủ đô nhất; trả {label, minutes}
export function tzOf(c) {
  const list = (c.tz || []).map((s) => { const m = /UTC([+\-−])(\d\d):?(\d\d)?/.exec(s); return m ? { label: s, min: (m[1] === '+' ? 1 : -1) * (+m[2] * 60 + +(m[3] || 0)) } : null; }).filter(Boolean);
  if (!list.length) return null; const lon = c.capital && c.capital.ll ? c.capital.ll[0] : c.center ? c.center[0] : 0;
  list.sort((a, b) => Math.abs(a.min - lon * 4) - Math.abs(b.min - lon * 4)); return { ...list[0], n: list.length };
}
export function localTime(min, lang) {
  return new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' }).format(new Date(Date.now() + min * 60000));
}
