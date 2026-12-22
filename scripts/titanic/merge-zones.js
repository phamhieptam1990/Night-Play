// Gộp data/zones-t3a.json + zones-t3b.json vào data/zones.json (giữ schema, bỏ id trùng, loại place id không có trong places.json). Chạy: node scripts/titanic/merge-zones.js
const fs = require('fs'), D = __dirname + '/../../landing/titanic/data/', rd = (f) => JSON.parse(fs.readFileSync(D + f, 'utf8'));
const main = rd('zones.json'), places = new Set(rd('places.json').places.map((p) => p.id)), seen = new Set(main.zones.map((z) => z.id));
let added = 0;
for (const f of ['zones-t3a.json', 'zones-t3b.json', 'zones-t3d.json']) for (const z of rd(f).zones) {
  if (seen.has(z.id)) continue; seen.add(z.id);
  const bad = (z.places || []).filter((p) => !places.has(p)); if (bad.length) console.warn(z.id, 'bỏ place không có:', bad.join(','));
  z.places = (z.places || []).filter((p) => places.has(p)); main.zones.push(z); added++;
}
// place trùng giữa khu cũ và khu chuyên biệt mới: giữ ở khu mới (từ bản đồ đến đúng phòng)
for (let i = 0; i < main.zones.length; i++) for (let j = i + 1; j < main.zones.length; j++) main.zones[i].places = main.zones[i].places.filter((p) => !main.zones[j].places.includes(p));
fs.writeFileSync(D + 'zones.json', JSON.stringify(main, null, 1) + '\n'); console.log('đã thêm', added, 'khu; tổng', main.zones.length);
