// Tải ảnh thật (Wikimedia Commons, chỉ CC0 / phạm vi công cộng / CC BY / CC BY-SA) cho loài không có mô hình 3D.
// Chạy: node scripts/rungxanh/build-photos.js [speciesId…]  → landing/rung-xanh/img/loai/<id>.jpg + data/photos.json (ghi công).
// File chọn tay ở PICK (đã tự nhìn ảnh đúng loài); thiếu thì lấy ảnh đại diện bài Wikipedia tiếng Anh theo tên khoa học.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/rung-xanh'), OUT = path.join(root, 'img/loai'), DB = path.join(root, 'data/photos.json');
const PICK = require('./photo-picks.js');
const UA = { headers: { 'User-Agent': 'RungXanhPhotoFetch/1.0 (educational site)' } };
const OK = /^(cc0|public domain|pd|cc by(-sa)? \d(\.\d)?.*)$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => { for (let i = 0; ; i++) { const r = await fetch(u, UA); if (r.ok) return r; if (i >= 4) throw new Error(r.status + ' ' + u); await sleep(4000 * (i + 1)); } };
const json = async (u) => (await get(u)).json();
const strip = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function fileFor(sp) {
  if (PICK[sp.id]) return PICK[sp.id];
  const q = await json('https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=' + encodeURIComponent(sp.sci));
  const p = Object.values(q.query.pages)[0];
  if (!p.pageimage) throw new Error('bài Wikipedia không có ảnh');
  return p.pageimage;
}
async function one(sp) {
  const name = await fileFor(sp);
  const q = await json('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=' + encodeURIComponent('File:' + name));
  const info = Object.values(q.query.pages)[0].imageinfo?.[0];
  if (!info) throw new Error('không có trên Commons: ' + name);
  const m = info.extmetadata, license = strip(m.LicenseShortName?.value);
  if (!OK.test(license)) throw new Error('giấy phép ' + license + ' ' + name);
  fs.writeFileSync(path.join(OUT, sp.id + '.jpg'), Buffer.from(await (await get(info.thumburl || info.url)).arrayBuffer()));
  return { file: 'img/loai/' + sp.id + '.jpg', title: name.replace(/_/g, ' '), author: strip(m.Artist?.value).replace(/^The original uploader was (.*?) at .*$/, '$1') || 'Wikimedia Commons', license, sourceUrl: info.descriptionurl };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const all = JSON.parse(fs.readFileSync(path.join(root, 'data/species.json'), 'utf8')).species, only = process.argv.slice(2);
  const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : {};
  for (const sp of all.filter((s) => !s.model && s.id !== 'dom-dom' && (!only.length || only.includes(s.id)))) {
    try { db[sp.id] = await one(sp); console.log('ok', sp.id, db[sp.id].license, db[sp.id].title.slice(0, 70)); }
    catch (e) { console.log('x', sp.id, e.message.slice(0, 160)); }
    await sleep(1500);
  }
  fs.writeFileSync(DB, JSON.stringify(db, null, 1) + '\n');
})();
