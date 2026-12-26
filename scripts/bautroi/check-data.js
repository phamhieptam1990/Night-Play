// Kiểm dữ liệu landing/bau-troi/data. Chạy: node scripts/bautroi/check-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/bau-troi');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const err = [];
const bad = m => err.push(m);
const ZONES = ['sat-dat', 'thap', 'trung', 'cao', 'ky-luc'];
const IUCN = ['LC', 'NT', 'VU', 'EN', 'CR', 'DD', 'NE'];
const FLIGHT = ['vo-canh', 'luon', 'bo-nhao', 'lo-lung', 'luot'];
const ACTIVE = ['ngay', 'dem', 'chang-vang'];
const REGION = ['vn', 'chau-a', 'chau-au', 'chau-phi', 'chau-my', 'cuc', 'toan-cau'];
const bi = (o, w) => { if (!o || !String(o.vi || '').trim() || !String(o.en || '').trim()) bad(w + ': thiếu vi/en'); };
const okUrl = s => s && /^https:\/\/[^\s]+\.[^\s]+/.test(s.url || '') && String(s.title || '').trim();
const zj = rd('data/zones.json');
const zmap = {};
zj.zones.forEach(z => {
  zmap[z.id] = z;
  ['name', 'oxygen', 'desc'].forEach(k => bi(z[k], 'tầng ' + z.id + ' ' + k));
  if (!(z.height && z.height.min < z.height.max)) bad('tầng ' + z.id + ': height sai');
  if (!z.temperature || !z.pressure) bad('tầng ' + z.id + ': thiếu temperature/pressure');
  if (!(z.sources || []).some(okUrl)) bad('tầng ' + z.id + ': thiếu nguồn');
});
ZONES.forEach(z => { if (!zmap[z]) bad('thiếu tầng ' + z); });
const sp = rd('data/species.json').species;
if (sp.length < 35) bad('chỉ ' + sp.length + ' loài (cần >= 35)');
const ids = new Set(), perZone = {}, SID = new Set(sp.map(s => s.id));
let nvn = 0, nKL = 0, nModel = 0;
sp.forEach(s => {
  const w = 'loài ' + s.id;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) bad(w + ': id không kebab-case');
  if (ids.has(s.id)) bad(w + ': trùng id'); ids.add(s.id);
  bi(s.name, w + ' name'); bi(s.diet, w + ' diet'); bi(s.habitat, w + ' habitat');
  if (!s.sci || !String(s.sci).trim()) bad(w + ': thiếu sci');
  if (!s.group) bad(w + ': thiếu group');
  const a = s.altitude;
  if (!zmap[s.zone]) bad(w + ': zone lạ ' + s.zone);
  else {
    perZone[s.zone] = (perZone[s.zone] || 0) + 1;
    if (!(a && a.min >= 0 && a.min <= a.max)) bad(w + ': altitude sai');
    else if (a.max < zmap[s.zone].height.min || a.min > zmap[s.zone].height.max) bad(w + ': altitude không giao tầng ' + s.zone);
  }
  if (a && typeof a.est !== 'boolean') bad(w + ': altitude.est phải là bool');
  if (!FLIGHT.includes(s.flight)) bad(w + ': flight lạ ' + s.flight);
  if (!ACTIVE.includes(s.active)) bad(w + ': active lạ');
  if (!REGION.includes(s.region)) bad(w + ': region lạ ' + s.region); else if (s.region === 'vn') nvn++;
  if (s.park === undefined) bad(w + ': thiếu park (null nếu không có)');
  if (!s.size || !(s.size.len_m > 0)) bad(w + ': thiếu size.len_m');
  if (!IUCN.includes(s.iucn)) bad(w + ': iucn lạ ' + s.iucn);
  if (s.vnRedList === undefined) bad(w + ': thiếu vnRedList (null nếu chưa có)');
  if (s.model) {
    nModel++;
    if (!fs.existsSync(path.join(root, 'models', s.model))) bad(w + ': không có tệp mô hình ' + s.model);
    if (s.has3d !== true) bad(w + ': có model thì has3d phải true');
    if (s.modelNote) bi(s.modelNote, w + ' modelNote');
  } else if (s.has3d !== false) bad(w + ': không model thì has3d phải false');
  // mô hình cò/hải âu cũ đã loại; chỉ nhận mô hình mới dáng đứng (stand: không bay, không đàn)
  if (!s.stand && s.model !== 'hai-au-lon.glb' && /cò|hải âu|co-trang|hai-au/i.test(String(s.model)))   // hai-au-lon: bản dựng mới 25/12 bad(w + ': không gán mô hình cò/hải âu (đã loại)');
  if (s.gliderNote === undefined && s.flight === 'luot') bad(w + ': loài lượn cần gliderNote');
  ['vi', 'en'].forEach(l => {
    const f = s.facts && s.facts[l];
    if (!Array.isArray(f) || f.length < 2 || f.length > 4 || f.some(x => !String(x).trim())) bad(w + ': facts.' + l + ' cần 2-4 ý');
  });
  if (!Array.isArray(s.sources) || !s.sources.some(okUrl)) bad(w + ': thiếu nguồn https');
  else s.sources.forEach(x => { if (!okUrl(x)) bad(w + ': nguồn sai ' + JSON.stringify(x)); });
  if (s.kyLuc) {
    nKL++;
    const k = s.kyLuc;
    if (!(k.year || k.yearNote)) bad(w + ': kyLuc cần year hoặc yearNote');
    bi({ vi: k.value, en: k.en }, w + ' kyLuc');
    if (!(k.sources || []).some(okUrl)) bad(w + ': kyLuc cần nguồn');
  }
  if (s.migration) {
    bi(s.migration.route, w + ' migration.route');
    if (!(s.migration.sources || []).some(okUrl)) bad(w + ': migration cần nguồn');
  }
});
if (!sp.find(s => s.id === 'cat-lon' && s.kyLuc)) bad('thiếu kỷ lục tốc độ cắt lớn');
if (!sp.find(s => s.id === 'ken-ken-ruppell' && s.kyLuc && s.kyLuc.m === 11300)) bad('thiếu kỷ lục kền kền Rüppell 11.300 m');
ZONES.forEach(z => { if ((perZone[z] || 0) < 3) bad('tầng ' + z + ' chỉ ' + (perZone[z] || 0) + ' loài (cần >= 3)'); });
if (nvn < 15) bad('chỉ ' + nvn + ' loài Việt Nam (cần >= 15)');
const need = ['tram-chim', 'xuan-thuy', 'himalaya', 'duong-bay-a-uc', 'hang-doi', 'dong-co-buom'];
need.forEach(i => { if (!(zj.encounters || []).some(e => e.id === i)) bad('thiếu encounter ' + i); });
(zj.encounters || []).forEach(e => {
  bi(e.name, 'khu ' + e.id); bi(e.desc, 'khu ' + e.id + ' desc');
  if (!(e.sources || []).some(okUrl)) bad('khu ' + e.id + ': thiếu nguồn');
  (e.species || []).forEach(i => { if (!SID.has(i)) bad('khu ' + e.id + ': loài lạ ' + i); });
});
['img/NGUON.md', 'img/mascot.svg'].forEach(f => { if (!fs.existsSync(path.join(root, f))) bad('thiếu ' + f); });
['species', 'zones'].forEach(n => fs.readFileSync(path.join(root, 'data/' + n + '.json'), 'utf8').split('\n').forEach((l, i) => {
  if (l.length > 200) bad(n + '.json dòng ' + (i + 1) + ' dài ' + l.length);
}));
if (err.length) { console.log(err.join('\n')); process.exit(1); }
console.log('✓ dữ liệu đạt (' + sp.length + ' loài, ' + nvn + ' Việt Nam, ' + nKL + ' kỷ lục, ' + nModel + ' có mô hình, ' + ZONES.map(z => z + ':' + perZone[z]).join(' ') + ')');
