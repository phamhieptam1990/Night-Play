// Sinh mô hình AR "Đặt hành tinh trên bàn": landing/vu-tru/img/ar/<id>.glb (Android Scene Viewer) + <id>.usdz (iOS AR Quick Look).
// Cầu + texture sẵn có (Solar System Scope CC BY 4.0), Sao Thổ có vành. Dựng bằng three r170 GLTFExporter/USDZExporter trong Chrome thật.
// Chạy: NODE_PATH=<puppeteer-core>/.. node scripts/vutru/ar-build.js [id...]   (mặc định 10 vật thể)
const puppeteer = require('puppeteer-core'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), LAND = path.join(ROOT, 'landing'), VEND = path.join(__dirname, 'ar-vendor'), OUT = path.join(LAND, 'vu-tru/img/ar');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json' };
const ARGS = process.argv.slice(2);
const PAGE = fs.readFileSync(path.join(__dirname, 'ar-page.html'), 'utf8');
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/ar-gen.html') { r.setHeader('content-type', 'text/html'); return r.end(PAGE); }
  const f = u.startsWith('/ar-vendor/') ? path.join(VEND, u.slice(11)) : path.join(LAND, u);
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); r.end(d); });
});
(async () => {
  await new Promise((ok) => srv.listen(0, ok)); const port = srv.address().port; fs.mkdirSync(OUT, { recursive: true });
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await br.newPage(); p.on('pageerror', (e) => console.error('page', e.message)); p.on('console', (m) => m.type() === 'error' && console.error('console', m.text()));
  await p.goto(`http://localhost:${port}/ar-gen.html`); await p.waitForFunction('window.__ready === true', { timeout: 30000 });
  const ids = ARGS.length ? ARGS : await p.evaluate(() => window.IDS);
  for (const id of ids) {
    for (const fmt of ['glb', 'usdz']) {
      const b64 = await p.evaluate((i, f) => window.build(i, f), id, fmt);
      const buf = Buffer.from(b64, 'base64'); fs.writeFileSync(path.join(OUT, `${id}.${fmt}`), buf);
      console.log(id + '.' + fmt, (buf.length / 1048576).toFixed(2) + ' MB');
    }
  }
  await br.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
