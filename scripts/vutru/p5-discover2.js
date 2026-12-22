// P5 (đợt 2): nước còn <3 ảnh sau p5-discover -> tìm theo cụm "<nước> 360° panorama" và "<thủ đô> 360° panorama" (cách đặt câu này ra nhiều ảnh hơn). Gộp vào $P5/raw.json, đánh dấu $P5/deep.json.
// Chạy: node scripts/vutru/p5-discover2.js (tiếp tục được, có cache).
const SP = process.env.P5 || '/private/tmp/claude-501/s/823909885428/scratchpad/p5';
process.env.VUTRU_CACHE = process.env.VUTRU_CACHE || SP + '/cache'; process.env.VUTRU_GAP = process.env.VUTRU_GAP || '4500';
const fs = require('fs'), path = require('path'); const { getJSON } = require('./d1-net'); const { good } = require('./d1-panos');
const E = encodeURIComponent, A = 'https://commons.wikimedia.org/w/api.php?format=json&', IP = 'prop=imageinfo|categories&cllimit=max&iiprop=url|size|mime|extmetadata';
const C = JSON.parse(fs.readFileSync(path.join(__dirname, '../../landing/vu-tru/data/countries.json'))).countries, raw = JSON.parse(fs.readFileSync(SP + '/raw.json'));
const done = fs.existsSync(SP + '/deep.json') ? JSON.parse(fs.readFileSync(SP + '/deep.json')) : {};
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const norm = j => Object.values((j && j.query && j.query.pages) || {}).map(p => { const ii = p.imageinfo && p.imageinfo[0]; if (!ii) return null; const m = ii.extmetadata || {}, v = k => strip(m[k] && m[k].value);
  return { cats: (p.categories || []).map(c => c.title.slice(9)), title: p.title, url: ii.url, page: ii.descriptionurl, w: ii.width, h: ii.height, mime: ii.mime, author: v('Artist'), license: v('LicenseShortName'), licenseUrl: v('LicenseUrl'),
    desc: v('ImageDescription'), name: v('ObjectName'), lat: m.GPSLatitude ? +m.GPSLatitude.value : null, lon: m.GPSLongitude ? +m.GPSLongitude.value : null, date: v('DateTimeOriginal') }; }).filter(Boolean);
const srch = async q => norm(await getJSON(A + 'action=query&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=' + E(q) + '&' + IP));
const ALT = { CHN: 'China', IRL: 'Ireland', PSE: 'Palestine', COD: 'DR Congo', COG: 'Congo', NLD: 'Netherlands', USA: 'United States', GBR: 'United Kingdom', CZE: 'Czech', MMR: 'Myanmar', VNM: 'Vietnam' };
(async () => {
  for (const c of [...C].sort((a, b) => (b.pop || 0) - (a.pop || 0))) { // nước đông dân trước
    if (done[c.id] || (raw[c.id] || []).length >= 3) continue;
    try {
      const nm = ALT[c.id] || c.name.en, cap = c.capital && c.capital.en, keys = [nm, c.name.en, cap].filter(Boolean).map(s => s.toLowerCase()), ctr = c.center || (c.capital && c.capital.ll);
      const near = f => f.lat != null && ctr && Math.abs(f.lon - ctr[0]) < 9 && Math.abs(f.lat - ctr[1]) < 9;
      const got = new Map((raw[c.id] || []).map(f => [f.title, f]));
      for (const q of [`${nm} 360° panorama`, cap && cap !== nm && `${cap} 360° panorama`].filter(Boolean)) {
        for (const f of (await srch(q)).filter(good)) { const txt = (f.cats.join(' ') + ' ' + f.title + ' ' + f.desc).toLowerCase(); if (keys.some(k => txt.includes(k)) || near(f)) got.set(f.title, f); }
        if (got.size >= 4) break;
      }
      raw[c.id] = [...got.values()].sort((a, b) => b.w - a.w); done[c.id] = 1; fs.writeFileSync(SP + '/raw.json', JSON.stringify(raw)); fs.writeFileSync(SP + '/deep.json', JSON.stringify(done)); console.log(c.id, nm, raw[c.id].length);
    } catch (e) { console.log('LỖI', c.id, String(e.message).slice(0, 80)); }
  }
  console.log('XONG');
})();
