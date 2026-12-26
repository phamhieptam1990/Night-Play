// Kiểm dữ liệu landing/rung-xanh/data. Chạy: node scripts/rungxanh/check-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/rung-xanh');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const err = [];
const bad = m => err.push(m);
const ZONES = ['tham-la', 'tang-bui', 'duoi-tan', 'tan', 'tang-vuot'];
const IUCN = ['LC', 'NT', 'VU', 'EN', 'CR', 'DD', 'NE'];
const MOVES = ['walk4', 'fly', 'crawl', 'climb', 'glide', 'hop'];
const ACTIVE = ['ngay', 'dem', 'ca-hai'], REGION = ['vn', 'amazon', 'chau-phi', 'taiga'];
const bi = (o, w) => { if (!o || !String(o.vi || '').trim() || !String(o.en || '').trim()) bad(w + ': thiếu vi/en'); };
const okUrl = s => s && /^https:\/\/[^\s]+\.[^\s]+/.test(s.url || '') && String(s.title || '').trim();
const zj = rd('data/zones.json');
const zmap = {};
zj.zones.forEach(z => {
  zmap[z.id] = z;
  ['name', 'light', 'humidity'].forEach(k => bi(z[k], 'tầng ' + z.id + ' ' + k));
  if (!(z.height && z.height.min < z.height.max)) bad('tầng ' + z.id + ': height sai');
  if (!(z.sources || []).some(okUrl)) bad('tầng ' + z.id + ': thiếu nguồn');
});
ZONES.forEach(z => { if (!zmap[z]) bad('thiếu tầng ' + z); });
const sp = rd('data/species.json').species;
if (sp.length < 35) bad('chỉ ' + sp.length + ' loài (cần >= 35)');
const ids = new Set(), perZone = {}, SID = new Set(sp.map(s => s.id));
let nvn = 0, n3d = 0;
const sounds = new Set(JSON.parse(fs.readFileSync(path.join(root, 'audio/sounds.json'), 'utf8')).map(x => x.speciesId));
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
    const z = zmap[s.zone], h = s.height;
    if (!(h && h.min >= 0 && h.min <= h.max)) bad(w + ': height sai');
    else if (h.max < z.height.min || h.min > z.height.max) bad(w + ': height không giao với tầng ' + s.zone);
  }
  if (!ACTIVE.includes(s.active)) bad(w + ': active lạ');
  if (!REGION.includes(s.region)) bad(w + ': region lạ'); else if (s.region === 'vn') nvn++;
  if (s.park === undefined) bad(w + ': thiếu park (null nếu không có)');
  if (!s.size || !(s.size.len_m > 0)) bad(w + ': thiếu size.len_m');
  if (!IUCN.includes(s.iucn)) bad(w + ': iucn lạ ' + s.iucn);
  if (s.vnRedList === undefined) bad(w + ': thiếu vnRedList (null nếu chưa có)');
  if (!MOVES.includes(s.move)) bad(w + ': move lạ ' + s.move);
  if (typeof s.bioluminescent !== 'boolean') bad(w + ': bioluminescent phải là bool');
  if (typeof s.has3d !== 'boolean') bad(w + ': has3d phải là bool'); else if (s.has3d) n3d++;
  if (s.has3d && !s.model) bad(w + ': has3d:true thiếu model');
  if (s.model && !fs.existsSync(path.join(root, 'models', s.model))) bad(w + ': thiếu models/' + s.model);
  if (s.sound && !sounds.has(s.sound)) bad(w + ': sound ' + s.sound + ' không có trong audio/sounds.json');
  ['vi', 'en'].forEach(l => {
    const a = s.facts && s.facts[l];
    if (!Array.isArray(a) || a.length < 2 || a.length > 4 || a.some(x => !String(x).trim())) bad(w + ': facts.' + l + ' cần 2-4 ý');
  });
  if (!Array.isArray(s.sources) || !s.sources.some(okUrl)) bad(w + ': thiếu nguồn https');
  else s.sources.forEach(x => { if (!okUrl(x)) bad(w + ': nguồn sai ' + JSON.stringify(x)); });
  if (s.kyLuc && (!s.kyLuc.year || !(s.kyLuc.sources || []).some(okUrl))) bad(w + ': kyLuc cần year + nguồn');
});
ZONES.forEach(z => { if ((perZone[z] || 0) < 4) bad('tầng ' + z + ' chỉ ' + (perZone[z] || 0) + ' loài (cần >= 4)'); });
if (nvn < 22) bad('chỉ ' + nvn + ' loài Việt Nam (cần >= 22)');
(zj.encounters || []).forEach(e => { bi(e.name, 'khu ' + e.id); (e.species || []).forEach(i => { if (!SID.has(i)) bad('khu ' + e.id + ': loài lạ ' + i); }); });
['img/NGUON.md', 'img/mascot.svg'].forEach(f => { if (!fs.existsSync(path.join(root, f))) bad('thiếu ' + f); });
['species', 'zones'].forEach(n => fs.readFileSync(path.join(root, 'data/' + n + '.json'), 'utf8').split('\n').forEach((l, i) => {
  if (l.length > 200) bad(n + '.json dòng ' + (i + 1) + ' dài ' + l.length);
}));
if (err.length) { console.log(err.join('\n')); process.exit(1); }
console.log('✓ dữ liệu đạt (' + sp.length + ' loài, ' + nvn + ' Việt Nam, ' + ZONES.map(z => z + ':' + perZone[z]).join(' ') + ')');
