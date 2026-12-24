// Kiểm dữ liệu landing/long-dat/data. Chạy: node scripts/longdat/check-data.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/long-dat');
const rd = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const err = [];
const bad = m => err.push(m);
const ZONES = ['hang-nong', 'hang-sau', 'nuoc-ngam', 'hoa-thach'];
const IUCN = ['LC', 'NT', 'VU', 'EN', 'CR', 'DD', 'NE'];
const ACTIVE = ['ngay', 'dem', 'chang-vang', 'quanh-nam', 'khong-ro'];
const REGION = ['vn', 'chau-a', 'chau-au', 'chau-phi', 'chau-my', 'cuc', 'bac-ban-cau', 'toan-cau'];
const bi = (o, w) => { if (!o || !String(o.vi || '').trim() || !String(o.en || '').trim()) bad(w + ': thiếu vi/en'); };
const okUrl = s => s && /^https:\/\/[^\s]+\.[^\s]+/.test(s.url || '') && String(s.title || '').trim();
const zj = rd('data/zones.json');
const zmap = {};
zj.zones.forEach(z => {
  zmap[z.id] = z;
  ['name', 'desc', 'temperature', 'humidity', 'light'].forEach(k => bi(z[k], 'tầng ' + z.id + ' ' + k));
  if (!(z.depth && z.depth.min < z.depth.max)) bad('tầng ' + z.id + ': depth sai');
  if (typeof z.estimate !== 'boolean') bad('tầng ' + z.id + ': thiếu estimate');
  if (!(z.sources || []).some(okUrl)) bad('tầng ' + z.id + ': thiếu nguồn');
});
ZONES.forEach(z => { if (!zmap[z]) bad('thiếu tầng ' + z); });
const sp = rd('data/species.json').species;
if (sp.length < 35) bad('chỉ ' + sp.length + ' loài (cần >= 35)');
const LIC = ['CC0', 'CC BY 4.0', 'CC BY-SA 4.0'], MODELS = {};
const mj = rd('data/models.json');
mj.forEach(m => {
  const w = 'models.json ' + m.speciesId;
  MODELS[m.speciesId] = m;
  if (!sp.some(s => s.id === m.speciesId)) bad(w + ': loài không có trong species.json');
  if (!LIC.includes(m.license)) bad(w + ': giấy phép không hợp lệ ' + m.license);
  if (!okUrl({ url: m.url, title: m.title })) bad(w + ': thiếu url/title');
  if (!m.attribution || !m.attribution.includes(m.license)) bad(w + ': thiếu attribution');
  if (!(m.scale > 0) || !m.forward) bad(w + ': thiếu scale/forward');
  const f = path.join(root, 'models', m.file || '');
  if (!fs.existsSync(f)) bad(w + ': thiếu tệp ' + m.file);
  else if (fs.statSync(f).size > 3 * 1024 * 1024) bad(w + ': glb > 3 MB');
  if (m.tris > 30000) bad(w + ': > 30k tam giác');
  if (m.note) bi(m.note, w + ' note');
});
const era = rd('data/era-models.json'); // mô hình sống cho cảnh "Dựng lại" + dơi
era.forEach(m => {
  if (!LIC.includes(m.license) || !m.attribution || !m.attribution.includes(m.license)) bad('era-models.json ' + m.key + ': giấy phép/attribution');
  if (!fs.existsSync(path.join(root, 'models', m.file))) bad('era-models.json ' + m.key + ': thiếu tệp');
});
fs.readdirSync(path.join(root, 'models')).filter(f => f.endsWith('.glb')).forEach(f => { if (![...mj, ...era].some(m => m.file === f)) bad('models/' + f + ' không có trong models.json'); });
const ids = new Set(), perZone = {}, SID = new Set(sp.map(s => s.id));
let nvn = 0, nKL = 0, nNest = 0, nFossil = 0;
sp.forEach(s => {
  const w = 'loài ' + s.id;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) bad(w + ': id không kebab-case');
  if (ids.has(s.id)) bad(w + ': trùng id'); ids.add(s.id);
  bi(s.name, w + ' name'); bi(s.diet, w + ' diet'); bi(s.habitat, w + ' habitat');
  if (!s.sci || !String(s.sci).trim()) bad(w + ': thiếu sci');
  if (!s.group) bad(w + ': thiếu group');
  const d = s.depth;
  if (!zmap[s.zone]) bad(w + ': zone lạ ' + s.zone);
  else {
    perZone[s.zone] = (perZone[s.zone] || 0) + 1;
    if (!(d && d.min >= 0 && d.min <= d.max)) bad(w + ': depth sai');
    else if (d.max < zmap[s.zone].depth.min || d.min > zmap[s.zone].depth.max) bad(w + ': depth không giao tầng ' + s.zone);
  }
  if (d && typeof d.est !== 'boolean') bad(w + ': depth.est phải là bool');
  if (!ACTIVE.includes(s.active)) bad(w + ': active lạ ' + s.active);
  if (!REGION.includes(s.region)) bad(w + ': region lạ ' + s.region); else if (s.region === 'vn') nvn++;
  if (s.park === undefined) bad(w + ': thiếu park (null nếu không có)');
  if (!s.size || !(s.size.len_m > 0)) bad(w + ': thiếu size.len_m');
  if (!IUCN.includes(s.iucn)) bad(w + ': iucn lạ ' + s.iucn);
  if (s.vnRedList === undefined) bad(w + ': thiếu vnRedList (null nếu chưa có)');
  if (s.model) {
    if (s.has3d !== true) bad(w + ': có model thì has3d phải true');
    if (!MODELS[s.id]) bad(w + ': model ' + s.model + ' không có trong models.json');
    else if (MODELS[s.id].file !== s.model) bad(w + ': model khác models.json');
    if (s.modelNote) bi(s.modelNote, w + ' modelNote');
  } else if (s.has3d !== false) bad(w + ': không model thì has3d phải false');
  if (s.adapt === undefined || s.relative === undefined) bad(w + ': thiếu adapt/relative (null nếu không có)');
  if (s.adapt) bi(s.adapt, w + ' adapt');
  if (s.relative) bi(s.relative, w + ' relative');
  if (s.zone === 'hoa-thach') {
    nFossil++;
    if (!s.extinct) bad(w + ': hoá thạch cần extinct:true');
    const e = s.era;
    if (!e) bad(w + ': hoá thạch cần era');
    else {
      bi(e.period, w + ' era.period');
      if (!(e.ma && e.ma.from >= e.ma.to && e.ma.to >= 0)) bad(w + ': era.ma sai (from >= to >= 0, triệu năm)');
    }
  } else if (s.extinct || s.era) bad(w + ': chỉ hoá thạch mới có era/extinct');
  if (s.nest) {
    nNest++;
    bi(s.nest.title, w + ' nest.title');
    if (!Array.isArray(s.nest.rooms) || s.nest.rooms.length < 3) bad(w + ': nest cần >= 3 phòng');
    else s.nest.rooms.forEach(r => { bi(r.name, w + ' phòng ' + r.id); bi(r.role, w + ' phòng ' + r.id + ' role'); });
    if (!(s.nest.sources || []).some(okUrl)) bad(w + ': nest cần nguồn');
  }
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
});
const olm = sp.find(s => s.id === 'olm');
if (!(olm && olm.kyLuc && /102/.test(olm.kyLuc.value))) bad('thiếu kỷ lục tuổi thọ olm ~102 năm');
ZONES.forEach(z => { if ((perZone[z] || 0) < 4) bad('tầng ' + z + ' chỉ ' + (perZone[z] || 0) + ' loài (cần >= 4)'); });
if (nvn < 12) bad('chỉ ' + nvn + ' loài Việt Nam (cần >= 12)');
if (nNest < 4) bad('chỉ ' + nNest + ' loài có nest (cần >= 4: kiến, mối, chó đồng cỏ, lửng)');
const need = ['son-doong', 'phong-nha', 'to-kien', 'go-moi', 'hang-doi-hoang-hon', 'hang-olm', 'cot-dia-tang'];
need.forEach(i => { if (!(zj.encounters || []).some(e => e.id === i)) bad('thiếu encounter ' + i); });
const sd = (zj.encounters || []).find(e => e.id === 'son-doong');
if (sd && !(sd.dims && sd.dims.height_m > 0 && sd.dims.width_m > 0 && sd.dims.length_km > 0)) bad('son-doong thiếu dims');
(zj.encounters || []).forEach(e => {
  bi(e.name, 'khu ' + e.id); bi(e.desc, 'khu ' + e.id + ' desc');
  if (!(e.sources || []).some(okUrl)) bad('khu ' + e.id + ': thiếu nguồn');
  if (!zmap[e.zone]) bad('khu ' + e.id + ': zone lạ');
  (e.species || []).forEach(i => { if (!SID.has(i)) bad('khu ' + e.id + ': loài lạ ' + i); });
});
['img/NGUON.md', 'img/mascot.svg', 'nguon/index.html'].forEach(f => { if (!fs.existsSync(path.join(root, f))) bad('thiếu ' + f); });
['species', 'zones'].forEach(n => fs.readFileSync(path.join(root, 'data/' + n + '.json'), 'utf8').split('\n').forEach((l, i) => {
  if (l.length > 200) bad(n + '.json dòng ' + (i + 1) + ' dài ' + l.length);
}));
const SLIC = /^(CC0|Public domain|CC BY( [\d.]+)?|CC BY-SA [\d.]+)$/i;
const snd = fs.existsSync(path.join(root, 'data/sounds.json')) ? rd('data/sounds.json') : [];
snd.forEach(s => {
  const w = 'âm thanh ' + s.speciesId;
  if (!fs.existsSync(path.join(root, 'audio', s.file || '_'))) bad(w + ': thiếu tệp ' + s.file);
  if (!SLIC.test(s.license || '')) bad(w + ': giấy phép không hợp lệ ' + s.license);
  if (!String(s.author || '').trim()) bad(w + ': thiếu tác giả');
  if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(s.sourceUrl || '')) bad(w + ': sourceUrl sai');
  bi(s.note, w + ' note');
  if (!(s.durS >= 3)) bad(w + ': thời lượng bất thường');
});
if (err.length) { console.log(err.join('\n')); process.exit(1); }
console.log('✓ dữ liệu đạt (' + mj.length + ' mô hình 3D, ' + sp.length + ' loài, ' + nvn + ' Việt Nam, ' + nFossil + ' hoá thạch, ' + nNest + ' có tổ, ' + nKL + ' kỷ lục, ' + ZONES.map(z => z + ':' + perZone[z]).join(' ') + ')');
