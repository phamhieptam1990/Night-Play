// Kiểm: không khu nào vừa có nước vừa có người (Đêm định mệnh 23:40 → 02:20, mỗi 10 phút).
// Chạy: NODE_PATH=<thư mục có puppeteer-core> node scripts/titanic/check-crowd-flood.js [khu...]   (không nêu khu = mọi khu trong ZONES)
const P = require('puppeteer-core'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '../../landing'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', svg: 'image/svg+xml', wasm: 'application/wasm' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), base = u.startsWith('/shared/') ? path.join(ROOT, '..') : ROOT;   // shared/ nằm ở gốc kho
  let f = path.join(base, u); if (!f.startsWith(base)) f = ROOT;
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[f.split('.').pop()] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
(async () => {
  await new Promise((ok) => srv.listen(0, ok));
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-flood-'));
  const b = await P.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', userDataDir: prof,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'], protocolTimeout: 600000 });
  let bad = 0;
  try {
    const pg = await b.newPage(); await pg.setViewport({ width: 1000, height: 700 });
    pg.on('pageerror', (e) => console.log('LOI TRANG', e.message));
    pg.on('response', (x) => { if (x.status() >= 400 && !/api\/t/.test(x.url())) console.log('HTTP', x.status(), x.url()); });
    await pg.goto(`http://localhost:${srv.address().port}/titanic/?nointro`, { waitUntil: 'networkidle2' });
    await pg.waitForFunction('window.TTCrowd', { timeout: 20000 });
    const zones = process.argv.slice(2).length ? process.argv.slice(2) : await pg.evaluate(async () => Object.keys((await import('/titanic/js/tt-crowd-data.js')).ZONES));
    await pg.evaluate(async () => { await (await import('/titanic/js/tt-night-app.js')).startNight(); });
    for (const z of zones) {
      await pg.evaluate(async (z) => {
        const c = await import('/titanic/js/tt-night-clock.js'); c.pause(); c.seek(1320);
        await (await import('/titanic/js/tt-night-app.js')).enterZone(z);
      }, z);
      const ok = await pg.waitForFunction((z) => TTCrowd.status().zone === z && TTCrowd.walk().state.rects.length, { timeout: 25000, polling: 200 }, z).then(() => 1, () => 0);
      if (!ok) { console.log(z, 'KHONG VAO DUOC'); bad++; continue; }
      await sleep(2500);
      const row = [];
      for (let T = 1420; T <= 1580; T += 10) {
        await pg.evaluate(async (T) => (await import('/titanic/js/tt-night-clock.js')).seek(T), T);
        await sleep(1150);                                         // đám đông cập nhật số người mỗi giây
        const [water, n] = await pg.evaluate(async (z, T) => {
          const F = await (await import('/titanic/js/tt-night-clock.js')).loadFlood(), q = F.zones.find((x) => x.id === z);
          const { levelAt } = await import('/titanic/js/tt-night-flood.js');
          return [q ? Math.max(0, Math.min(q.h, levelAt(F, q.comp, T) - q.floor)) : 0, TTCrowd.status().shown];
        }, z, T);
        const both = water > 0.02 && n > 0; if (both) bad++;
        row.push(`${String(Math.floor(T / 60) % 24).padStart(2, '0')}:${String(T % 60).padStart(2, '0')} ${water.toFixed(1)}m/${n}${both ? ' !!' : ''}`);
      }
      console.log(z.padEnd(20), row.join(' | '));
    }
  } finally { await Promise.race([b.close(), sleep(4000)]); b.process()?.kill('SIGKILL'); fs.rmSync(prof, { recursive: true, force: true }); srv.close(); }
  console.log(bad ? `✗ ${bad} chỗ có cả nước lẫn người (hoặc không vào được khu)` : '✓ không khu nào có cả nước lẫn người'); process.exitCode = bad ? 1 : 0;
})();
