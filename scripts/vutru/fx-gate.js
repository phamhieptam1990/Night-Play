// Cổng giao diện FX6b (thời tiết, mùa, núi lửa, động đất): chạy check-contrast + check-mobile-layout.measure trên từng màn, ma trận cỡ × theme × fs.
// Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/fx-gate.js [--base=http://localhost:8827] [--shot=thư-mục] [--only=tên,tên] [--w=375]
const pp = require('puppeteer-core'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const BASE = opt('base', 'http://localhost:8827'), SHOT = opt('shot', ''), ONLY = opt('only', '').split(',').filter(Boolean);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ml = require('../check-mobile-layout.js').measure;
const src = fs.readFileSync(path.join(__dirname, '../check-contrast.js'), 'utf8'), a = src.indexOf('function measure()'), b = src.indexOf('\n(async () =>', a);
const cm = new Function('return (' + src.slice(a, b).trim().replace(/^function measure\(\)/, 'function()') + ')')();
const fxGo = (p, id, o) => p.evaluate((i, op) => import('/vu-tru/js/vt-fx-all.js').then(() => window.__vt.fx.start(i, op)), id, o || {});
const chip = (p) => p.evaluate(() => { const c = document.querySelector('.vt-fxg-chip'); if (c) c.click(); return !!c; });
const STATES = {
  'thoi-tiet': async (p) => { await fxGo(p, 'thoi-tiet', { lat: 64.15, lon: -21.94, view: 'snow' }); await sleep(4500); },
  'thoi-tiet-ds': async (p) => { await fxGo(p, 'thoi-tiet', { lat: 21.03, lon: 105.85, view: 'rain' }); await sleep(3500); await chip(p); await sleep(500); },
  'bon-mua': async (p) => { await fxGo(p, 'bon-mua', { at: Date.UTC(2026, 0, 20, 5) }); await sleep(4000); },
  'nui-lua-cau': async (p) => { await fxGo(p, 'nui-lua'); await sleep(4000); },
  'nui-lua-ds': async (p) => { await fxGo(p, 'nui-lua'); await sleep(3500); await chip(p); await sleep(500); },
  'nui-lua-canh': async (p) => { await fxGo(p, 'nui-lua', { id: 'etna' }); await sleep(8500); },
  'dong-dat': async (p) => { await fxGo(p, 'dong-dat'); await sleep(6000); },
  'dong-dat-ds': async (p) => { await fxGo(p, 'dong-dat'); await sleep(6000); await chip(p); await sleep(500); },
  'live-360': async (p) => { await p.evaluate(() => dispatchEvent(new CustomEvent('vt:mly-go', { detail: { lat: 64.1466, lon: -21.9426 } }))); await sleep(13000); await chip(p);
    await sleep(500); },
  'live-halong': async (p) => { await p.evaluate(() => window.__vtWalk.go('halong', 'country')); await sleep(10000); await chip(p); await sleep(500); }
};
// các hiện tượng còn lại (R5): mỗi id một màn thân + một màn mở chip/danh sách; ngày nhật/nguyệt thực chọn theo NASA
const EXTRA = { 'nhat-thuc': { at: Date.UTC(2027, 7, 2, 9) }, 'nguyet-thuc': { at: Date.UTC(2028, 6, 6, 18) }, 'cuc-quang': {}, 'sao-bang': {}, iss: {}, 'tuan-trang': {} };
for (const id of ['mat-troi-tai-lua', 'mat-troi-bao', 'mat-troi-vet-den', 'sao-hoa-bao-bui', 'sao-moc-vet-do', 'sao-moc-cuc-quang', 'io-nui-lua', 'sao-tho-enceladus', 'sao-tho-luc-giac', 'sao-choi', 'thien-thach-roi']) EXTRA[id] = {};
for (const [id, o] of Object.entries(EXTRA)) {
  STATES['x-' + id] = async (p) => { await fxGo(p, id, o); await sleep(6000); };
  STATES['x-' + id + '-ds'] = async (p) => { await fxGo(p, id, o); await sleep(5000); await chip(p); await sleep(500); };
}
const SIZES = [[375, 553], [390, 664]].filter(([w]) => !opt('w', '') || String(w) === opt('w', ''));
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
  let bad = 0, n = 0;
  for (const [w, h] of SIZES) for (const th of ['light', 'dark']) for (const fsz of [1, 4]) for (const name of Object.keys(STATES)) {
    if (ONLY.length && !ONLY.includes(name)) continue; const tag = `${w}x${h} ${th} fs${fsz} ${name}`; n++;
    const p = await br.newPage(); const errs = []; p.on('pageerror', (e) => { if (!/localStorage/.test(e.message)) errs.push(e.message); });
    p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text().slice(0, 140)); });
    await p.evaluateOnNewDocument((c) => { localStorage.setItem('vt-set', JSON.stringify({ lang: 'vi', theme: c.th, fs: c.fs })); localStorage.setItem('theme', c.th); }, { th, fs: fsz });
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    try {
      await p.goto(BASE + '/vu-tru/?nointro=1&q=low', { waitUntil: 'load', timeout: 60000 }); await sleep(3000);
      await p.addStyleTag({ content: '.vt-ui2{opacity:1!important;pointer-events:auto!important;transition:none!important}body.vt-cine-on .vt-ui2>:not(.vt-vsub){opacity:1!important;visibility:visible!important;pointer-events:auto!important}' });
      await STATES[name](p); if (SHOT) await p.screenshot({ path: `${SHOT}/${w}x${h}-${th}-fs${fsz}-${name}.png` });
      const cr = (await p.evaluate(cm)).filter((x) => x.ok === false), lr = await p.evaluate(ml);
      for (const f of cr.slice(0, 6)) { bad++; console.log('✗ contrast ' + tag + ' ' + f.k + '<' + f.need + ' ' + f.label); }
      for (const f of lr.slice(0, 6)) { bad++; console.log('✗ layout ' + tag + ' ' + f.type + ': ' + f.sel + (f.text ? ' «' + f.text + '»' : '') + (f.note ? ' — ' + f.note : '')); }
    } catch (e) { bad++; console.log('✗ lỗi ' + tag + ' ' + e.message); }
    if (errs.length) { bad++; console.log('✗ console ' + tag + ' ' + errs[0]); } await p.close();
  }
  await br.close(); console.log(bad ? '✗ ' + bad + ' lỗi / ' + n + ' màn' : '✓ cổng đạt ' + n + ' màn'); process.exit(bad ? 1 : 0);
})();
