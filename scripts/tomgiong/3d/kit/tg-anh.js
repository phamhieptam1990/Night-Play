// Hai hình tĩnh cho trang Tôm giống: tô trắng nhìn thẳng xuống (mười hai con, mười một con bằng nhau, một con nhỏ)
// và cận thành bể có tôm con bám. Hình minh hoạ.
// Chạy: node scripts/tomgiong/3d/server.js 8794 "$PWD/scripts/tomgiong/3d/kit" &
//       NODE_PATH=<puppeteer-core> node scripts/tomgiong/3d/kit/tg-anh.js [--cong=8794]
const fs = require('fs'), path = require('path');
const P = require('puppeteer-core');
const DIR = path.join(__dirname, '..', '..', '..', '..', 'landing', 'tomgionghuyhoang', 'img', 'kit');
const port = (process.argv.find((a) => a.startsWith('--cong=')) || '').split('=')[1] || 8794;

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage();
    p.on('pageerror', (e) => console.log('LỖI TRANG', e.message));
    p.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 500)));
    await p.goto(`http://localhost:${port}/__tmp/tg-anh.html`);
    await p.waitForFunction('window.ready', { timeout: 30000 });
    for (const [ten, size, q] of await p.evaluate(() => window.ds)) {
      for (const [suf, w] of [['', size], ['-s', Math.round(size * 0.6)]]) {
        const url = await p.evaluate((t, w, q) => window.ve(t, w, q), ten, w, q);
        fs.writeFileSync(path.join(DIR, `${ten}${suf}.webp`), Buffer.from(url.split(',')[1], 'base64'));
        console.log(ten + suf, Math.round(url.length * 0.75 / 1000), 'KB');
      }
    }
    console.log('con nhỏ ở', JSON.stringify(await p.evaluate(() => window.nho)));
  } finally { await b.close(); }
})().catch((e) => { console.error(e.message); process.exit(1); });
