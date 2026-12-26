#!/usr/bin/env node
// Tải bản ghi tự do cho Khám Phá Lòng Đất từ Wikimedia Commons (giấy phép + tác giả lấy từ API, chỉ nhận PD/CC0/CC BY/CC BY-SA),
// cắt đoạn hay nhất, chuẩn hoá -18 LUFS, ra m4a mono 48 kbps + sounds.json.
// Cần ffmpeg có aac (FFMPEG=/đường/dẫn). Dùng: node scripts/longdat/audio-fetch.js [id ...]
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const OUT = path.join(__dirname, '../../landing/long-dat/audio');
const CACHE = process.env.RAW || path.join(os.tmpdir(), 'longdat-audio-raw');
const FF = process.env.FFMPEG || 'ffmpeg';
const UA = 'longdat-audio/1.0 (educational project)';
const OK = /^(CC0|Public domain|CC BY( [\d.]+)?( \w+)?|CC BY-SA [\d.]+)$/i;
const sl = ms => new Promise(r => setTimeout(r, ms));
const P = (id, file, want, vi, en) => ({ id, files: file, file: [].concat(file)[0], want, note: { vi, en } });

const SRC = [
  P('nen-hang-nong', ['Field cricket Gryllus pennsylvanicus.ogg', 'Field cricket unedited.ogg'], 20, 'Thay thế cho âm nền tầng đất nông: dế đồng (Gryllus pennsylvanicus) kêu đêm, côn trùng sống trong đất.', 'Substitute for the shallow-soil ambience: field cricket (Gryllus pennsylvanicus) at night, a soil-dwelling insect.'),
  P('nen-hang-sau', 'Smodinkna pečina, vodne kapljice.flac', 25, 'Giọt nước nhỏ trong hang (Smodinkna pečina, Slovenia), có tiếng vang.', 'Water droplets in a cave (Smodinkna pecina, Slovenia), with echo.'),
  P('nen-nuoc-ngam', ['Sound Effects - The sound of a small stream.ogg', 'Brook sound.ogg'], 25, 'Thay thế: tiếng suối nhỏ chảy; chưa tìm được bản ghi dòng ngầm trong hang bằng giấy phép tự do.', 'Substitute: a small stream flowing; no freely licensed recording of a cave stream found.'),
  P('nen-hoa-thach', ['Howling wind.ogg', 'Wind in Swedish pine forest at 25 mps.ogg'], 25, 'Thay thế: gió trầm thổi qua vùng đất trống, làm âm nền cho tầng hoá thạch.', 'Substitute: low wind over open ground, ambience for the fossil layer.'),
  P('doi-dinh-vi', 'Pipistrellus.ogg', 20, 'Dơi (Pipistrellus pipistrellus) định vị bằng siêu âm, bản ĐÃ giãn thời gian (time-expanded) để tai người nghe được; tiếng thật nằm ngoài ngưỡng nghe.', 'Bat (Pipistrellus pipistrellus) echolocation, TIME-EXPANDED so humans can hear it; the real call is ultrasonic.'),
  P('doi-nep-mui', 'Rhinolophus hipposideros calls (dkrb).ogg', 20, 'Dơi nếp mũi (Rhinolophus hipposideros) kêu siêu âm, bản ĐÃ chậm 20 lần (tần số thật ~105-110 kHz, nghe ở ~5,5 kHz).', 'Horseshoe bat (Rhinolophus hipposideros) ultrasonic calls, SLOWED 20x (real ~105-110 kHz, heard at ~5.5 kHz).'),
  P('de-dui', 'Gryllotalpa gryllotalpa - sound.ogg', 20, 'Dế dũi (Gryllotalpa gryllotalpa) gáy.', 'Mole cricket (Gryllotalpa gryllotalpa) calling.'),
  P('ve-sau-17', ['A Magicicada chorus containing M. septendecim, M. cassini, and M. septendecula - pone.0000892.s004.oga', 'Calling song of Magicicada septendecim - pone.0000892.s001.oga', 'Magicicada cassinii-call.ogg'], 25, 'Dàn đồng ca ve sầu chu kỳ (Magicicada septendecim, cassini, septendecula).', 'Periodical cicada chorus (Magicicada septendecim, cassini, septendecula).'),
  P('cho-dong-co', 'Cynomys ludovicianus barking-audio.ogg', 15, 'Chó đồng cỏ đuôi đen (Cynomys ludovicianus) sủa báo động.', 'Black-tailed prairie dog alarm barking.'),
];


