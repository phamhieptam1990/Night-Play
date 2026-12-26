// Một lệnh cho một video: NODE_PATH=<puppeteer-core> FFMPEG=<ffmpeg> node scripts/video/mo-dau/run.js <vutru|titanic> <ngang|doc> [--preview]
const fs = require('fs'), path = require('path');
const { PAGES } = require('./pages.js'), { serve } = require('./server.js'), { capture } = require('./capture.js'), enc = require('./encode.js');
const OUT = process.env.OUT || '/Users/lap60775/a4b/luu-phien-24-12/video-mo-dau';
const WORK = process.env.WORK || path.join(require('os').tmpdir(), 'mo-dau');

(async () => {
  const [key, orient] = process.argv.slice(2), page = PAGES[key], preview = process.argv.includes('--preview');
  if (!page || !['ngang', 'doc'].includes(orient)) throw new Error('Dùng: run.js <vutru|titanic> <ngang|doc> [--preview]');
  const name = `${page.name}-${orient}`, work = path.join(WORK, name + (preview ? '-preview' : '')), dir = path.join(work, 'khung');
  fs.mkdirSync(OUT, { recursive: true });
  const server = await serve();
  try {
    const T = page.total, times = preview && Array.from({ length: 10 }, (_, i) => +(0.3 + i * (T - 0.4) / 9).toFixed(2));
    if (times && process.env.AT) times.splice(0, times.length, ...process.env.AT.split(',').map(Number));
    const r = await capture(page, orient, server.url, dir, times);
    console.log('404:', [...server.missing].join(' ') || 'không', '· số AudioContext:', r.nctx);
    if (preview) { console.log('khung thử ở', dir); if (r.res) console.log('mốc tiếng mp3', JSON.stringify(r.res.media)); return; }
    const mix = enc.mix(r.res, T, server.find, work), wav = path.join(work, 'master.wav'), loud = enc.master(mix.dry, T, wav);
    const out = path.join(OUT, name + '.mp4');
    enc.video(dir, r.fps, wav, out);
    fs.copyFileSync(path.join(dir, 'f' + String(Math.round(page.cover * r.fps)).padStart(4, '0') + '.jpg'), path.join(OUT, name + '-bia.jpg'));
    const info = { name, frames: r.n, fps: r.fps, seconds: T, filmClock: r.log, voices: mix.voices, loud };
    fs.writeFileSync(path.join(work, 'info.json'), JSON.stringify(info, null, 1));
    console.log('xong', out, (fs.statSync(out).size / 1e6).toFixed(1) + ' MB', JSON.stringify(loud), JSON.stringify(mix.voices));
  } finally { server.srv.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
