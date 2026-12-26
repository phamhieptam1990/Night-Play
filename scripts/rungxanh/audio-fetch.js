#!/usr/bin/env node
// Tải bản ghi tự do cho Khám Phá Rừng Xanh từ Wikimedia Commons (giấy phép + tác giả lấy từ API, chỉ nhận PD/CC0/CC BY/CC BY-SA),
// cắt đoạn hay nhất, chuẩn hoá -18 LUFS, ra m4a mono 64 kbps + sounds.json.
// Cần ffmpeg có aac (FFMPEG=/đường/dẫn). Dùng: node scripts/rungxanh/audio-fetch.js [id ...]
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const OUT = path.join(__dirname, '../../landing/rung-xanh/audio');
const CACHE = path.join(os.tmpdir(), 'rungxanh-audio-raw');
const FF = process.env.FFMPEG || 'ffmpeg';
const UA = 'rungxanh-audio/1.0 (educational project)';
const OK = /^(CC0|Public domain|CC BY( [\d.]+)?( \w+)?|CC BY-SA [\d.]+)$/i;
const sl = ms => new Promise(r => setTimeout(r, ms));
const P = (id, file, want, vi, en) => ({ id, file, want, note: { vi, en } });

const SRC = [
  P('vuon-lar', 'Lar Gibbon hoots.ogg', 15, 'Cặp vượn tay trắng (Hylobates lar) hú, ghi ở sở thú Copenhagen.', 'A pair of lar gibbons hooting (Copenhagen Zoo).'),
  P('vuon-mao', 'Hylobates-pileatus-pileated-gibbon-calling-singing-1.oga', 18, 'Vượn mào (Hylobates pileatus) hót.', 'Pileated gibbon singing.'),
  P('hong-hoang', 'Great hornbill -Call recording.wav', 14, 'Tiếng kêu của hồng hoàng (Buceros bicornis), ghi ở Tamil Nadu, Ấn Độ.', 'Great hornbill call, Tamil Nadu, India.'),
  P('ga-rung-xam', 'Greyjunglefowl.ogg', 12, 'Gà rừng xám (Gallus sonneratii), họ hàng với gà rừng Việt Nam.', 'Grey junglefowl, a relative of the red junglefowl.'),
  P('cong', 'Pavo cristatus (call).ogg', 12, 'Tiếng kêu của công xanh/công Ấn (Pavo cristatus), ghi ở sở thú.', 'Indian peafowl call, recorded at a zoo.'),
  P('cu-meo-rung', 'Glaucidium radiatum - Jungle Owlet XC417598.mp3', 15, 'Cú mèo rừng (Glaucidium radiatum) kêu, ghi ở Ấn Độ.', 'Jungle owlet calling, India.'),
  P('cu-lon', 'Tyto alba - Western Barn Owl XC436948.mp3', 12, 'Cú lợn (Tyto alba) rít.', 'Barn owl screech.'),
  P('ech-cay', 'Hyla arborea (HS).ogg', 15, 'Ếch cây châu Âu (Hyla arborea) kêu.', 'European tree frog calling.'),
  P('ve-sau', 'Chorus Cicada singing.ogg', 15, 'Ve sầu hợp xướng (Amphipsalta zealandica), New Zealand.', 'Chorus cicada singing, New Zealand.'),
  P('de-mem', 'Cricket Gryllus bimaculatus Chirps.oga', 14, 'Dế mèn (Gryllus bimaculatus) kêu.', 'Two-spotted cricket chirping.'),
  P('khuou-mao-trang', 'Garrulax-leucolophus-white-crested-laughingthrush-singing.ogg', 18, 'Khướu mào trắng (Garrulax leucolophus) hót cả bầy.', 'White-crested laughingthrush chorus.'),
  P('chao-mao-do', 'Pycnonotus jocosus - Red-whiskered Bulbul XC538779.mp3', 15, 'Chào mào (Pycnonotus jocosus) hót.', 'Red-whiskered bulbul song.'),
  P('yeng', 'Gracula religiosa.ogg', 15, 'Yểng/nhồng (Gracula religiosa) kêu.', 'Common hill myna calls.'),
  P('dai-bang-dau-trang', 'Yellowstone sound library - Bald Eagle - 002.mp3', 15, 'Đại bàng đầu trắng kêu, ghi ở Yellowstone.', 'Bald eagle calls, Yellowstone.'),
  P('gau-nau', 'Yellowstone sound library - Grizzly Bear vocalizations - 001.mp3', 20, 'Gấu nâu (grizzly) huỳnh huỵch, nghiến hàm và gầm gừ cảnh báo, Yellowstone.', 'Grizzly huffing, jaw-popping and growls, Yellowstone.'),
  P('vet-amazon', 'Amazona farinosa - Mealy Amazon XC250467.mp3', 15, 'Vẹt Amazon mặt đỏ (Amazona farinosa) kêu trong rừng Amazon.', 'Mealy amazon parrot, Amazon forest.'),
  P('tu-can', 'Toco Toucan call (Ramphastos toco).ogg', 15, 'Chim tu căng toco (Ramphastos toco) kêu.', 'Toco toucan call.'),
  P('tinh-tinh', 'Pant-hoot call made by a male chimpanzee.ogg', 15, 'Tinh tinh đực "pant-hoot" (tiếng hú thở dốc), thay cho khỉ đột.', 'Male chimpanzee pant-hoot.'),
  P('nen-rung-ngay', 'RainforestDawnChorus Selaliparai DM.ogg', 18, 'Âm nền rừng mưa lúc bình minh (Tây Ghats, Ấn Độ).', 'Rainforest dawn chorus (Western Ghats, India).'),
  P('nen-rung-amazon', '404114 felix-blume toucans-singing-in-the-amazonian-rainforest-brazil.ogg', 18, 'Âm nền rừng Amazon (Brazil), có tiếng tu căng.', 'Amazon rainforest ambience with toucans.'),
];

