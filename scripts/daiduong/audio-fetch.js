#!/usr/bin/env node
// Tải bản ghi tự do cho Khám Phá Đại Dương, cắt đoạn hay nhất, chuẩn hoá, ra m4a mono 64 kbps.
// Cần ffmpeg có bộ mã hoá aac (đặt FFMPEG=/đường/dẫn, hoặc ffmpeg trong PATH, hoặc `npm i ffmpeg-static` ở thư mục tạm).
// Dùng: node scripts/daiduong/audio-fetch.js [id ...]   (không id = làm tất cả). Xuất audio/*.m4a + audio/sounds.json.
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const OUT = path.join(__dirname, '../../landing/dai-duong/audio');
const CACHE = path.join(os.tmpdir(), 'daiduong-audio-raw');
const FF = process.env.FFMPEG || 'ffmpeg';
const NOAA = 'https://www.fisheries.noaa.gov/s3/';
const COMMONS = 'https://commons.wikimedia.org/wiki/Special:FilePath/';
const CC0 = 'CC0 1.0', PD = 'Public domain (tác phẩm chính phủ Mỹ, NOAA)';

// speed: nhân tốc độ phát (tăng cả cao độ) để tiếng quá trầm nghe được trên điện thoại.
const SRC = [
  { id: 'ca-voi-lung-gu', url: NOAA + '2023-04/Meno-song-NOAA-PAGroup-13-humpback-clip.mp3', want: 18,
    title: 'Humpback whale song (Megaptera novaeangliae)', author: 'NOAA Fisheries, Passive Acoustics Group', license: PD,
    page: 'https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals',
    note: { vi: 'Tiếng hát của cá voi lưng gù, tốc độ thật.', en: 'Humpback whale song, real speed.' } },
  { id: 'ca-voi-xanh', url: COMMONS + 'Blue_Whale_NE_Pacific_1x.oga', want: 14, speed: 10,
    title: 'Blue whale NE Pacific (1x original, speed x10 by us)', author: 'NOAA (PMEL), qua Wikimedia Commons', license: CC0,
    page: 'https://commons.wikimedia.org/wiki/File:Blue_Whale_NE_Pacific_1x.oga',
    note: { vi: 'Tiếng cá voi xanh quá trầm, tai người khó nghe; bản này đã TĂNG TỐC 10 lần (nghe cao hơn và nhanh hơn thật).',
            en: 'Blue whale calls are too low for human ears; this clip is SPED UP 10x (higher and faster than real).' } },
  { id: 'ca-heo-mui-chai', url: COMMONS + '161691_felixblume_dolphin-screaming-underwater-in-caribbean-sea-mexico.wav', want: 15,
    title: 'Dolphin calling underwater, Caribbean Sea, Mexico', author: 'Felix Blume (Freesound 161691)', license: CC0,
    page: 'https://commons.wikimedia.org/wiki/File:161691_felixblume_dolphin-screaming-underwater-in-caribbean-sea-mexico.wav',
    note: { vi: 'Cá heo huýt và kêu dưới nước (ghi bằng hydrophone), tốc độ thật.', en: 'Dolphin whistles and calls underwater (hydrophone), real speed.' } },
  { id: 'ca-nha-tang', url: NOAA + '2023-04/Phma-clicks-NOAA-PAGroup-01-sperm-clip.mp3', want: 20,
    title: 'Sperm whale clicks (Physeter macrocephalus)', author: 'NOAA Fisheries, Passive Acoustics Group', license: PD,
    page: 'https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals',
    note: { vi: 'Tiếng "tách" định vị của cá nhà táng, tốc độ thật.', en: 'Sperm whale echolocation clicks, real speed.' } },
  { id: 'hai-cau-thuong', url: NOAA + '2023-06/Phvi-roar-NOAA-PAGroup-01-harbor-seal-clip.wav', want: 20,
    title: 'Harbor seal roar (Phoca vitulina)', author: 'NOAA Fisheries, Passive Acoustics Group', license: PD,
    page: 'https://www.fisheries.noaa.gov/national/science-data/sounds-ocean-mammals',
    note: { vi: 'Tiếng gầm của hải cẩu thường, tốc độ thật.', en: 'Harbor seal roar, real speed.' } },
  { id: 'chim-canh-cut-nho', url: COMMONS + '20091121_Little_Penguin_calls_at_St_Kilda_Breakwater.ogg', want: 15,
    title: 'Little Penguin calls at St Kilda Breakwater', author: 'Mikeybear (Wikimedia Commons)', license: 'CC BY 3.0',
    page: 'https://commons.wikimedia.org/wiki/File:20091121_Little_Penguin_calls_at_St_Kilda_Breakwater.ogg',
    note: { vi: 'Đàn chim cánh cụt nhỏ kêu ban đêm ở Melbourne (Úc), ghi bằng điện thoại.', en: 'Little penguins calling at night in Melbourne, Australia (phone recording).' } },
  { id: 'tom-go', url: 'https://www.pmel.noaa.gov/acoustics/multimedia/HB-ship-AMSNP.wav', want: 9,
    title: 'Humpback whale with snapping shrimp in background, American Samoa National Park', author: 'NOAA PMEL Acoustics Program', license: PD,
    page: 'https://pmel.noaa.gov/acoustics/multimedia.html',
    note: { vi: 'Tiếng lép bép như pháo giòn ở nền là tôm gõ; tiếng hát phía trước là cá voi lưng gù.', en: 'The crackle in the background is snapping shrimp; the song in front is a humpback whale.' } },
  { id: 'ran-san-ho', url: 'https://www.pmel.noaa.gov/acoustics/multimedia/Damselfish%20Clip_American%20Samoa%20Hydrophone.wav', want: 16, speed: 1,
    title: 'Damselfish clip, American Samoa (reef hydrophone)', author: 'NOAA PMEL Acoustics Program', license: PD,
    page: 'https://pmel.noaa.gov/acoustics/multimedia.html',
    note: { vi: 'Âm nền rạn san hô: cá thiên thần/cá thia kêu "bụp" lẫn tiếng tôm gõ.', en: 'Reef soundscape: damselfish pops mixed with snapping shrimp crackle.' } },
];

