// Khói toàn trang /vu-tru: duyệt tuần tự mọi cảnh, ghi lỗi console / 404 / exception / chuỗi lẫn ngôn ngữ. Chạy: NODE_PATH=<puppeteer-core> node scripts/vutru/smoke.js [--base=http://localhost:8827] [--only=a,b] [--wait=7000]
// Mỗi cảnh một trang mới (không nhiễm trạng thái). Mạng ngoài (Open-Meteo, Mapillary, USGS...) lỗi không tính là lỗi trang — chỉ ghi 404/lỗi của chính /vu-tru.
const pp = require('puppeteer-core');
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const BASE = opt('base', 'http://localhost:8827'), ONLY = opt('only', '').split(',').filter(Boolean), WAIT = +opt('wait', 7000);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BODIES = ['mat-troi', 'sao-thuy', 'sao-kim', 'trai-dat', 'mat-trang', 'sao-hoa', 'ceres', 'vesta', 'bennu', 'sao-moc', 'europa', 'io', 'sao-tho', 'titan', 'sao-thien-vuong', 'sao-hai-vuong', 'sao-diem-vuong', 'ganymede', 'callisto', 'enceladus', 'triton', 'charon', 'phobos', 'deimos', 'eris', 'haumea', 'makemake', 'sao-choi-67p'];
const FX = ['nhat-thuc', 'nguyet-thuc', 'cuc-quang', 'sao-bang', 'iss', 'tuan-trang', 'bon-mua', 'thoi-tiet', 'nui-lua', 'dong-dat', 'mat-troi-tai-lua', 'mat-troi-bao', 'mat-troi-vet-den', 'sao-hoa-bao-bui',
  'sao-moc-vet-do', 'sao-moc-cuc-quang', 'io-nui-lua', 'sao-tho-enceladus', 'sao-tho-luc-giac', 'sao-choi', 'thien-thach-roi'];
const click = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
const ENG = /\b(Heading|artistic|simulation|Simulation|Altitude|altitude|Loading|Cancel|Settings|Earth|Moon|Mars|Solar System)\b/g;
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const SCENES = [
  ['intro', '/vu-tru/', async () => sleep(2000)],
  ['he', '/vu-tru/?nointro=1', async () => {}],
  ...BODIES.map((b) => ['the-' + b, '/vu-tru/?nointro=1#' + b, async () => {}]),
  ['ha-canh-sao-hoa', '/vu-tru/?nointro=1#sao-hoa', async (p) => { await sleep(4000); await click(p, '.vt-land-btn'); await sleep(WAIT * 2.5); }],
  ['ha-canh-mat-trang', '/vu-tru/?nointro=1#mat-trang', async (p) => { await sleep(4000); await click(p, '.vt-land-btn'); await sleep(WAIT * 2.5); }],
  ['ha-canh-sao-moc', '/vu-tru/?nointro=1#sao-moc', async (p) => { await sleep(4000); await click(p, '.vt-land-btn'); await sleep(WAIT * 2); }],
  ['di-bo-sao-hoa', '/vu-tru/?nointro=1#walk-sao-hoa', async () => sleep(WAIT)],
  ['di-bo-mat-trang', '/vu-tru/?nointro=1#walk-mat-trang', async () => sleep(WAIT)],
  ['di-bo-ha-long', '/vu-tru/?nointro=1#walk-halong', async () => sleep(WAIT)],
  ['trai-dat', '/vu-tru/?nointro=1#earth', async () => {}],
  ['vnm', '/vu-tru/?nointro=1#country-VNM', async () => {}],
  ['mly-ho-guom', '/vu-tru/?nointro=1#mly-21.0285,105.8523', async () => sleep(WAIT * 1.5)],
  ['ho-chieu', '/vu-tru/?nointro=1', async (p) => { await click(p, '[data-k=settings]'); await sleep(800); await p.evaluate(() => document.querySelectorAll('.vt-sheet .vt-cell')[0].click()); await sleep(1500); }],
  ['chia-se', '/vu-tru/?nointro=1#sao-hoa', async (p) => { await sleep(3000); await click(p, '.vt-shotbtn'); await sleep(1500); await click(p, '.vt-shot-x'); await sleep(500); }],
  ['ar-nut', '/vu-tru/?nointro=1&ar=ios#sao-hoa', async () => sleep(3000)],
  ...FX.map((f) => ['fx-' + f, '/vu-tru/?nointro=1#fx-' + f, async () => sleep(WAIT * 0.7)]),
];
// đổi ngôn ngữ vi↔en giữa chừng ở 3 cảnh
const SWITCH = [['doi-ngon-ngu-he', '#'], ['doi-ngon-ngu-the', '#sao-hoa'], ['doi-ngon-ngu-ha-long', '#walk-halong']];
const lang = async (p, to) => { await click(p, '[data-k=settings]'); await sleep(700); await p.evaluate(() => document.querySelectorAll('.vt-sheet .vt-cell')[1].click()); await sleep(700);
  await p.evaluate((t) => { const r = document.querySelectorAll('.vt-sheet .vt-cell'); [...r].find((x) => (t === 'en' ? /english/i : /ti[eế]ng vi/i).test(x.textContent)).click(); }, to); await sleep(900); await p.evaluate(() => { const d = document.querySelector('.vt-sheet [data-close], .vt-sheet-done, .vt-scrim'); if (d) d.click(); }); await sleep(600); };
