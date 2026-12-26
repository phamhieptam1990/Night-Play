// Kiểm tương tác cảnh sinh vật: chạm đúng con nào ra đúng con đó; giảm chuyển động; mở phim rồi về; không lỗi console.
// node check-life.js (server :8123 = landing/; PUPPETEER=<đường dẫn puppeteer-core>)
const P = require(process.env.PUPPETEER || 'puppeteer-core');
const sleep = (t) => new Promise((r) => setTimeout(r, t));
(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
  const p = await b.newPage(), errors = [];
  await p.setViewport({ width: 375, height: 553, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (c) => c.type() === 'error' && !/404/.test(c.text()) && errors.push(c.text().slice(0, 200)));
  await p.goto('http://localhost:8123/dai-duong/?debug=1&q=med', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__kp && window.__ddStats, { timeout: 30000 });
  await p.evaluate(async () => { window.__THREE_V = (await import('/kham-pha/engine/lib/three.module.min.js')).Vector3; });
  for (const d of [5, 12, 80, 600, 2500, 7000, 9000]) {
    await p.evaluate((d) => window.__kp.bar.set(d), d); await sleep(5500);
    const r = await p.evaluate(() => {
      const c = window.__kp.scene.crowd, cam = window.__kp.scene.R.camera, V = new window.__THREE_V(), out = [];
      for (const o of c.boxes()) {
        if (o.decor) continue;
        V.set(...o.c).project(cam);
        const x = (V.x * 0.5 + 0.5) * innerWidth, y = (-V.y * 0.5 + 0.5) * innerHeight;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight || o.swarm) continue;
        const got = c.pick(x, y); out.push(o.id + (got?.id === o.id ? ' ok' : ' -> ' + got?.id));
      }
      return out;
    });
    console.log('chạm', d, r.join('; ') || '(không có con trong khung)');
  }
  // giảm chuyển động: máy quay gần đứng yên
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.reload({ waitUntil: 'load' }); await p.waitForFunction(() => window.__kp && window.__ddStats, { timeout: 30000 }); await sleep(4000);
  const at = () => p.evaluate(() => window.__kp.scene.R.camera.position.toArray());
  const a = await at(); await sleep(3000); const c = await at();
  console.log('reduceMotion máy quay xê dịch', Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]).toFixed(3), 'm');
  // phim từng loài mở rồi về: cảnh chung phải hiện lại
  await p.evaluate(() => window.__kp.cine.open(window.__kp.species.find((s) => s.id === 'rua-bien-xanh'))); await sleep(5000);
  await p.evaluate(() => window.__kp.cine.close()); await sleep(5000);
  console.log('sau phim', JSON.stringify(await p.evaluate(() => window.__kp.scene.crowd.stats())));
  console.log('lỗi console:', errors.length ? errors.join(' | ') : 'không');
  await b.close();
})();
