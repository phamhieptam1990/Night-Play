// D1: Natural Earth -> world-110.json (địa cầu) + geo/c/<ID>.json (bản đồ từng nước) + thành phố.
// Dùng: require('./d1-geo').build(outDir) -> { info:{ID:{bbox,center,cities,geo}} }
const fs = require('fs'), path = require('path');
const T = '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/tools/node_modules/';
const { topology } = require(T + 'topojson-server');
const { presimplify, simplify, quantile } = require(T + 'topojson-simplify');
const { getText } = require('./d1-net');
const NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const FIX = { KOS: 'XKX' };            // Natural Earth -> mã dùng trong trang
const WQ = +process.env.WQ || 0.45, CQ = +process.env.CQ || 0.25;
const R = n => JSON.parse(fs.readFileSync(n));

const idOf = p => { const a = p.ISO_A3 !== '-99' ? p.ISO_A3 : (p.ISO_A3_EH !== '-99' ? p.ISO_A3_EH : p.ADM0_A3); return FIX[a] || a; };
const polys = g => g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
const ringArea = r => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return Math.abs(s / 2); };
const bboxOf = ps => { let b = [180, 90, -180, -90]; for (const p of ps) for (const [x, y] of p[0]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
const q = (n, d) => Math.round(n * 10 ** d) / 10 ** d;
const qRing = (r, d) => { const o = []; for (const [x, y] of r) { const p = [q(x, d), q(y, d)]; const l = o[o.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) o.push(p); } return o.length >= 4 ? o : null; };
const qPoly = (p, d) => { const o = p.map(r => qRing(r, d)); return o[0] ? o.filter(Boolean) : null; };

// Phần "chính" để lấy khung nhìn: bỏ các mảnh nhỏ (đảo hải ngoại) dưới 3% mảnh lớn nhất
function mainParts(ps) { const a = ps.map(p => ringArea(p[0])); const m = Math.max(...a); return ps.filter((_, i) => a[i] >= m * 0.03); }
const REMOTE = { FRA: [-10, 40, 12, 52], NLD: [2, 50, 8, 54], NOR: [3, 57, 33, 72], DNK: [7, 54, 16, 58], USA: [-130, 23, -65, 50] };
function focusParts(id, ps) {
  const r = REMOTE[id]; const m = mainParts(ps);
  if (!r) return m;
  const f = m.filter(p => { const b = bboxOf([p]); return b[0] >= r[0] && b[2] <= r[2] && b[1] >= r[1] && b[3] <= r[3]; });
  return f.length ? f : m;
}

async function build(outDir) {
  const g110 = JSON.parse(await getText(NE + 'ne_110m_admin_0_countries.geojson', { gap: 300 }));
  const g50 = JSON.parse(await getText(NE + 'ne_50m_admin_0_countries.geojson', { gap: 300 }));
  const pp = JSON.parse(await getText(NE + 'ne_10m_populated_places_simple.geojson', { gap: 300 }));
  const f50 = g50.features.filter(f => f.geometry).map(f => ({ id: idOf(f.properties), p: f.properties, g: f.geometry }));
  const have110 = new Set(g110.features.map(f => idOf(f.properties)));

  // --- địa cầu 110m + nước nhỏ thiếu từ 50m (đã làm gọn) ---
  const small = [];
  const feats = g110.features.filter(f => f.geometry && idOf(f.properties) !== '-99').map(f => ({ type: 'Feature', id: idOf(f.properties), properties: {}, geometry: { type: f.geometry.type, coordinates: polys(f.geometry).map(p => qPoly(p, 3)).filter(Boolean) } }));
  for (const f of f50) if (!have110.has(f.id) && f.id !== '-99') {
    small.push(f.id);
    feats.push({ type: 'Feature', id: f.id, properties: {}, geometry: { type: 'MultiPolygon', coordinates: polys(f.g).map(p => qPoly(p, 3)).filter(Boolean) } });
  }
  feats.forEach(f => { if (f.geometry.type === 'Polygon') f.geometry.type = 'MultiPolygon'; });
  let topo = topology({ countries: { type: 'FeatureCollection', features: feats } }, 2e4);
  topo = presimplify(topo); topo = simplify(topo, quantile(topo, WQ));
  fs.writeFileSync(path.join(outDir, 'world-110.json'), JSON.stringify(topo));

  // --- thành phố ---
  const byC = {};
  for (const f of pp.features) {
    const p = f.properties; let id = p.adm0_a3; id = FIX[id] || id;
    (byC[id] = byC[id] || []).push({ n: p.nameascii || p.name, ll: [q(p.longitude, 3), q(p.latitude, 3)], pop: p.pop_max, cap: /Admin-0 capital/.test(p.featurecla) && !/alt/.test(p.featurecla) ? 1 : 0 });
  }
  const cities = id => {
    const l = (byC[id] || []).sort((a, b) => b.pop - a.pop); const cap = l.find(c => c.cap) || null;
    const out = []; if (cap) out.push(cap);
    for (const c of l) { if (out.length >= 5) break; if (c !== cap && !out.some(o => o.n === c.n)) out.push(c); }
    return out.map(c => ({ n: c.n, ll: c.ll, pop: c.pop, ...(c.cap ? { cap: 1 } : {}) }));
  };

  // --- từng nước 50m (+ láng giềng nhẹ) ---
  const info = {}; fs.mkdirSync(path.join(outDir, 'c'), { recursive: true });
  const all = f50.filter(f => f.id !== '-99');
  const seen = new Set();
  for (const f of all) {
    if (seen.has(f.id)) continue; seen.add(f.id);
    const ps = polys(f.g); const fp = focusParts(f.id, ps); const bb = bboxOf(fp);
    const pad = Math.max(bb[2] - bb[0], bb[3] - bb[1]) * 0.25 + 0.5;
    const ex = [bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad];
    const inEx = p => { const b = bboxOf([p]); return b[0] < ex[2] && b[2] > ex[0] && b[1] < ex[3] && b[3] > ex[1]; };
    const own = ps.filter(inEx).map(p => qPoly(p, 3)).filter(Boolean);
    const ext = Math.max(bb[2] - bb[0], bb[3] - bb[1]);
    const mk = (id, cs) => ({ type: 'Feature', id, properties: {}, geometry: { type: 'MultiPolygon', coordinates: cs } });
    const fl = [mk(f.id, own)];
    for (const o of all) {
      if (o.id === f.id) continue;
      const parts = focusParts(o.id, polys(o.g)).filter(inEx).map(p => qPoly(p, 3)).filter(Boolean);
      if (parts.length) fl.push(mk(o.id, parts));
    }
    let tp = topology({ c: { type: 'FeatureCollection', features: fl } }, 2e4);
    const w = Math.pow(ext * 0.0015, 2) / 2;
    tp = presimplify(tp); tp = simplify(tp, quantile(tp, CQ));
    const out = { id: f.id, bbox: bb.map(v => q(v, 2)), topo: tp, cities: cities(f.id) };
    fs.writeFileSync(path.join(outDir, 'c', f.id + '.json'), JSON.stringify(out));
    info[f.id] = { bbox: out.bbox, center: [q(f.p.LABEL_X, 2), q(f.p.LABEL_Y, 2)], cities: out.cities, ne: { type: f.p.TYPE, pop: f.p.POP_EST, gdp: f.p.GDP_MD, name: f.p.NAME, cont: f.p.CONTINENT, vi: f.p.NAME_VI } };
  }
  return { info, small };
}
module.exports = { build };