const textScan = (p, want) => p.evaluate((want, ENGs, VIs) => {
  const t = [...document.querySelectorAll('.vt-ui2 *')].filter((e) => !e.children.length && e.offsetParent && e.textContent.trim()).map((e) => e.textContent.trim()).join(' | ');
  const er = new RegExp(ENGs, 'g'), vr = new RegExp(VIs, 'i');
  if (want === 'vi') return (t.match(/\b(Heading|artistic simulation|Simulation|Altitude|Speed|Loading|Walk|Jump)\b/g) || []).slice(0, 5);
  return t.split(' | ').filter((s) => vr.test(s) && !/[A-Z]{3}/.test(s)).slice(0, 5);
}, want, ENG.source, VI.source);
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  let bad = 0, n = 0; const list = SCENES.filter((s) => !ONLY.length || ONLY.includes(s[0]));
  const open = async (url, lg) => {
    const p = await br.newPage(), errs = [];
    p.on('pageerror', (e) => { if (!/localStorage/.test(e.message)) errs.push('exception: ' + e.message.slice(0, 160)); });
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|CORS|Access-Control|api\.open-meteo|mapillary|usgs|ERR_/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    p.on('response', (r) => { const u = r.url(); if (r.status() >= 400 && u.startsWith(BASE)) errs.push(r.status() + ' ' + u.replace(BASE, '')); });
    p.on('requestfailed', (r) => { const u = r.url(); if (u.startsWith(BASE) && !/net::ERR_ABORTED/.test(r.failure() && r.failure().errorText)) errs.push('failed ' + u.replace(BASE, '')); });
    await p.evaluateOnNewDocument((l) => { try { localStorage.setItem('vt-set', JSON.stringify({ lang: l, theme: 'dark', fs: 1 })); localStorage.setItem('theme', 'dark'); } catch (e) { /* about:blank */ } }, lg);
    await p.setViewport({ width: 375, height: 553, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await p.goto(BASE + url, { waitUntil: 'load', timeout: 60000 }).catch((e) => errs.push('goto ' + e.message)); return { p, errs };
  };
  for (const [name, url, run] of list) for (const lg of name.startsWith('fx-') || name.startsWith('the-') ? ['vi'] : ['vi', 'en']) {
    n++; const { p, errs } = await open(url, lg);
    try { await sleep(2500); await run(p); await sleep(WAIT * 0.4); const mix = await textScan(p, lg); if (mix.length) errs.push('lẫn ngôn ngữ (' + lg + '): ' + mix.join(' / ')); } catch (e) { errs.push('lỗi chạy: ' + e.message.slice(0, 120)); }
    if (errs.length) { bad++; console.log('✗ ' + name + ' [' + lg + '] ' + [...new Set(errs)].slice(0, 4).join(' ‖ ')); } await p.close();
  }
  for (const [name, hash] of SWITCH) {
    if (ONLY.length && !ONLY.includes(name)) continue; n++; const { p, errs } = await open('/vu-tru/?nointro=1' + hash, 'vi');
    try { await sleep(WAIT); await lang(p, 'en'); await sleep(1500); const a = await textScan(p, 'en'); await lang(p, 'vi'); await sleep(1500); const b = await textScan(p, 'vi');
      if (a.length) errs.push('lẫn vi trong en: ' + a.join(' / ')); if (b.length) errs.push('lẫn en trong vi: ' + b.join(' / ')); } catch (e) { errs.push('lỗi chạy: ' + e.message.slice(0, 120)); }
    if (errs.length) { bad++; console.log('✗ ' + name + ' ' + [...new Set(errs)].slice(0, 4).join(' ‖ ')); } await p.close();
  }
  await br.close(); console.log(bad ? '✗ ' + bad + ' lỗi / ' + n + ' cảnh' : '✓ smoke đạt ' + n + ' cảnh'); process.exit(bad ? 1 : 0);
})();
