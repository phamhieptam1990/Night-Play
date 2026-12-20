// D1: tìm ảnh 360° equirectangular giấy phép mở trên Wikimedia Commons (chỉ metadata từ API).
const { getJSON } = require('./d1-net');
const A = 'https://commons.wikimedia.org/w/api.php?format=json&';
const ok = lic => /^(CC0|CC BY(-SA)? [0-9.]+|CC BY(-SA)?( |$)|Public domain|PD|Pubic domain)/i.test(lic) && !/NC|ND/.test(lic);
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const E = encodeURIComponent;

async function allSubcats(cat) {
  const out = []; let cont = '';
  for (let i = 0; i < 10; i++) {
    const j = await getJSON(A + 'action=query&list=categorymembers&cmtype=subcat&cmlimit=500&cmtitle=' + E(cat) + cont);
    out.push(...j.query.categorymembers.map(x => x.title));
    if (!j.continue) break; cont = '&cmcontinue=' + E(j.continue.cmcontinue);
  }
  return out;
}
async function files(cat, limit = 200) {
  let j; try { j = await getJSON(A + 'action=query&list=categorymembers&cmtype=file&cmlimit=' + limit + '&cmtitle=' + E(cat)); } catch (e) { return []; }
  return (j.query.categorymembers || []).map(x => x.title);
}
async function info(titles) {
  const res = [];
  for (let i = 0; i < titles.length; i += 12) {
    const t = titles.slice(i, i + 12);
    let j; try { j = await getJSON(A + 'action=query&prop=imageinfo|categories&cllimit=max&iiprop=url|size|mime|extmetadata&titles=' + E(t.join('|'))); } catch (e) { continue; }
    for (const p of Object.values(j.query.pages || {})) {
      const ii = p.imageinfo && p.imageinfo[0]; if (!ii) continue;
      const m = ii.extmetadata || {}; const v = k => strip(m[k] && m[k].value);
      res.push({ cats: (p.categories || []).map(c => c.title.slice(9)), title: p.title, url: ii.url, page: ii.descriptionurl, w: ii.width, h: ii.height, mime: ii.mime,
        author: v('Artist'), license: v('LicenseShortName'), licenseUrl: v('LicenseUrl'), desc: v('ImageDescription'), name: v('ObjectName'),
        lat: m.GPSLatitude ? +m.GPSLatitude.value : null, lon: m.GPSLongitude ? +m.GPSLongitude.value : null, date: v('DateTimeOriginal') });
    }
  }
  return res;
}
const evid = f => /360|equirect|spheric|photo ?sphere/i.test(f.cats.join(' ') + ' ' + f.title + ' ' + f.desc);
const good = f => evid(f) && /jpe?g|png|tiff?/.test(f.mime || '') && f.w >= 3500 && Math.abs(f.w / f.h - 2) < 0.06 && ok(f.license);

// cats: bảng {tên en của nước -> danh mục}; trả về danh sách pano đã lọc cho 1 danh mục (đệ quy 1 cấp)
async function panosFor(cat, depth = 1) {
  const titles = await files(cat);
  if (depth > 0) for (const sc of (await allSubcats(cat)).filter(x => /360|panoram|sphere|equirect|virtual/i.test(x)).slice(0, 8)) titles.push(...(await files(sc, 40)));
  let ts = [...new Set(titles)].filter(t => !/\.(ogg|webm|pdf|svg|gif)$/i.test(t));
  if (ts.length > 60) { const pri = ts.filter(t => /360|pano|sph|equirect|kugel|vr|virtual|photo ?sphere|tour/i.test(t)); ts = [...pri, ...ts.filter(t => !pri.includes(t))].slice(0, 60); }
  const inf = await info(ts);
  return inf.filter(good);
}
async function categoryIndex() {
  const map = {}; const seen = new Set();
  const take = c => { const m = c.match(/^Category:360° panoram(?:as of|ics in|as in|ics of)(?: the)? (.+)$/); if (m && !map[m[1]]) map[m[1]] = c; };
  let level = ['Category:360° panoramas by country', 'Category:360° panoramas by continent'];
  for (let d = 0; d < 3; d++) {
    const next = [];
    for (const c of level) { if (seen.has(c)) continue; seen.add(c); for (const s of await allSubcats(c)) { take(s); next.push(s); } }
    level = next.filter(c => /by (country|continent)|continent| of (Africa|Asia|Europe|America|Oceania|Antarctica)|in (Africa|Asia|Europe|America|Oceania)/.test(c));
  }
  return map;
}
async function search(q) {
  const j = await getJSON(A + 'action=query&list=search&srnamespace=6&srlimit=40&srsearch=' + E(q));
  return (j.query.search || []).map(x => x.title);
}
async function panosSearch(qs) {
  const t = []; for (const q of qs) t.push(...await search(q));
  const inf = await info([...new Set(t)].filter(x => !/\.(ogg|webm|pdf|svg|gif)$/i.test(x)));
  return inf.filter(good);
}
module.exports = { panosSearch, panosFor, categoryIndex, info, good, files, allSubcats };
