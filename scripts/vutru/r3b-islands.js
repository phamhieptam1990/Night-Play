// R3b: Hoàng Sa / Trường Sa (Natural Earth 10m admin_0_disputed_areas, công cộng) -> landing/vu-tru/data/geo/vn-islands.json
// Chạy: node scripts/vutru/r3b-islands.js [đường-dẫn-ne_10m_admin_0_disputed_areas.geojson]  (không đối số thì tải về)
const fs = require('fs'), path = require('path');
const URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_disputed_areas.geojson';
const q = (n) => Math.round(n * 1000) / 1000;
(async () => {
  const src = process.argv[2], gj = JSON.parse(src ? fs.readFileSync(src) : await (await fetch(URL)).text());
  const NAMES = {
    paracel: { 'Paracel Is.': 1, id: 'hoang-sa', vi: 'Quần đảo Hoàng Sa', en: 'Hoang Sa (Paracel) Islands' },
    spratly: { 'Spratly Is.': 1, id: 'truong-sa', vi: 'Quần đảo Trường Sa', en: 'Truong Sa (Spratly) Islands' }
  };
  const out = { source: 'Natural Earth 10m admin_0_disputed_areas (public domain)', sea: { vi: 'Biển Đông', en: 'East Sea', ll: [112.5, 12.5] }, islands: [] };
  for (const k in NAMES) {
    const f = gj.features.find((x) => NAMES[k][x.properties.NAME]); if (!f) throw new Error(k);
    const polys = f.geometry.coordinates.map((p) => p.map((r) => r.map(([x, y]) => [q(x), q(y)])));
    const pts = polys.flatMap((p) => p[0]), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const bbox = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    out.islands.push({ id: NAMES[k].id, name: { vi: NAMES[k].vi, en: NAMES[k].en }, label: { vi: NAMES[k].vi + ' (Việt Nam)', en: NAMES[k].en + ' (Viet Nam)' }, owner: 'VNM', bbox, center: [q((bbox[0] + bbox[2]) / 2), q((bbox[1] + bbox[3]) / 2)], polys });
  }
  fs.writeFileSync(path.join(__dirname, '../../landing/vu-tru/data/geo/vn-islands.json'), JSON.stringify(out));
  console.log('ok', out.islands.map((i) => i.id + ':' + i.polys.length));
})();
