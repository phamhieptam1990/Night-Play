#!/usr/bin/env node
// D1: kiểm dữ liệu quốc gia (đủ số nước, tên vi+en, thủ đô, dân số, geometry khớp ISO, tóm tắt, pano). In danh sách thiếu.
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../../landing/vu-tru/data');
const J = f => JSON.parse(fs.readFileSync(path.join(D, f)));
const cs = J('countries.json'), vi = J('countries-vi.json').text, en = J('countries-en.json').text, pn = J('panos.json');
const world = J('geo/world-110.json'); const wIds = new Set(world.objects.countries.geometries.map(g => g.id));
const list = cs.countries; const sov = list.filter(c => !c.territory);
const miss = {}; const add = (k, id) => (miss[k] = miss[k] || []).push(id);
let bad = 0;
for (const c of list) {
  if (!c.name.vi || !c.name.en) add('tên vi/en', c.id);
  if (!c.capital) add('thủ đô', c.id);
  if (!c.pop) add('dân số', c.id);
  if (!c.area) add('diện tích', c.id);
  if (!c.continent) add('châu lục', c.id);
  if (!c.flag.file) add('cờ', c.id);
  if (!fs.existsSync(path.join(D, 'geo/c', c.id + '.json'))) add('geo/c', c.id);
  if (!wIds.has(c.id)) add('có trong world-110', c.id);
  if (!vi[c.id] || !vi[c.id].summary) add('tóm tắt vi', c.id);
  if (!en[c.id] || !en[c.id].summary) add('tóm tắt en', c.id);
  if (!(vi[c.id].facts || []).length) add('facts', c.id);
}
const land = list.filter(c => c.landing);
console.log(`nước: ${list.length} (chủ quyền ${sov.length}, lãnh thổ ${list.length - sov.length}); landing ${land.length} (đầu: ${cs.landing[0]}); pano xác minh: ${Object.keys(pn.byCountry).length} nước, ${Object.values(pn.byCountry).reduce((s, a) => s + a.length, 0)} ảnh`);
console.log(`tóm tắt vi ${list.filter(c => vi[c.id].summary).length}/${list.length}, en ${list.filter(c => en[c.id].summary).length}/${list.length}`);
for (const [k, v] of Object.entries(miss)) { console.log('THIẾU', k, v.length, v.join(' ')); if (!['châu lục', 'cờ', 'tóm tắt vi', 'tóm tắt en', 'diện tích', 'thủ đô'].includes(k)) bad++; }
if (sov.length < 190) { console.log('LỖI: thiếu nước chủ quyền'); bad++; }
const sz = f => (fs.statSync(path.join(D, f)).size / 1024).toFixed(0) + 'KB';
console.log('dung lượng:', ['countries.json', 'countries-vi.json', 'countries-en.json', 'panos.json', 'geo/world-110.json'].map(f => f + ' ' + sz(f)).join(', '));
process.exit(bad ? 1 : 0);
