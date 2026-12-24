// Chụp nhanh mỗi độ sâu một tấm cỡ đầy đủ (ẩn bảng debug): node shot-sea.js <thư mục> <desk|mobile> <độ sâu|độsâu@cảnh...>
// Server http://localhost:8123 = landing/; PUPPETEER=<đường dẫn puppeteer-core>
const P = require(process.env.PUPPETEER || 'puppeteer-core'), fs = require('fs');
const [,, out, mode, ...ds] = process.argv, sleep = (t) => new Promise((r) => setTimeout(r, t));
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await b.newPage(), m = mode === 'mobile';
  await p.setViewport(m ? { width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1440, height: 810 });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (c) => (c.type() === 'error' || c.type() === 'warn') && !/404|GPU stall|GL Driver/.test(c.text()) && console.log('CON', c.text().slice(0, 600)));
  await p.goto('http://localhost:8123/dai-duong/?' + (process.env.NODEBUG ? '' : 'debug=1&') + 'q=' + (m ? 'med' : 'high'), { waitUntil: 'load' });
  await p.waitForFunction(() => window.__kp && (window.__ddStats || !location.search.includes('debug')), { timeout: 30000 });
  await sleep(800);
  for (const d of ds) {
    const [dm, id] = d.split('@');
    await p.evaluate((v) => window.__kp.bar.set(+v), dm); await sleep(2600);
    if (id) await p.evaluate((v) => window.__kp.scene.crowd.show(v), id);
    await sleep(3600);
    const info = await p.evaluate(() => {
      for (const e of document.querySelectorAll('body *')) if (!e.children.length && /calls \d|Tam giác/.test(e.textContent)) e.style.visibility = 'hidden';
      const s = window.__ddStats || {}, c = window.__kp.scene.crowd.stats(), r = window.__kp.scene.R.renderer.info.render;
      return { tris: r.triangles, calls: r.calls, scene: c.scene, env: window.__kp.scene.env?.stats?.().tris, max: s.max };
    });
    await p.screenshot({ path: `${out}/${mode}-${d}.png` });
    console.log(mode, d, JSON.stringify(info));
  }
  await Promise.race([b.close(), sleep(5000)]);   // Chrome đôi khi treo lúc đóng
  b.process()?.kill('SIGKILL'); process.exit(0);
})();
