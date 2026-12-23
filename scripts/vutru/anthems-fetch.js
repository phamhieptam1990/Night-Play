#!/usr/bin/env node
// Quét quốc ca từng nước (Vũ Trụ). Wikidata P85 (quốc ca) -> P51 (âm thanh) -> Wikimedia Commons (giấy phép + bản mp3 chuyển mã).
// Chỉ nhận giấy phép tự do (PD / CC0 / CC BY / CC BY-SA). Cache JSON API trong scratchpad; chạy lại không tải lại tệp đã có.
// Dùng: node scripts/vutru/anthems-fetch.js [--refresh]   (đầu ra: landing/vu-tru/data/anthems.json + audio/anthem/<ISO3>.mp3)
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../landing/vu-tru');
const CACHE = process.env.ANTHEM_CACHE || '/private/tmp/claude-501/s/118244531995/scratchpad/anthem-cache';
const OUT = path.join(ROOT, 'audio/anthem'), UA = 'nightplay-vutru-anthems/1.0', REFRESH = process.argv.includes('--refresh');
fs.mkdirSync(CACHE, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FREE = /^(public domain|pd\b|pd-|cc0|cc by(?!-nc|-nd)|cc-by(?!-nc|-nd)|cc by-sa|cc-by-sa|attribution|free art)/i;

async function getJson(url, key) {
  const f = path.join(CACHE, key + '.json');
  if (!REFRESH && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  for (let i = 0; i < 6; i++) {
    let r, txt; try { r = await fetch(url, { headers: { 'User-Agent': UA } }); txt = await r.text(); } catch (e) { await sleep(3000); continue; }
    if (r.ok && txt[0] === '{') { fs.writeFileSync(f, txt); await sleep(500); return JSON.parse(txt); }
    await sleep(4000 * (i + 1));
  }
  throw new Error('API lỗi: ' + url.slice(0, 120));
}
const strip = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const claimIds = (e, p) => ((e.claims || {})[p] || []).filter((c) => c.rank !== 'deprecated' && c.mainsnak.datavalue).map((c) => c.mainsnak.datavalue.value);

async function entities(ids, tag) {
  const out = {};
  for (const [i, ch] of chunks(ids, 40).entries()) {
    const j = await getJson('https://www.wikidata.org/w/api.php?action=wbgetentities&props=claims|labels&languages=vi|en&format=json&ids=' + ch.join('|'), tag + i);
    Object.assign(out, j.entities || {});
  }
  return out;
}
async function commons(files) {
  const out = {};
  for (const [i, ch] of chunks(files, 30).entries()) {
    const titles = ch.map((f) => 'File:' + f).join('|');
    const j = await getJson('https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url|size|mime|extmetadata&format=json&titles=' + encodeURIComponent(titles), 'ci' + i + '-' + ch.length);
    const q = j.query || {}; const norm = {}; (q.normalized || []).forEach((n) => { norm[n.to] = n.from; });
    for (const p of Object.values(q.pages || {})) { const t = p.title.replace(/^File:/, ''); out[t] = p.imageinfo ? p.imageinfo[0] : null; out[(norm[p.title] || '').replace(/^File:/, '')] = out[t]; }
  }
  return out;
}
function transcodedUrl(fileTitle) { // upload.wikimedia.org/wikipedia/commons/transcoded/<a>/<ab>/<File>/<File>.mp3
  const n = fileTitle.replace(/ /g, '_'), md5 = require('crypto').createHash('md5').update(n).digest('hex'), e = encodeURIComponent(n).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
  return `https://upload.wikimedia.org/wikipedia/commons/transcoded/${md5[0]}/${md5.slice(0, 2)}/${e}/${e}.mp3`;
}
async function download(url, dest) {
  for (let i = 0; i < 5; i++) {
    let r; try { r = await fetch(url, { headers: { 'User-Agent': UA } }); } catch (e) { await sleep(3000); continue; }
    if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); if (b.length > 2000) { fs.writeFileSync(dest, b); return b.length; } }
    if (r.status === 404) return 0; await sleep(3000 * (i + 1));
  }
  return 0;
}
// Nén: máy không có ffmpeg/lame -> dùng afconvert (macOS) ra AAC .m4a mono 64 kbps (phát được mọi trình duyệt). Không có afconvert thì giữ mp3 gốc.
function compress(id) {
  const mp3 = path.join(OUT, id + '.mp3'), m4a = path.join(OUT, id + '.m4a');
  if (fs.existsSync(m4a)) return id + '.m4a';
  if (!fs.existsSync(mp3)) return null;
  try { require('child_process').execFileSync('afconvert', [mp3, m4a, '-f', 'm4af', '-d', 'aac', '-b', '64000', '-c', '1'], { stdio: 'ignore' }); fs.unlinkSync(mp3); return id + '.m4a'; } catch (e) { return id + '.mp3'; }
}
// Loại tay: tệp Wikidata gắn sai bài (không phải quốc ca hiện hành) -> dùng link YouTube.
const SKIP = { AFG: 'bản 1978-1992 (quốc ca cũ)' };
const yt = (name) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(name + ' national anthem');

