// P4: chạy SAU build-countries.js. Gộp ảnh đã tải (p4-manifest.json) + metadata Commons vào data/panos.json, thêm tên địa danh vi/en, sim, panoCount.
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../../landing/vu-tru/data'), IMG = path.join(__dirname, '../../landing/vu-tru/img/pano');
const SP = '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/';
const RAW = { ...JSON.parse(fs.readFileSync(SP + 'panos-raw.json')), ...JSON.parse(fs.readFileSync(SP + 'p4-raw.json')) };
const SEL = require('./p4-select'), man = JSON.parse(fs.readFileSync(path.join(__dirname, 'p4-manifest.json')));
const NAME_OLD = { PRT: { vi: 'Porto', en: 'Porto' } };
const SIM = { VNM: 'halong' }; // cảnh dựng mô phỏng bổ sung (Vịnh Hạ Long) vì chưa có ảnh 360° thật của Hạ Long
const strip = t => t.slice(5);
const P = JSON.parse(fs.readFileSync(path.join(D, 'panos.json'))); const by = {};
for (const [iso, list] of Object.entries(man)) {
  by[iso] = [];
  for (const m of list) {
    const f = (RAW[iso] || []).find(x => x.title === m.title); if (!f) continue;
    const sel = SEL.find(s => s[0] === iso && [].concat(s[1]).some(t => f.title.slice(5).startsWith(t))); if (!sel) continue;
    if (!fs.existsSync(path.join(IMG, m.base + '.webp'))) continue;
    by[iso].push({ title: strip(f.title), page: f.page, file: `img/pano/${m.base}.webp`, fileM: `img/pano/${m.base}-m.webp`, orig: f.url.split('?')[0], w: f.w, h: f.h,
      author: f.author, license: f.license, licenseUrl: f.licenseUrl || null, credit: `${f.author || 'Unknown'} / Wikimedia Commons / ${f.license}`,
      name: { vi: sel[2], en: sel[3] }, desc: f.desc.slice(0, 240), lat: f.lat, lon: f.lon, date: f.date || null, verified: true, local: true });
  }
}
for (const [iso, arr] of Object.entries(P.byCountry)) { if (by[iso]) continue; by[iso] = arr.map(x => ({ ...x, name: { ...(x.name || {}), ...(NAME_OLD[iso] || {}) } })); }
for (const iso of Object.keys(by)) if (!by[iso].length) delete by[iso];
P.byCountry = by; P.sim = SIM;
P.noPano = P.landing.filter(i => !by[i]);
P.note = 'Metadata xác minh từ Wikimedia Commons API. Ảnh `local:true` đã tải về img/pano/ (file 4096x2048, fileM 2048x1024; sau sẽ chuyển R2). `orig` = URL gốc. `sim` = nước/địa danh dựng mô phỏng.';
fs.writeFileSync(path.join(D, 'panos.json'), JSON.stringify(P, null, 1));
const cj = JSON.parse(fs.readFileSync(path.join(D, 'countries.json')));
for (const c of cj.countries) c.panoCount = (by[c.id] || []).length;
fs.writeFileSync(path.join(D, 'countries.json'), JSON.stringify(cj));
console.log('panos', Object.entries(by).map(([k, v]) => k + ':' + v.length).join(' '), 'noPano', P.noPano.join(','));
