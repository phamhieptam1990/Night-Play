// Đối chiếu lời kể (data/narration-<lang>.json) với manifest + mp3 thật trên R2, đúng địa chỉ mà vt-voice.js đang dùng.
// Gửi Origin của web thật (CDN giữ cache riêng theo Origin). Dùng: node scripts/vutru/check-voice.js
const fs = require('fs'), path = require('path');
const VT = path.join(__dirname, '..', '..', 'landing', 'vu-tru');
const read = (f) => fs.readFileSync(path.join(VT, f), 'utf8');
const base = JSON.parse(read('data/config.json')).voiceBase;
const v = (read('js/vt-voice.js').match(/const MAN_V = (\d+)/) || [])[1];
const H = { Origin: 'https://nightplay.vn' };
if (!base || !v) { console.log('✗ thiếu voiceBase hoặc MAN_V'); process.exit(1); }

async function head(u) {
  for (let t = 0; t < 3; t++) {
    try { const r = await fetch(u, { method: 'HEAD', headers: H }); return r.ok && /audio/.test(r.headers.get('content-type') || ''); } catch (e) { /* thử lại */ }
  }
  return false;
}
(async () => {
  let bad = 0;
  for (const lang of ['vi', 'en']) {
    const text = JSON.parse(read('data/narration-' + lang + '.json'));
    const ids = Object.keys(text).filter((k) => Array.isArray(text[k]) && text[k].length);
    const url = base + lang + '/manifest.json?v=' + v;
    const r = await fetch(url, { headers: H });
    if (!r.ok) { console.log('✗ ' + url + ' HTTP ' + r.status); bad++; continue; }
    const man = await r.json();
    const noMan = ids.filter((id) => !man[id]), noMp3 = [];
    let i = 0;
    await Promise.all(Array.from({ length: 16 }, async () => {
      while (i < ids.length) { const id = ids[i++]; if (!(await head(base + lang + '/' + id + '.mp3'))) noMp3.push(id); }
    }));
    bad += noMan.length + noMp3.length;
    console.log(`${lang}: lời ${ids.length}, manifest?v=${v} ${Object.keys(man).length}, thiếu trong manifest ${noMan.length}, thiếu mp3 ${noMp3.length}`);
    if (noMan.length) console.log('  thiếu manifest: ' + noMan.join(' '));
    if (noMp3.length) console.log('  thiếu mp3: ' + noMp3.join(' '));
  }
  console.log(bad ? `✗ còn ${bad} chỗ thiếu` : '✓ đủ'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('✗ ' + e.message); process.exit(1); });
