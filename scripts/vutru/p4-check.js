// P4/P5: (nước = Commons 360° thật, hoặc chỉ Mapillary data/places, hoặc cảnh minh hoạ) mọi file/fileM trong panos.json tồn tại, đúng 2:1 (file rộng ≥1920, fileM 2048), có vi/en, tác giả, giấy phép mở; cảnh `nature` ghi rõ; đủ 207 nước (mỗi nước ≥1 ảnh) — in số thật/minh hoạ/thiếu.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = path.join(__dirname, '../../landing/vu-tru'); const P = JSON.parse(fs.readFileSync(path.join(R, 'data/panos.json'))), C = JSON.parse(fs.readFileSync(path.join(R, 'data/countries.json'))).countries;
let bad = 0, n = 0, bytes = 0; const err = m => { bad++; console.log('LỖI', m); }, seen = new Set();
for (const [iso, arr] of Object.entries(P.byCountry)) for (const x of arr) {
  if (!x.name || !x.name.vi || !x.name.en) err(iso + ' thiếu tên vi/en ' + x.title);
  if (!x.author || !/^(CC0|CC BY|Public)/i.test(x.license || '') || /NC|ND/.test(x.license)) err(iso + ' giấy phép/tác giả ' + x.title);
  if (x.type === 'nature' && !/không phải|not a real/i.test((x.desc || '') + JSON.stringify(x.name) + (x.desc || ''))) err(iso + ' nature thiếu nhãn minh hoạ');
  if (!x.local) continue;
  for (const [k, w] of [['file', 1920], ['fileM', 2048]]) {
    const f = path.join(R, x[k] || '_'); if (!fs.existsSync(f)) { err('thiếu ' + x[k]); continue; } if (seen.has(f)) continue; seen.add(f); bytes += fs.statSync(f).size;
    const o = cp.execSync(`sips -g pixelWidth -g pixelHeight "${f}"`).toString(); const W = +o.match(/pixelWidth: (\d+)/)[1], H = +o.match(/pixelHeight: (\d+)/)[1];
    if (W !== 2 * H || (k === 'fileM' ? W !== w : W < w)) err(`${x[k]} ${W}x${H}`); n++;
  }
}
const MLY = P.mapillary || {}, has = c => (P.byCountry[c.id] || []).length > 0, isNat = c => has(c) && P.byCountry[c.id].every(x => x.type === 'nature');
const miss = C.filter(c => !has(c) && !MLY[c.id]).map(c => c.id), nat = C.filter(c => isNat(c) && !MLY[c.id]).length, mlyOnly = C.filter(c => !has(c) && MLY[c.id]).length;
const real = C.length - miss.length - nat - mlyOnly;
console.log(`nước: ${C.length} | ảnh 360° Commons/PH-thật ${real} | chỉ Mapillary (đứng tại chỗ) ${mlyOnly} | minh hoạ ${nat} | thiếu ${miss.length}${miss.length ? ' (' + miss.join(',') + ')' : ''} | tệp ${n}, ${(bytes / 1048576).toFixed(1)} MB`);
if (miss.length && !process.argv.includes('--partial')) err(miss.length + ' nước chưa có ảnh nào');
console.log(bad ? bad + ' lỗi' : '✓ ảnh đúng 2:1, tên vi/en, giấy phép đủ');
process.exit(bad ? 1 : 0);
