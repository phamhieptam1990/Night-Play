// Tải ảnh thật (Wikimedia Commons, chỉ CC0 / phạm vi công cộng / CC BY / CC BY-SA) cho loài phim bằng ảnh (không có mô hình 3D đạt).
// Chạy: node scripts/longdat/build-photos.js [speciesId…] → landing/long-dat/img/loai/<id>.jpg + data/photos.json (ghi công).
// File chọn tay ở photo-picks.js; thiếu thì lấy ảnh đại diện bài Wikipedia tiếng Anh theo tên khoa học.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../../landing/long-dat'), OUT = path.join(root, 'img/loai'), DB = path.join(root, 'data/photos.json');
const PICK = require('./photo-picks.js'), BOX = require('./photo-boxes.js');
// loài phim bằng ảnh + hai hoá thạch mở đầu bằng ảnh xương thật (khớp js/cine/ld-cine-config.js)
const WANT = `giun-dat-lumbricus giun-que kien-lua-nhiet-doi moi-macrotermes chuot-chui cho-dong-co lung-lon tho-chau-au dui-moc ve-sau-17 de-dui
  doi-nep-mui doi-canh-dai doi-duoi-tu-do doi-stoliczka ca-mu-mexico olm nhen-hang bo-leptodirus yen-hang niphargus remipede-tulum kyong-mu-texas
  ca-hang-nam proasellus vuon-khong-lo ca-ham-sat tiktaalik`.split(/\s+/);
const UA = { headers: { 'User-Agent': 'LongDatPhotoFetch/1.0 (educational site)' } };
const OK = /^(cc0|public domain|pd|cc by(-sa)? \d(\.\d)?.*)$/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const get = async (u) => { for (let i = 0; ; i++) { const r = await fetch(u, UA); if (r.ok) return r; if (i >= 4) throw new Error(r.status + ' ' + u); await sleep(5000 * (i + 1)); } };
const json = async (u) => (await get(u)).json();
const strip = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

async function fileFor(sp) {
  if (PICK[sp.id]) return PICK[sp.id];
  const q = await json('https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=name&titles=' + encodeURIComponent(sp.sci));
  const p = Object.values(q.query.pages)[0];
  if (!p.pageimage) throw new Error('bài Wikipedia không có ảnh');
  return p.pageimage;
}
async function save(sp, url) { fs.writeFileSync(path.join(OUT, sp.id + '.jpg'), Buffer.from(await (await get(url)).arrayBuffer())); return 'img/loai/' + sp.id + '.jpg'; }
async function one(sp) {
  const pick = PICK[sp.id];
  if (pick?.url) { const { url, ...rest } = pick; return { file: await save(sp, url), ...rest }; }
  const name = pick?.file || (await fileFor(sp));
  const q = await json('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=' + encodeURIComponent('File:' + name));
  const info = Object.values(q.query.pages)[0].imageinfo?.[0];
  if (!info) throw new Error('không có trên Commons: ' + name);
  const m = info.extmetadata, license = strip(m.LicenseShortName?.value);
  if (!OK.test(license)) throw new Error('giấy phép ' + license + ' ' + name);
  const file = await save(sp, info.thumburl || info.url);
  const author = strip(m.Artist?.value).replace(/\s*\(https?:[^)]*\)/g, '').replace(/^The original uploader was (.*?) at .*$/, '$1') || 'Wikimedia Commons';
  return { file, title: name.replace(/_/g, ' '), author: author.slice(0, 60), license, sourceUrl: info.descriptionurl, ...(pick?.note ? { note: pick.note } : {}) };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const all = JSON.parse(fs.readFileSync(path.join(root, 'data/species.json'), 'utf8')).species, only = process.argv.slice(2);
  const db = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : {};
  for (const sp of all.filter((s) => WANT.includes(s.id) && (only.length ? only.includes(s.id) : !db[s.id]))) {
    try { db[sp.id] = await one(sp); console.log('ok', sp.id, db[sp.id].license, db[sp.id].title.slice(0, 80)); }
    catch (e) { console.log('x', sp.id, e.message.slice(0, 160)); }
    fs.writeFileSync(DB, JSON.stringify(db, null, 1) + '\n');
    await sleep(1500);
  }
  for (const id of Object.keys(db)) if (BOX[id]) db[id].box = BOX[id];
  fs.writeFileSync(DB, JSON.stringify(db, null, 1) + '\n');
})();
