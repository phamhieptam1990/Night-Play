// Dựng video hero trang chủ từ cảnh mở màn THẬT của /vu-tru (Trái Đất ngược sáng, Mặt Trời ló): chụp chuỗi khung bằng seek của intro, ghép bằng ffmpeg, lặp mượt (cross-fade 1s đầu-cuối).
// Ra: landing/lp/media/hero.webm + hero.mp4 (+ hero-portrait.*) và hero-poster.webp (+ hero-poster-portrait.webp); mỗi video <=1,2 MB, poster <=120 KB.
// Dùng: NODE_PATH=<puppeteer-core> FFMPEG=<đường dẫn ffmpeg> node scripts/vutru/hero-video-loop.js [land|port|all=all] [--keep]
//   (ffmpeg: `cd <thư mục tạm> && npm i ffmpeg-static` rồi FFMPEG=<thư mục tạm>/node_modules/ffmpeg-static/ffmpeg). Cổng http.server tự mở. Khung tạm: os.tmpdir()/hero-loop-*.
const { spawn, spawnSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), puppeteer = require('puppeteer-core');
const root = path.join(__dirname, '..', '..'), out = path.join(root, 'landing', 'lp', 'media'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const FF = process.env.FFMPEG || 'ffmpeg', FPS = 24, T0 = 4.6, SEC = 8, XF = 24, N = FPS * SEC, MAXV = 1.2 * 1024 * 1024, MAXP = 120 * 1024;
const MODES = { land: { w: 1280, h: 720, tag: '', mobile: false }, port: { w: 720, h: 1280, tag: '-portrait', mobile: true } };
const arg = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'all', keep = process.argv.includes('--keep');
const ff = (a) => { const r = spawnSync(FF, ['-hide_banner', '-loglevel', 'error', '-y', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr); };
async function capture(br, port, m, dir) {
  const pg = await br.newPage(); await pg.setViewport({ width: m.w, height: m.h, deviceScaleFactor: 1, isMobile: m.mobile, hasTouch: m.mobile });
  await pg.evaluateOnNewDocument(() => { try { localStorage.setItem('vt-set', JSON.stringify({ lang: 'vi', theme: 'dark', sound: false })); } catch (e) {} });
  await pg.goto('http://127.0.0.1:' + port + '/vu-tru/?intro=1&q=high', { waitUntil: 'load' }); await wait(6000);
  await pg.evaluate(() => { const i = __vt.cine.intro, o = i.update; i.update = () => o(0); document.documentElement.style.cursor = 'none'; }); // đóng băng đồng hồ, chỉ seek
  await pg.addStyleTag({ content: '.vt-ui2,.vt-mc,.vt-mc-say,[class*=skip],[class*=hint]{display:none!important}' });
  for (let i = 0; i < N; i++) {
    await pg.evaluate((t) => __vt.cine.intro.seek(t), T0 + i / FPS); await wait(i ? 330 : 1500);
    await pg.screenshot({ path: path.join(dir, 'f' + String(i).padStart(4, '0') + '.png'), type: 'png' });
    if (i % 24 === 0) process.stdout.write('.');
  }
  await pg.close(); console.log();
}
function build(m, dir) {
  const fg = `[0:v]split=3[a][b][c];[a]trim=start_frame=${XF}:end_frame=${N - XF},setpts=PTS-STARTPTS[mid];[b]trim=start_frame=${N - XF}:end_frame=${N},setpts=PTS-STARTPTS[tl];` +
    `[c]trim=start_frame=0:end_frame=${XF},setpts=PTS-STARTPTS[hd];[tl][hd]blend=all_expr='A*(1-N/${XF})+B*(N/${XF})'[bl];[mid][bl]concat=n=2:v=1[o]`;
  const inp = ['-framerate', String(FPS), '-i', path.join(dir, 'f%04d.png'), '-filter_complex', fg, '-map', '[o]', '-an'];
  fs.mkdirSync(out, { recursive: true });
  const target = (ext, enc) => { // hạ chất lượng dần tới khi <= 1,2 MB
    const f = path.join(out, 'hero' + m.tag + '.' + ext);
    for (const q of enc) { ff([...inp, ...q, f]); const s = fs.statSync(f).size; console.log(path.basename(f), s, q.join(' ')); if (s <= MAXV) return; }
    console.log('✗ ' + path.basename(f) + ' vẫn > 1,2 MB');
  };
  target('webm', [34, 38, 42, 46].map((c) => ['-c:v', 'libvpx-vp9', '-crf', String(c), '-b:v', '0', '-pix_fmt', 'yuv420p', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2']));
  target('mp4', [26, 29, 32, 35, 38].map((c) => ['-c:v', 'libx264', '-crf', String(c), '-preset', 'slower', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']));
  const poster = path.join(out, 'hero-poster' + m.tag + '.webp'); // khung đầu của vòng lặp = khung XF
  for (let q = 82; q >= 30; q -= 8) { ff(['-i', path.join(dir, 'f' + String(XF).padStart(4, '0') + '.png'), '-c:v', 'libwebp', '-quality', String(q), poster]); if (fs.statSync(poster).size <= MAXP) break; }
  console.log(path.basename(poster), fs.statSync(poster).size);
}
(async () => {
  const PORT = await new Promise((r) => { const t = require('net').createServer().listen(0, () => { const p = t.address().port; t.close(() => r(p)); }); });
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(root, 'landing'), stdio: 'ignore' }); await wait(1200);
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  try {
    for (const k of Object.keys(MODES)) {
      if (arg !== 'all' && arg !== k) continue;
      const dir = path.join(os.tmpdir(), 'hero-loop-' + k); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      await capture(br, PORT, MODES[k], dir); build(MODES[k], dir); if (!keep) fs.rmSync(dir, { recursive: true, force: true });
    }
  } finally { await br.close(); srv.kill(); }
})().catch((e) => { console.error(e); process.exit(1); });