const run = (a) => cp.spawnSync(FF, a, { encoding: 'utf8', maxBuffer: 1 << 28 });
async function meta(file) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&prop=imageinfo&iiprop=extmetadata&format=json&titles=' + encodeURIComponent('File:' + file);
  for (let t = 0; t < 5; t++) { await sl(2500); try { const j = await (await fetch(u, { headers: { 'User-Agent': UA } })).json(); const m = Object.values(j.query.pages)[0].imageinfo[0].extmetadata; return m; } catch (e) { await sl(8000); } }
  throw new Error('API lỗi ' + file);
}
async function dl(file, to) {
  const u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file);
  for (let t = 0; t < 4; t++) { await sl(3000); const r = cp.spawnSync('curl', ['-sfL', '-A', UA, '-o', to, u]); if (!r.status && fs.statSync(to).size) return; await sl(8000); }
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
  const mp = path.join(OUT, 'sounds.json'), all = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, 'utf8')) : [];
  for (const s of SRC) {
    if (todo.length && !todo.includes(s.id)) continue;
    try {
      const m = await meta(s.file), lic = (m.LicenseShortName || {}).value || '';
      if (!OK.test(lic)) { console.log(s.id, 'BỎ: giấy phép', lic); continue; }
      const author = ((m.Artist || {}).value || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 90);
      const raw = path.join(CACHE, s.id + path.extname(s.file));
      if (!fs.existsSync(raw) || !fs.statSync(raw).size) await dl(s.file, raw);
      const { start, dur } = bestStart(raw, s.want), sr = rate(raw), out = path.join(OUT, s.id + '.m4a');
      const chain = 'atrim=start=' + start + ':duration=' + dur + ',asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=' + Math.max(0, dur - 0.5) + ':d=0.5,loudnorm=I=-18:TP=-2:LRA=11,aresample=' + Math.min(sr, 22050);
      const r = run(['-y', '-v', 'error', '-i', raw, '-ac', '1', '-af', chain, '-c:a', 'aac', '-b:a', '64k', out]);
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