(async () => {
  const countries = require(path.join(ROOT, 'data/countries.json')).countries;
  const ents = await entities(countries.map((c) => c.qid), 'c');
  const anthemQ = {}; // ISO3 -> [qid quốc ca]
  for (const c of countries) anthemQ[c.id] = claimIds(ents[c.qid] || {}, 'P85').map((v) => v.id);
  const aents = await entities([...new Set(Object.values(anthemQ).flat())], 'a');
  const cand = {}; // ISO3 -> [{file, qid, title}]
  for (const c of countries) {
    cand[c.id] = [];
    for (const q of anthemQ[c.id]) { const e = aents[q] || {}; for (const f of claimIds(e, 'P51')) cand[c.id].push({ file: f, qid: q, en: e.labels && e.labels.en && e.labels.en.value, vi: e.labels && e.labels.vi && e.labels.vi.value }); }
  }
  const info = await commons([...new Set(Object.values(cand).flat().map((x) => x.file))]);
  const res = {}, stat = { embed: 0, yt: 0, lic: {}, bytes: 0, why: {} };
  for (const c of countries) {
    const en = (aents[anthemQ[c.id][0]] || {}).labels, enT = en && en.en && en.en.value, viT = (aents[anthemQ[c.id][0]] || {}).labels; const vi = viT && viT.vi && viT.vi.value;
    const fall = { yt: yt(enT || 'National anthem of ' + c.name.en), title: { en: enT || 'National anthem of ' + c.name.en } }; if (vi && c.id === 'VNM') fall.title.vi = 'Tiến Quân Ca';
    let done = null, why = SKIP[c.id] ? 'loại tay: ' + SKIP[c.id] : 'không có tệp âm thanh trên Wikidata';
    for (const x of SKIP[c.id] ? [] : cand[c.id]) {
      const ii = info[x.file]; if (!ii) { why = 'tệp không tồn tại'; continue; }
      const m = ii.extmetadata || {}, lic = strip(m.LicenseShortName && m.LicenseShortName.value);
      if (!FREE.test(lic)) { why = 'giấy phép không tự do: ' + lic; continue; }
      const dest = path.join(OUT, c.id + '.mp3'); let size = [dest, path.join(OUT, c.id + '.m4a')].filter((q) => fs.existsSync(q) && !REFRESH).map((q) => fs.statSync(q).size)[0] || 0;
      if (!size) size = /\.mp3$/i.test(x.file) ? await download(ii.url, dest) : await download(transcodedUrl(x.file), dest);
      if (!size) { why = 'chưa có bản mp3 chuyển mã'; continue; }
      const fn = compress(c.id); size = fs.statSync(path.join(OUT, fn)).size;
      const artist = strip(m.Artist && m.Artist.value), credit = strip(m.Credit && m.Credit.value);
      const perf = /navy band/i.test(x.file + artist + credit) ? 'United States Navy Band' : artist.slice(0, 80);
      done = { file: 'anthem/' + fn, title: { en: x.en || enT || 'National anthem of ' + c.name.en, ...(c.id === 'VNM' ? { vi: 'Tiến Quân Ca' } : {}) }, performer: perf, license: lic, author: artist.slice(0, 120), src: ii.descriptionurl || ('https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(x.file.replace(/ /g, '_'))), commons: x.file };
      stat.bytes += size; stat.lic[lic] = (stat.lic[lic] || 0) + 1; break;
    }
    if (done) { stat.embed++; res[c.id] = done; } else { stat.yt++; stat.why[why] = (stat.why[why] || []).concat(c.id); res[c.id] = fall; for (const e of ['.mp3', '.m4a']) if (fs.existsSync(path.join(OUT, c.id + e))) fs.unlinkSync(path.join(OUT, c.id + e)); }
  }
  fs.writeFileSync(path.join(ROOT, 'data/anthems.json'), JSON.stringify({ version: 1, generated: new Date().toISOString().slice(0, 10), items: res }, null, 1));
  console.log('nhúng', stat.embed, 'YouTube', stat.yt, 'MB', (stat.bytes / 1048576).toFixed(1)); console.log(JSON.stringify(stat.lic)); for (const k in stat.why) console.log(k, stat.why[k].length, stat.why[k].slice(0, 12).join(','));
})().catch((e) => { console.error(e.message); process.exit(1); });
