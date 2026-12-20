// Sinh data/stars.json từ HYG v4.1 (CC BY-SA 4.0, từ Hipparcos/Yale/Gliese): sao mag<5.9, gọn [ra(°*100), dec(°*100), mag*100, B-V*100].
// Dùng: node scripts/vutru/build-stars.js <hygdata_v41.csv> <ra stars.json>
const fs = require('fs');
const [src, out] = process.argv.slice(2);
const lines = fs.readFileSync(src, 'utf8').split('\n'); const head = lines[0].replace(/"/g, '').split(',');
const ix = n => head.indexOf(n); const I = { ra: ix('ra'), dec: ix('dec'), mag: ix('mag'), ci: ix('ci'), proper: ix('proper'), con: ix('con') };
const stars = [], names = [];
for (let i = 2; i < lines.length; i++) {
  const c = lines[i].split(','); if (c.length < 20) continue;
  const mag = parseFloat(c[I.mag]); if (!(mag < 5.9)) continue;
  const ci = parseFloat(c[I.ci]); const ra = parseFloat(c[I.ra]) * 15, dec = parseFloat(c[I.dec]);
  stars.push([Math.round(ra * 100), Math.round(dec * 100), Math.round(mag * 100), Math.round((isNaN(ci) ? 0.6 : ci) * 100)]);
  const nm = c[I.proper].replace(/"/g, ''); if (nm && mag < 2.2) names.push([nm, +ra.toFixed(2), +dec.toFixed(2), +mag.toFixed(2)]);
}
fs.writeFileSync(out, JSON.stringify({ src: 'HYG v4.1 (astronexus) CC BY-SA 4.0', stars, names }));
console.log(stars.length, 'sao', names.length, 'tên');
