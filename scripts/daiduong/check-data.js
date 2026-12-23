// Kiểm dữ liệu landing/dai-duong/data. Chạy: node scripts/daiduong/check-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/dai-duong');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const err = [];
const bad = m => err.push(m);
const ZONES = ['sang', 'chang-vang', 'nua-dem', 'vuc-tham', 'ranh'];
const IUCN = ['LC', 'NT', 'VU', 'EN', 'CR', 'DD', 'NE'];
const MOVES = ['swim', 'school', 'crawl', 'fly', 'walk4'];
const bi = (o, w) => { if (!o || !String(o.vi || '').trim() || !String(o.en || '').trim()) bad(w + ': thiếu vi/en'); };
const okUrl = s => s && /^https:\/\/[^\s]+\.[^\s]+/.test(s.url || '') && String(s.title || '').trim();
const zj = rd('data/zones.json');
const zmap = {};
zj.zones.forEach(z => {
  zmap[z.id] = z;
  bi(z.name, 'zone ' + z.id + ' name'); bi(z.light, 'zone ' + z.id + ' light');
  if (!(z.depth.min < z.depth.max)) bad('zone ' + z.id + ': depth sai');
  if (!z.temp || z.temp.minC === undefined || !z.pressure || !z.pressure.minAtm) bad('zone ' + z.id + ': thiếu temp/pressure');
  if (!(z.sources || []).some(okUrl)) bad('zone ' + z.id + ': thiếu nguồn');
});
ZONES.forEach(z => { if (!zmap[z]) bad('thiếu vùng ' + z); });
const sp = rd('data/species.json').species;
if (sp.length < 30) bad('chỉ ' + sp.length + ' loài (cần >= 30)');
const ids = new Set(), perZone = {}, SID = new Set(sp.map(s => s.id));
let n3d = 0;
sp.forEach(s => {
  const w = 'loài ' + s.id;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) bad(w + ': id không kebab-case');
  if (ids.has(s.id)) bad(w + ': trùng id'); ids.add(s.id);
  bi(s.name, w + ' name'); bi(s.diet, w + ' diet'); bi(s.habitat, w + ' habitat');
  if (!s.sci || !String(s.sci).trim()) bad(w + ': thiếu sci');
  if (!s.group) bad(w + ': thiếu group');
  if (!zmap[s.zone]) bad(w + ': zone lạ ' + s.zone);
  else {
    perZone[s.zone] = (perZone[s.zone] || 0) + 1;
    const z = zmap[s.zone];
    if (!(s.depth && s.depth.min >= 0 && s.depth.min <= s.depth.max)) bad(w + ': depth sai');
    else if (s.depth.max < z.depth.min || s.depth.min > z.depth.max) bad(w + ': depth không giao với vùng ' + s.zone);
  }
  if (!s.size || !(s.size.len_m > 0)) bad(w + ': thiếu size.len_m');
  if (!IUCN.includes(s.iucn)) bad(w + ': iucn lạ ' + s.iucn);
  if (s.vnRedList === undefined) bad(w + ': thiếu vnRedList (null nếu chưa có)');
  if (!MOVES.includes(s.move)) bad(w + ': move lạ ' + s.move);
  if (typeof s.bioluminescent !== 'boolean') bad(w + ': bioluminescent phải là bool');
  if (typeof s.has3d !== 'boolean') bad(w + ': has3d phải là bool'); else if (s.has3d) n3d++;
  ['vi', 'en'].forEach(l => {
    const a = s.facts && s.facts[l];
    if (!Array.isArray(a) || a.length < 2 || a.length > 4 || a.some(x => !String(x).trim())) bad(w + ': facts.' + l + ' cần 2-4 ý');
  });
  if (!Array.isArray(s.sources) || !s.sources.length || !s.sources.some(okUrl)) bad(w + ': thiếu nguồn https');
  else s.sources.forEach(x => { if (!okUrl(x)) bad(w + ': nguồn sai ' + JSON.stringify(x)); });
  if (s.model && !fs.existsSync(path.join(root, 'models', s.model))) bad(w + ': thiếu models/' + s.model);
  if (s.kyLuc) {
    if (!s.kyLuc.year || !(s.kyLuc.sources || []).some(okUrl)) bad(w + ': kyLuc cần year + nguồn');
  }
});
ZONES.forEach(z => { if ((perZone[z] || 0) < 3) bad('vùng ' + z + ' chỉ ' + (perZone[z] || 0) + ' loài (cần >= 3)'); });
if (n3d < 6 || n3d > 20) bad('has3d = ' + n3d + ' (kỳ vọng 6-20)');
(zj.encounters || []).forEach(e => { bi(e.name, 'khu ' + e.id); (e.species || []).forEach(i => { if (!SID.has(i)) bad('khu ' + e.id + ': loài lạ ' + i); }); });
const img = path.join(root, 'img/NGUON.md');
if (!fs.existsSync(img)) bad('thiếu img/NGUON.md');
['species', 'zones'].forEach(n => fs.readFileSync(path.join(root, 'data/' + n + '.json'), 'utf8').split('\n').forEach((l, i) => {
  if (l.length > 200) bad(n + '.json dòng ' + (i + 1) + ' dài ' + l.length);
}));
if (err.length) { console.log(err.join('\n')); process.exit(1); }
console.log('✓ dữ liệu đạt (' + sp.length + ' loài, ' + n3d + ' có 3D, ' + ZONES.map(z => z + ':' + perZone[z]).join(' ') + ')');