const run = (a) => cp.spawnSync(FF, a, { encoding: 'utf8', maxBuffer: 1 << 28 });
async function meta(file) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata&format=json&titles=' + encodeURIComponent('File:' + file);
  for (let t = 0; t < 5; t++) { await sl(2500); try { const j = await (await fetch(u, { headers: { 'User-Agent': UA } })).json(); const m = Object.values(j.query.pages)[0].imageinfo[0].extmetadata; return m; } catch (e) { await sl(8000); } }
  throw new Error('API lỗi ' + file);
}
async function dl(file, to) {
  const u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file);
  for (let t = 0; t < 4; t++) { await sl(6000); const r = cp.spawnSync('curl', ['-sfL', '-A', UA, '-o', to, u]); if (!r.status && fs.statSync(to).size) return; await sl(90000); }
  throw new Error('tải lỗi ' + file);
}
function rate(f) { const m = /(\d+) Hz/.exec(run(['-i', f]).stderr); return m ? +m[1] : 44100; }
function bestStart(file, want) {
  const sr = 4000, r = cp.spawnSync(FF, ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(sr), '-f', 's16le', '-'], { maxBuffer: 1 << 29 });
  const b = r.stdout, n = b.length / 2, hop = sr / 10, rms = [];
  for (let i = 0; i + hop <= n; i += hop) { let s = 0; for (let k = 0; k < hop; k++) { const v = b.readInt16LE((i + k) * 2); s += v * v; } rms.push(Math.sqrt(s / hop)); }
  const w = Math.min(rms.length, Math.round(want * 10)); let cur = rms.slice(0, w).reduce((a, c) => a + c, 0), best = cur, at = 0;
  for (let i = 1; i + w <= rms.length; i++) { cur += rms[i + w - 1] - rms[i - 1]; if (cur > best) { best = cur; at = i; } }
  return { start: at / 10, dur: w / 10 };
}
(async () => {
  const todo = process.argv.slice(2);
  fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
  if (run(['-version']).error) { console.error('Không có ffmpeg: đặt FFMPEG=...'); process.exit(1); }
  const mp = path.join(OUT, '../data/sounds.json'), all = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, 'utf8')) : [];
  for (const s of SRC) {
    if (todo.length && !todo.includes(s.id)) continue;
    try {
      let m, lic = '';
      for (const f of [].concat(s.files)) { s.file = f; m = await meta(f); lic = (m.LicenseShortName || {}).value || ''; if (OK.test(lic)) break; console.log(s.id, f, 'giấy phép', lic); }
      if (!OK.test(lic)) { console.log(s.id, 'BỎ'); continue; }
      const author = ((m.Artist || {}).value || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().replace(/^(.{3,}?)\1$/, '$1').slice(0, 90);
      const raw = path.join(CACHE, s.id + path.extname(s.file));
      if (!fs.existsSync(raw) || !fs.statSync(raw).size) await dl(s.file, raw);
      const { start, dur } = bestStart(raw, s.want), sr = rate(raw), out = path.join(OUT, s.id + '.m4a');
      const chain = 'atrim=start=' + start + ':duration=' + dur + ',asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=' + Math.max(0, dur - 0.5) + ':d=0.5,loudnorm=I=-18:TP=-2:LRA=11,aresample=' + Math.min(sr, 22050);
      const r = run(['-y', '-v', 'error', '-i', raw, '-ac', '1', '-af', chain, '-c:a', 'aac', '-b:a', '48k', out]);
      if (r.status) { console.error(s.id, 'lỗi ffmpeg'); continue; }
      const p = run(['-i', out, '-f', 'null', '-']).stderr, re = /time=(\d+):(\d+):([\d.]+)/g; let t, last; while ((t = re.exec(p))) last = t;
      const durS = last ? Math.round((+last[1] * 3600 + +last[2] * 60 + +last[3]) * 10) / 10 : dur;
      const rec = { speciesId: s.id, file: s.id + '.m4a', durS, title: s.file.replace(/\.\w+$/, ''), author, license: lic,
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(s.file.replace(/ /g, '_')), note: s.note };
      const i = all.findIndex(x => x.speciesId === s.id); if (i >= 0) all[i] = rec; else all.push(rec);
      console.log(s.id, durS + 's', Math.round(fs.statSync(out).size / 1024) + 'KB', lic, '|', author);
      fs.writeFileSync(mp, JSON.stringify(all, null, 2) + '\n');
    } catch (e) { console.error(s.id, 'LỖI', e.message); }
  }
})();
