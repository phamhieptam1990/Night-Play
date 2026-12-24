// Khổ thấp: thêm COVER=thap. Chạy: NODE_PATH=<thư mục puppeteer-core> node render.js [thư mục game-deploy] [thư mục xuất]
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { execFileSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const SITE = path.join(process.argv[2] || '/Users/lap60775/a4b/game-deploy', 'landing');
const OUT = process.argv[3] || '/Users/lap60775/a4b/luu-phien-24-12/anh-bia-facebook';
const LOW = process.env.COVER === 'thap', H = LOW ? 720 : 924, TAG = LOW ? '-thap' : '';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp' };
const server = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const file = u.startsWith('/site/') ? path.join(SITE, u.slice(6)) : path.join(__dirname, u === '/' ? 'index.html' : u);
  fs.readFile(file, (e, data) => {
    if (e) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); s.end(data);
  });
});

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'fbcover-'));
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, userDataDir: profile,
      args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'],
    });
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('pageerror', e.message));
    page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 600)));
    await page.setViewport({ width: 1640, height: H, deviceScaleFactor: 2 });
    await page.goto(`http://127.0.0.1:${server.address().port}/${LOW ? '?v=thap' : ''}`);
    await page.waitForFunction('window.__done === true', { timeout: 40000 });
    fs.mkdirSync(OUT, { recursive: true });
    const png = path.join(OUT, `nightplay-cover${TAG}.png`), jpg = path.join(OUT, `nightplay-cover${TAG}.jpg`);
    await page.screenshot({ path: png });
    execFileSync('sips', ['-m', '/System/Library/ColorSync/Profiles/sRGB Profile.icc', png]);
    await page.screenshot({ path: jpg, type: 'jpeg', quality: 93 });
    await require('./preview.js')(page, jpg, path.join(OUT, `xem-thu${TAG}.jpg`), LOW);
  } finally {
    if (browser) await browser.close();
    server.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }
})();
