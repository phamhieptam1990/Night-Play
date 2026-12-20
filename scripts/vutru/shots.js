// Chụp ảnh + đo fps trang /vu-tru. Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/shots.js <outDir> [baseUrl]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const out = process.argv[2], base = process.argv[3] || 'http://localhost:8811/vu-tru/index.html';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SIZES = [['m375', 375, 553, 3, true], ['land844', 844, 390, 3, true], ['d1200', 1200, 640, 1, false]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  const log = [];
  for (const [tag, w, h, dpr, touch] of SIZES) {
    const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, isMobile: touch, hasTouch: touch });
    p.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push(tag + ' ' + m.text()); }); p.on('pageerror', e => log.push(tag + ' ERR ' + e.message));
    await p.goto(base + '?fps=1', { waitUntil: 'load' }); await sleep(3500);
    await p.screenshot({ path: `${out}/${tag}-1-he.png` });
    const fps1 = await p.evaluate(() => window.__vtFps.samples.slice(-3));
    await p.evaluate(() => window.__vt.focus('sao-hoa')); await sleep(2200);
    await p.screenshot({ path: `${out}/${tag}-2-saohoa.png` });
    await p.evaluate(() => window.__vt.focus && 0); await p.click('#vt-land'); await sleep(2500);
    await p.screenshot({ path: `${out}/${tag}-3-360.png` });
    const st = await p.evaluate(() => ({ state: window.__vt.state, back: JSON.stringify(document.getElementById('vt-back').getBoundingClientRect()), dpr: window.__vtDpr }));
    const fps3 = await p.evaluate(() => window.__vtFps.samples.slice(-3));
    await p.click('#vt-back'); await sleep(800); const s2 = await p.evaluate(() => window.__vt.state);
    await p.click('#vt-back'); await sleep(1800); const s3 = await p.evaluate(() => window.__vt.state);
    log.push(`${tag} fps he=${fps1} pano=${fps3} state=${st.state} back=${st.back} dpr=${st.dpr} backflow=${s2}>${s3}`);
    await p.close();
  }
  await b.close(); console.log(log.join('\n'));
})().catch(e => { console.error(e); process.exit(1); });
