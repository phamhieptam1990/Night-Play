// P4: mọi file/fileM trong panos.json tồn tại, đúng 2:1, có vi/en, tác giả, giấy phép mở.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const R = path.join(__dirname, '../../landing/vu-tru'); const P = JSON.parse(fs.readFileSync(path.join(R, 'data/panos.json')));
let bad = 0, n = 0; const err = m => { bad++; console.log('LỖI', m); };
for (const [iso, arr] of Object.entries(P.byCountry)) for (const x of arr) {
  if (!x.name || !x.name.vi || !x.name.en) err(iso + ' thiếu tên vi/en ' + x.title);
  if (!x.author || !/^(CC0|CC BY|Public)/i.test(x.license || '') || /NC|ND/.test(x.license)) err(iso + ' giấy phép/tác giả ' + x.title);
  if (!x.local) continue;
  for (const [k, w] of [['file', 4096], ['fileM', 2048]]) {
    const f = path.join(R, x[k] || '_'); if (!fs.existsSync(f)) { err('thiếu ' + x[k]); continue; }
    const o = cp.execSync(`sips -g pixelWidth -g pixelHeight "${f}"`).toString(); const W = +o.match(/pixelWidth: (\d+)/)[1], H = +o.match(/pixelHeight: (\d+)/)[1];
    if (W !== 2 * H || W !== w) err(`${x[k]} ${W}x${H}`); n++;
  }
}
console.log(bad ? bad + ' lỗi' : `✓ ${n} ảnh đúng 2:1, tên vi/en, giấy phép đủ`);
process.exit(bad ? 1 : 0);