const run = (a, o = {}) => cp.spawnSync(FF, a, { encoding: o.enc || 'utf8', maxBuffer: 1 << 28 });
const sh = (u, f) => { const r = cp.spawnSync('curl', ['-sfL', '-A', 'daiduong-audio/1.0', '-o', f, u]); if (r.status) throw new Error('tải lỗi ' + u); };

function rate(file) { const m = /(\d+) Hz/.exec(run(['-i', file]).stderr); return m ? +m[1] : 44100; }
// Tìm đoạn `want` giây (thời gian của bản gốc) có năng lượng trung bình lớn nhất.
function bestStart(file, want) {
  const sr = 4000, r = cp.spawnSync(FF, ['-v', 'error', '-i', file, '-ac', '1', '-ar', String(sr), '-f', 's16le', '-'], { maxBuffer: 1 << 28 });
  const b = r.stdout, n = b.length / 2, hop = sr / 10, rms = [];
  for (let i = 0; i + hop <= n; i += hop) { let s = 0; for (let k = 0; k < hop; k++) { const v = b.readInt16LE((i + k) * 2); s += v * v; } rms.push(Math.sqrt(s / hop)); }
  const w = Math.min(rms.length, Math.round(want * 10)); let cur = rms.slice(0, w).reduce((a, c) => a + c, 0), best = cur, at = 0;
  for (let i = 1; i + w <= rms.length; i++) { cur += rms[i + w - 1] - rms[i - 1]; if (cur > best) { best = cur; at = i; } }
  return { start: at / 10, dur: w / 10 };
}

const todo = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
if (run(['-version']).error) { console.error('Không có ffmpeg: đặt FFMPEG=...'); process.exit(1); }
const meta = fs.existsSync(path.join(OUT, 'sounds.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'sounds.json'), 'utf8')) : [];
for (const s of SRC) {
  if (todo.length && !todo.includes(s.id)) continue;
  const raw = path.join(CACHE, s.id + path.extname(s.url.split('?')[0]).replace(/[^.\w]/g, ''));
  if (!fs.existsSync(raw) || !fs.statSync(raw).size) sh(s.url, raw);
  const sp = s.speed || 1, { start, dur } = bestStart(raw, s.want * sp), outDur = dur / sp, sr = rate(raw);
  const out = path.join(OUT, s.id + '.m4a');
  // cắt trên bản gốc, rồi (nếu cần) tăng tốc bằng asetrate, làm mờ đầu/cuối, chuẩn hoá âm lượng
  const chain = 'atrim=start=' + start + ':duration=' + dur + ',asetpts=PTS-STARTPTS' + (sp !== 1 ? ',asetrate=' + sr * sp : '') +
    ',afade=t=in:d=0.3,afade=t=out:st=' + Math.max(0, outDur - 0.5) + ':d=0.5,loudnorm=I=-18:TP=-2:LRA=11,aresample=' + Math.min(sr * sp, 22050);
  const r = run(['-y', '-v', 'error', '-i', raw, '-ac', '1', '-af', chain, '-c:a', 'aac', '-b:a', '64k', out]);
  if (r.status) { console.error(s.id, 'lỗi ffmpeg', (r.stderr || '').slice(-300)); continue; }
  const p = run(['-i', out, '-f', 'null', '-']).stderr, m = /time=(\d+):(\d+):([\d.]+)/g; let t, last; while ((t = m.exec(p))) last = t;
  const durS = last ? Math.round((+last[1] * 3600 + +last[2] * 60 + +last[3]) * 10) / 10 : outDur;
  const rec = { speciesId: s.id, file: s.id + '.m4a', durS, title: s.title, author: s.author, license: s.license, sourceUrl: s.page, note: s.note };
  const i = meta.findIndex(x => x.speciesId === s.id); if (i >= 0) meta[i] = rec; else meta.push(rec);
  console.log(s.id, durS + 's', Math.round(fs.statSync(out).size / 1024) + 'KB');
}
fs.writeFileSync(path.join(OUT, 'sounds.json'), JSON.stringify(meta, null, 2) + '\n');
