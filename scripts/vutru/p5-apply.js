// P5: gộp ảnh đã tải (sel.json + sel-nature.json) vào data/panos.json (giữ nguyên ảnh P4), cập nhật panoCount trong countries.json.
// Chạy SAU build-countries.js, p5-select.js, p5-fetch.js (và p5-nature.js + p5-fetch với P5_SEL=sel-nature.json).
const fs = require('fs'), path = require('path');
const SP = process.env.P5 || '/private/tmp/claude-501/s/823909885428/scratchpad/p5', D = path.join(__dirname, '../../landing/vu-tru/data'), IMG = path.join(__dirname, '../../landing/vu-tru/img/pano');
const P = JSON.parse(fs.readFileSync(D + '/panos.json')), sel = JSON.parse(fs.readFileSync(SP + '/sel.json')), by = P.byCountry;
const sizeOf = f => { const b = fs.readFileSync(path.join(IMG, f)); return b.length; };
let added = 0;
for (const s of sel) {
  if (!fs.existsSync(path.join(IMG, s.base + '.webp')) || !fs.existsSync(path.join(IMG, s.base + '-m.webp'))) continue;
  const arr = (by[s.iso] = by[s.iso] || []); if (arr.some(x => x.title === s.title)) continue;
  arr.push({ title: s.title, page: s.page, file: `img/pano/${s.base}.webp`, fileM: `img/pano/${s.base}-m.webp`, orig: s.url.split('?')[0], w: s.w, h: s.h, author: s.author, license: s.license, licenseUrl: s.licenseUrl,
    credit: `${s.author || 'Unknown'} / Wikimedia Commons / ${s.license}`, name: s.name, desc: s.desc, lat: s.lat, lon: s.lon, date: s.date, verified: true, local: true }); added++;
}
if (fs.existsSync(SP + '/nature-map.json')) { // dự phòng: cảnh thiên nhiên minh hoạ (CC0), không phải địa điểm thật
  const nm = JSON.parse(fs.readFileSync(SP + '/nature-map.json'));
  for (const [iso, k] of Object.entries(nm.map)) {
    if ((by[iso] || []).length || !fs.existsSync(path.join(IMG, `nature-${k}.webp`))) continue; const inf = nm.info.find(x => x.kind === k), K = nm.kinds[k];
    by[iso] = [{ type: 'nature', title: inf.name, page: 'https://polyhaven.com/a/' + inf.id, file: `img/pano/nature-${k}.webp`, fileM: `img/pano/nature-${k}-m.webp`, orig: inf.dl, w: 8192, h: 4096, author: inf.author + ' (Poly Haven)', license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', credit: `${inf.author} / Poly Haven / CC0`, name: { vi: 'Cảnh minh hoạ: ' + K[1], en: 'Illustration: ' + K[2] }, desc: 'Cảnh thiên nhiên minh hoạ, không phải địa điểm thật của nước này', verified: true, local: true }]; added++;
  }
}
for (const k of Object.keys(by)) if (!by[k].length) delete by[k];
P.mapillary = fs.existsSync(D + '/places/index.json') ? Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(D + '/places/index.json'))).filter(([, n]) => n > 0)) : {}; // nguồn "mapillary": số điểm đặt chân từng nước (data/places/<ISO3>.json, chạm đâu đứng đó)
P.noPano = P.landing.filter(i => !by[i]); P.note = 'Metadata Wikimedia Commons API (P4/P5) + Poly Haven (cảnh minh hoạ type:"nature"). Ảnh local:true ở img/pano/ (sau lên R2). `type` vắng = 360° thật; "flat" = ảnh thường; "nature" = cảnh thiên nhiên minh hoạ, KHÔNG phải địa điểm thật. `orig` = URL gốc. `sim` = mô phỏng dựng.';
fs.writeFileSync(D + '/panos.json', JSON.stringify(P, null, 1));
// bảng nguồn P5 -> NGUON-DATA.md (giữa 2 dấu <!-- P5 -->), sinh lại mỗi lần chạy
const p4n = new Set(fs.readFileSync(D + '/NGUON-DATA.md', 'utf8').split('<!-- P5:BEGIN -->')[0].split('\n').filter(l => /^\| [A-Z]{3}-\d+ \|/.test(l)).map(l => l.split('|')[1].trim()));
const rows = []; for (const [iso, arr] of Object.entries(by)) for (const x of arr) { const b = (x.file || '').replace(/^img\/pano\//, '').replace(/\.webp$/, ''); if (!x.local || p4n.has(b) || x.type === 'nature') continue;
  rows.push(`| ${b} | ${x.name.vi} | ${(x.author || '').replace(/\|/g, '/').slice(0, 40)} | ${x.license} | ${x.page} |`); }
const nrows = Object.values(by).flat().filter(x => x.type === 'nature').map(x => x.file).filter((f, i, a) => a.indexOf(f) === i).map(f => { const x = Object.values(by).flat().find(y => y.file === f); return `| ${f.replace('img/pano/', '')} | ${x.name.vi} | ${x.author} | CC0 | ${x.page} |`; });
const doc = fs.readFileSync(D + '/NGUON-DATA.md', 'utf8'), blk = `<!-- P5:BEGIN -->\n## Ảnh 360° đợt P5 (${rows.length} ảnh Commons + ${nrows.length} cảnh minh hoạ Poly Haven)\nSinh bởi p5-apply.js (đừng sửa tay). Commons: ảnh 360° duyệt tay từng tấm (p5-names.json), giữ ghi công + link; bản dẫn xuất cùng giấy phép. Nước thiếu ảnh Commons dùng Mapillary (data/places, nguồn "mapillary" trong panos.json) hoặc, nếu không có cả hai, cảnh thiên nhiên minh hoạ CC0 gắn nhãn "không phải địa điểm thật".\n\n| Mã | Địa danh (vi) | Tác giả | Giấy phép | Trang gốc |\n|---|---|---|---|---|\n${rows.join('\n')}\n${nrows.join('\n')}\n<!-- P5:END -->`;
fs.writeFileSync(D + '/NGUON-DATA.md', /<!-- P5:BEGIN -->/.test(doc) ? doc.replace(/<!-- P5:BEGIN -->[\s\S]*<!-- P5:END -->/, blk) : doc.trimEnd() + '\n\n' + blk + '\n');
const cj = JSON.parse(fs.readFileSync(D + '/countries.json')); for (const c of cj.countries) c.panoCount = (by[c.id] || []).length; fs.writeFileSync(D + '/countries.json', JSON.stringify(cj));
const real = Object.entries(by).filter(([, a]) => a.some(x => !x.type || x.type === '360')).length, nat = Object.entries(by).filter(([, a]) => a.every(x => x.type === 'nature')).length;
console.log('thêm', added, '| nước có ảnh', Object.keys(by).length, '(thật', real, ', minh hoạ', nat + ')', '| tổng ảnh', Object.values(by).flat().length);
