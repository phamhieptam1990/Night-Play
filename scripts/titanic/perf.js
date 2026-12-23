#!/usr/bin/env node
// Đo hiệu năng Titanic: LCP + byte tải tới lúc sẵn sàng (4G chậm + CPU 4×), rồi fps đi bộ trong 1 khu (rAF 6 s, cần ảo đẩy tới).
//   NODE_PATH=<puppeteer-core> node scripts/titanic/perf.js [base=http://localhost:3411] [--zone=grand-staircase] [--nothrottle]
const A = process.argv.slice(2), BASE = A.find((a) => /^http/.test(a)) || 'http://localhost:3498', ZONE = (A.find((a) => a.startsWith('--zone=')) || '--zone=grand-staircase').slice(7);
// máy chủ tĩnh nén brotli/gzip như CDN thật (máy chủ dev không nén làm số byte phình ×3-4)
if (BASE.endsWith(':3498')) { const fs = require('fs'), path = require('path'), zlib = require('zlib'), R = path.join(__dirname, '..', '..', 'landing'), MT = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.mp3': 'audio/mpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
  require('http').createServer((q, r) => { let f = path.join(R, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; if (!f.startsWith(R) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    const ext = path.extname(f), b = fs.readFileSync(f), h = { 'content-type': MT[ext] || 'application/octet-stream' }, ae = q.headers['accept-encoding'] || '';
    if (/\.(js|css|html|json)$/.test(f)) { if (ae.includes('br')) { h['content-encoding'] = 'br'; return r.writeHead(200, h), r.end(zlib.brotliCompressSync(b)); } }
    r.writeHead(200, h); r.end(b); }).listen(3498); }
(async () => {
  const pp = require('puppeteer-core'), exe = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const br = await pp.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const res = {}, errs = [];
  for (const phase of ['load', 'walk']) {
    const pg = await br.newPage(); await pg.setViewport({ width: 390, height: 664, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
    const cdp = await pg.createCDPSession(); let bytes = 0; await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    if (!A.includes('--nothrottle')) { await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
    await pg.evaluateOnNewDocument(() => { try { localStorage.setItem('tt-set', JSON.stringify({ ob: true, theme: 'dark', audio: false })); sessionStorage.setItem('tt-intro-seen', '1'); } catch (e) { /* */ }
      window.__lcp = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); });
    const t0 = Date.now();
    await pg.goto(BASE + '/titanic/' + (phase === 'walk' ? '?walkdbg=' + ZONE + '&nointro' : '?nointro'), { waitUntil: 'domcontentloaded' });
    await pg.waitForSelector('html.tt-ready', { timeout: 120000 });
    if (phase === 'load') { await new Promise((x) => setTimeout(x, 3000)); res.lcpMs = Math.round(await pg.evaluate(() => window.__lcp)); res.readyMs = Date.now() - t0; res.loadKB = Math.round(bytes / 1024); }
    else {
      await new Promise((x) => setTimeout(x, 6000)); bytes = 0;
      const f = await pg.evaluate(() => new Promise((ok) => { let n = 0, s = performance.now(), worst = 0, l = s; const k = (t) => { n++; worst = Math.max(worst, t - l); l = t; if (t - s < 6000) requestAnimationFrame(k); else ok({ fps: +(n / ((t - s) / 1000)).toFixed(1), worstMs: Math.round(worst) }); };
        requestAnimationFrame(k); for (const e of ['w']) addEventListener('keydown', () => 0); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true })); }));
      Object.assign(res, { walkZone: ZONE, walkFps: f.fps, worstFrameMs: f.worstMs });
    }
    await pg.close();
  }
  console.log(JSON.stringify({ ...res, errors: errs.slice(0, 3) })); await br.close(); process.exit(0);
})();
