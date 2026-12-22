// Quay video hero trang chủ từ cảnh mở màn /vu-tru (Chrome thật, CDP screencast) rồi nén WebM VP8 bằng ffmpeg.
// Dùng: NODE_PATH=<puppeteer-core> FFMPEG=<đường dẫn ffmpeg> node scripts/vutru/hero-video.js [giây=3.4] [bắt đầu=1.6]
// Ra: landing/lp/img/hero/hero.webm (câm, lặp "đi rồi lùi") + hero-poster.webp (khung giữa). Cổng http.server tự mở.
const { spawn, execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const root = path.join(__dirname, '..', '..'), out = path.join(root, 'landing', 'lp', 'img', 'hero'), tmp = path.join(require('os').tmpdir(), 'hero-frames');
const FF = process.env.FFMPEG || 'ffmpeg', DUR = +process.argv[2] || 3.7, START = +process.argv[3] || 6, FPS = 24, W = 1280, H = 720;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(out, { recursive: true });
  const PORT = await new Promise((r) => { const t = require('net').createServer().listen(0, () => { const p = t.address().port; t.close(() => r(p)); }); });
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(root, 'landing'), stdio: 'ignore' });
  await wait(1200);
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage(); await pg.setViewport({ width: W, height: H });
  const cdp = await pg.target().createCDPSession(), fr = []; let t0 = 0;
  cdp.on('Page.screencastFrame', async (f) => { const ts = f.metadata.timestamp; if (!t0) t0 = ts; fr.push([ts - t0, f.data]); try { await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }); } catch (e) {} });
  await pg.goto(`http://127.0.0.1:${PORT}/vu-tru/?q=high#intro`, { waitUntil: 'load' });
  await pg.addStyleTag({ content: 'body > *:not(#vt-stage){visibility:hidden!important}' });   // ẩn chữ "Tap to skip", phụ đề, UI: chỉ lấy cảnh 3D
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  await wait((START + DUR) * 1000 + 600); await cdp.send('Page.stopScreencast'); await br.close(); srv.kill();
  const sel = fr.filter((x) => x[0] >= START && x[0] <= START + DUR);
  console.log('khung chụp', fr.length, 'dùng', sel.length, '≈', (sel.length / DUR).toFixed(1), 'fps');
  // lấy khung gần nhất cho mỗi mốc 1/FPS
  const n = Math.floor(DUR * FPS);
  for (let i = 0; i < n; i++) { const t = START + i / FPS; let b = sel[0]; for (const x of sel) if (Math.abs(x[0] - t) < Math.abs(b[0] - t)) b = x; fs.writeFileSync(path.join(tmp, String(i).padStart(4, '0') + '.jpg'), Buffer.from(b[1], 'base64')); }
  const vf = 'format=yuv420p';
  const jp = fs.readdirSync(tmp).filter((f) => /^\d{4}\.jpg$/.test(f)).sort().map((f) => fs.readFileSync(path.join(tmp, f))), all = Buffer.concat(jp.concat(jp.slice().reverse()));   // đi rồi lùi = lặp liền mạch
  execFileSync(FF, ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-vcodec', 'mjpeg', '-i', 'pipe:0', '-vf', vf, '-c:v', 'libvpx', '-b:v', '0', '-crf', '22', '-g', '48', '-an', path.join(out, 'hero.webm')], { input: all, maxBuffer: 1 << 28 });
  fs.copyFileSync(path.join(tmp, String(Math.floor(n * 0.6)).padStart(4, '0') + '.jpg'), path.join(tmp, 'poster.jpg'));
  require('sharp')(path.join(tmp, 'poster.jpg')).resize(1280, 720).webp({ quality: 72 }).toFile(path.join(out, 'hero-poster.webp')).then(() => console.log('xong', fs.statSync(path.join(out, 'hero.webm')).size, fs.statSync(path.join(out, 'hero-poster.webp')).size));
})().catch((e) => { console.error(e); process.exit(1); });
