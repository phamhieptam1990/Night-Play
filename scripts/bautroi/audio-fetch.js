#!/usr/bin/env node
// Tải bản ghi tự do cho Khám Phá Bầu Trời từ Wikimedia Commons (giấy phép + tác giả lấy từ API, chỉ nhận PD/CC0/CC BY/CC BY-SA),
// cắt đoạn hay nhất, chuẩn hoá -18 LUFS, ra m4a mono 64 kbps + sounds.json.
// Cần ffmpeg có aac (FFMPEG=/đường/dẫn). Dùng: node scripts/rungxanh/audio-fetch.js [id ...]
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const OUT = path.join(__dirname, '../../landing/bau-troi/audio');
const CACHE = path.join(os.tmpdir(), 'bautroi-audio-raw');
const FF = process.env.FFMPEG || 'ffmpeg';
const UA = 'bautroi-audio/1.0 (educational project)';
const OK = /^(CC0|Public domain|CC BY( [\d.]+)?( \w+)?|CC BY-SA [\d.]+)$/i;
const sl = ms => new Promise(r => setTimeout(r, ms));
const P = (id, file, want, vi, en) => ({ id, files: file, file: [].concat(file)[0], want, note: { vi, en } });

const SRC = [
  P('dai-bang-dau-trang', 'Yellowstone sound library - Bald Eagle - 003.mp3', 15, 'Đại bàng đầu trắng kêu, ghi ở Yellowstone (Dịch vụ Công viên Quốc gia Mỹ).', 'Bald eagle calls, Yellowstone (US National Park Service).'),
  P('o-ca', ['Osprey (Pandion haliaetus) (W1CDR0001434 BD8).ogg', 'Osprey.ogg'], 14, 'Ó cá (Pandion haliaetus) kêu.', 'Osprey calling.'),
  P('dieu-hau-duoi-do', ['Screaming Hawk.wav', 'Buteo jamaicensis - Red-tailed Hawk XC71575.mp3'], 12, 'Diều hâu đuôi đỏ (Buteo jamaicensis) rít.', 'Red-tailed hawk scream.'),
  P('cat-lon', ['Halcón peregrino.ogg', '매(Falco peregrinus Tunstall).ogg', 'De-Wanderfalke.ogg'], 12, 'Cắt lớn (Falco peregrinus) kêu.', 'Peregrine falcon calling.'),
  P('ken-ken-ruppell', 'Turkey Vulture.ogg', 10, 'Thay thế: kền kền gà tây (Cathartes aura) rít/khụt khịt; kền kền chỉ phát tiếng rất ít.', 'Substitute: turkey vulture hissing and grunting; vultures are nearly silent.'),
  P('ngong-dau-soc', ['Pink-footed Geese (Anser brachyrhynchus) (W1CDR0001376 BD33).ogg', 'Anser albifrons - Greater White-fronted Goose XC96532.ogg', 'Anser anser - Greylag Goose XC518305.mp3'], 15, 'Thay thế: đàn ngỗng (Anser) kêu khi bay, họ hàng ngỗng đầu sọc.', 'Substitute: a flock of geese (Anser) calling in flight, relatives of the bar-headed goose.'),
  P('sau-dau-do', ['Yellowstone sound library - Sandhill Crane - 001.mp3', 'Grus canadensis Denali National Park.ogg'], 15, 'Thay thế: sếu Canada (Antigone canadensis) kêu, họ hàng sếu đầu đỏ; chưa tìm được bản sếu đầu đỏ tự do.', 'Substitute: sandhill crane bugling, a relative of the sarus crane; no free Sarus recording found.'),
  P('co-trang', ['Ardea alba - Great Egret XC131650.ogg', 'Great Egret (Ardea alba alba) call.ogg'], 10, 'Thay thế: cò trắng lớn (Ardea alba) kêu, họ hàng cò.', 'Substitute: great egret call, a relative of storks and herons.'),
  P('mong-bien', 'Larus delawarensis - Ring-billed Gull - XC75111.ogg', 12, 'Mòng biển mỏ vòng (Larus delawarensis) kêu.', 'Ring-billed gull calls.'),
  P('nhan-bien-bac-cuc', 'Sterna paradisaea - Arctic Tern XC564600.mp3', 12, 'Nhàn biển Bắc Cực (Sterna paradisaea) kêu.', 'Arctic tern calls.'),
  P('yen-thuong', 'Apus apus - Common Swift XC554033.mp3', 12, 'Yến/én thường (Apus apus) rít khi bay.', 'Common swift screaming in flight.'),
  P('chim-se', ['Passer domesticus - House Sparrow XC543237.mp3', 'Passer domesticus - House Sparrow XC433158.mp3'], 10, 'Thay thế: chim sẻ nhà (Passer domesticus) hót, họ hàng với loài mô hình.', 'Substitute: house sparrow chirping.'),
  P('chim-ruoi-hong-do', 'Calypte anna - Anna\'s Hummingbird XC109651.mp3', 10, 'Thay thế: chim ruồi Anna (Calypte anna) hót; chưa có bản tiếng vo cánh tự do.', 'Substitute: Anna\'s hummingbird song; no free wing-hum recording found.'),
  P('cu-tuyet', ['De-Schneeeule.ogg', 'Snowy owl scream (loud).wav'], 8, 'Cú tuyết (Bubo scandiacus) kêu.', 'Snowy owl scream.'),
  P('vet-do-ara', 'Scarlet macaw 01.wav', 10, 'Vẹt đỏ ara (Ara macao) kêu.', 'Scarlet macaw calls.'),
  P('bo-cau', 'Columba livia - Rock Dove XC539061.mp3', 12, 'Bồ câu (Columba livia) gù.', 'Rock dove cooing.'),
  P('choat', 'Tringa totanus - Common Redshank XC466470.mp3', 12, 'Choắt chân đỏ (Tringa totanus) kêu.', 'Common redshank calling.'),
  P('doi-muoi', 'Rpibat01-N-20150906 234626 R cropped x10.ogg', 12, 'Dơi định vị siêu âm (Pipistrellus), bản ĐÃ hạ tần số 10 lần (chậm 10 lần) để tai người nghe được; tiếng thật nằm ngoài ngưỡng nghe.', 'Bat echolocation (Pipistrellus), frequency-lowered 10x (slowed 10 times) so humans can hear it; the real call is ultrasonic.'),
  P('ong-mat', '263673 ylearkisto mehilainen-tarhamehilainen-parvi-bees-honeybees-a-swarm-of-bees-buzzing-among-the-flowers-apis-mellifera.wav', 14, 'Đàn ong mật (Apis mellifera) vo ve trên hoa.', 'Honeybees buzzing among flowers.'),
  P('nen-gio-tren-cao', ['Wind in Swedish pine forest at 25 mps.ogg', 'Strong winds before the Rain.ogg'], 18, 'Âm nền gió mạnh trước mưa.', 'Ambient strong wind before rain.'),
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
      let m, lic = '';
      for (const f of [].concat(s.files)) { s.file = f; m = await meta(f); lic = (m.LicenseShortName || {}).value || ''; if (OK.test(lic)) break; console.log(s.id, f, 'giấy phép', lic); }
      if (!OK.test(lic)) { console.log(s.id, 'BỎ'); continue; }
      const author = ((m.Artist || {}).value || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().replace(/^(.{3,}?)\1$/, '$1').slice(0, 90);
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
