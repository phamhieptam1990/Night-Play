// P5: tìm ảnh 360° giấy phép mở trên Wikimedia Commons cho MỌI nước trong countries.json (chỉ metadata, ít request: generator+imageinfo).
// Chạy: node scripts/vutru/p5-discover.js   (có cache + tiếp tục; $P5 = thư mục làm việc, mặc định scratchpad/p5). Ra $P5/raw.json {ISO3:[ảnh]}
const SP = process.env.P5 || '/private/tmp/claude-501/s/823909885428/scratchpad/p5';
process.env.VUTRU_CACHE = process.env.VUTRU_CACHE || SP + '/cache'; process.env.VUTRU_GAP = process.env.VUTRU_GAP || '4500';
const fs = require('fs'), path = require('path'); const { getJSON } = require('./d1-net'); const { good } = require('./d1-panos');
const OUT = SP + '/raw.json', E = encodeURIComponent, A = 'https://commons.wikimedia.org/w/api.php?format=json&';
const C = JSON.parse(fs.readFileSync(path.join(__dirname, '../../landing/vu-tru/data/countries.json'))).countries;
const ALIAS = { CHN: 'China', IRL: 'Ireland', PSE: 'Palestine', TWN: 'Taiwan', USA: 'the United States', GBR: 'the United Kingdom', NLD: 'the Netherlands', CZE: 'the Czech Republic', COD: 'the Democratic Republic of the Congo', COG: 'the Republic of the Congo', BHS: 'the Bahamas', GMB: 'the Gambia', PHL: 'the Philippines', ARE: 'the United Arab Emirates', KOR: 'South Korea', PRK: 'North Korea', CIV: 'Ivory Coast', CPV: 'Cape Verde', SWZ: 'Eswatini', MKD: 'North Macedonia', TLS: 'East Timor', MMR: 'Myanmar', VNM: 'Vietnam', LAO: 'Laos', FSM: 'the Federated States of Micronesia', MHL: 'the Marshall Islands', SLB: 'the Solomon Islands', CAF: 'the Central African Republic', DOM: 'the Dominican Republic' };
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const IP = 'prop=imageinfo|categories&cllimit=max&iiprop=url|size|mime|extmetadata';
function norm(j) {
  return Object.values((j && j.query && j.query.pages) || {}).map(p => { const ii = p.imageinfo && p.imageinfo[0]; if (!ii) return null; const m = ii.extmetadata || {}, v = k => strip(m[k] && m[k].value);
    return { cats: (p.categories || []).map(c => c.title.slice(9)), title: p.title, url: ii.url, page: ii.descriptionurl, w: ii.width, h: ii.height, mime: ii.mime, author: v('Artist'), license: v('LicenseShortName'), licenseUrl: v('LicenseUrl'),
      desc: v('ImageDescription'), name: v('ObjectName'), lat: m.GPSLatitude ? +m.GPSLatitude.value : null, lon: m.GPSLongitude ? +m.GPSLongitude.value : null, date: v('DateTimeOriginal') }; }).filter(Boolean);
}
const inCat = async cat => norm(await getJSON(A + 'action=query&generator=categorymembers&gcmtype=file&gcmlimit=50&gcmtitle=' + E(cat) + '&' + IP));
const srch = async q => norm(await getJSON(A + 'action=query&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=' + E(q) + '&' + IP));
const PAT = n => ['360° panoramics in ' + n, '360° panoramas of ' + n, '360° panoramas in ' + n, 'Photospheres of ' + n, 'Photospheres in ' + n];
const nameOf = c => ALIAS[c.id] || c.name.en;
const deep = async cat => norm(await getJSON(A + 'action=query&generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=' + E('deepcat:"' + cat + '" filetype:bitmap') + '&' + IP));
(async () => {
  const res = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT)) : {};
  // 1) danh mục nào tồn tại (50 tên/request)
  const ex = fs.existsSync(SP + '/cats.json') ? JSON.parse(fs.readFileSync(SP + '/cats.json')) : {};
  const all = [...new Set(C.flatMap(c => PAT(nameOf(c).replace(/^the /, '')).map(x => 'Category:' + x)))].filter(x => !(x in ex));
  for (let i = 0; i < all.length; i += 50) {
    const j = await getJSON(A + 'action=query&titles=' + E(all.slice(i, i + 50).join('|')));
    const norm2 = {}; for (const n of (j.query.normalized || [])) norm2[n.to] = n.from;
    for (const t of all.slice(i, i + 50)) ex[t] = true; // gán true tạm
    for (const pg of Object.values(j.query.pages)) { const t = norm2[pg.title] || pg.title; ex[t] = pg.missing === undefined; }
    fs.writeFileSync(SP + '/cats.json', JSON.stringify(ex));
  }
  console.log('danh mục có thật', Object.values(ex).filter(Boolean).length);
  for (const c of C) {
    if (res[c.id]) continue;
    try {
      const got = new Map(), add = l => l.filter(good).forEach(f => got.set(f.title, f)), n = nameOf(c).replace(/^the /, '');
      for (const cat of PAT(n).map(x => 'Category:' + x).filter(x => ex[x]).slice(0, 2)) add(await deep(cat.slice(9)));
      if (got.size < 3) { const k = c.name.en.toLowerCase(); add((await srch(`"${c.name.en}" (equirectangular OR "360° panorama" OR photosphere OR "spherical panorama") filetype:bitmap`)).filter(f => (f.cats.join(' ') + ' ' + f.title + ' ' + f.desc).toLowerCase().includes(k))); }
      res[c.id] = [...got.values()].sort((a, b) => b.w - a.w); fs.writeFileSync(OUT, JSON.stringify(res));
      console.log(c.id, c.name.en, res[c.id].length);
    } catch (e) { console.log('LỖI (chạy lại sẽ thử lại)', c.id, String(e.message).slice(0, 80)); }
  }
  console.log('XONG');
})();
