// Tải ảnh thật (Wikimedia Commons, chỉ CC0 / phạm vi công cộng / CC BY / CC BY-SA) cho loài không có mô hình 3D, tên tệp chọn tay ở photo-picks.js.
// Chạy: node scripts/bautroi/build-photos.js [speciesId…]  → landing/bau-troi/img/loai/<id>-<n>.jpg + data/photos.json (ghi công).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/bau-troi'), OUT = path.join(root, 'img/loai'), DB = path.join(root, 'data/photos.json');
const PICK = require('./photo-picks.js');
const UA = { headers: { 'User-Agent': 'BauTroiPhotoFetch/1.0 (educational site)' } };
const OK = /^(cc0|public domain|pd|cc by(-sa)? \d(\.\d)?.*)$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => { for (let i = 0; ; i++) { const r = await fetch(u, UA); if (r.ok) return r; if (i >= 5) throw new Error(r.status + ' ' + u); await sleep(5000 * (i + 1)); } };
const strip = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function one(id, name, n) {
  const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&titles=';
  const q = await (await get(api + encodeURIComponent('File:' + name))).json();
  const info = Object.values(q.query.pages)[0].imageinfo?.[0];
  if (!info) throw new Error('không có trên Commons: ' + name);
  const m = info.extmetadata, license = strip(m.LicenseShortName?.value);
  if (!OK.test(license)) throw new Error('giấy phép ' + license + ' ' + name);
  const file = `img/loai/${id}-${n}.jpg`;
  fs.writeFileSync(path.join(root, file), Buffer.from(await (await get(info.thumburl || info.url)).arrayBuffer()));
  const author = strip(m.Artist?.value).replace(/^The original uploader was (.*?) at .*$/, '$1') || 'Wikimedia Commons';
  return { file, title: name.replace(/_/g, ' '), author, license, sourceUrl: info.descriptionurl };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv.slice(2), db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : {};
  for (const [id, names] of Object.entries(PICK).filter(([id]) => !only.length || only.includes(id))) {
    const list = [];
    for (const name of names) {
      try { list.push(await one(id, name, list.length + 1)); } catch (e) { console.log('x', id, e.message.slice(0, 160)); }
      await sleep(1500);
    }
    if (list.length) { db[id] = list; console.log('ok', id, list.length, list.map((x) => x.license).join(', ')); }
    fs.writeFileSync(DB, JSON.stringify(db, null, 1) + '\n');
  }
})();
