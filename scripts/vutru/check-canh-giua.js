// Kiểm hành tinh / địa cầu nằm giữa khung: cột thông tin thu -> giữa màn; cột mở -> giữa vùng trống bên trái cột (sai số ≤ 2% bề ngang).
// Chạy: NODE_PATH=<puppeteer-core> node scripts/vutru/check-canh-giua.js [--base=http://127.0.0.1:8181] [--only=1440x900] [--shot=<thư mục>]
// Các cỡ màn chạy song song, mất 1,5-3 phút tuỳ tải máy.
// Bật giảm chuyển động để đỡ chờ cảnh bay. Màn dọc chỉ kiểm giữa theo chiều ngang (và in độ cao tâm để so trước/sau).
const pp = require('puppeteer-core');
const opt = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const BASE = opt('base', 'http://127.0.0.1:8181'), ONLY = opt('only', ''), SHOT = opt('shot', ''), LIMIT = +opt('limit', 300) * 1000;
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const SIZES = [[1440, 900], [1271, 690], [844, 390], [1024, 1366], [390, 844]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0;

async function settle(p, want) { // đợi tới nơi, rồi thêm một nhịp canh khung (450ms + tween)
  await p.waitForFunction((w) => { const v = window.__vt; return v && v.state === w && !v.rig.tween && !document.body.classList.contains('vt-cine-on'); }, { timeout: 30000, polling: 100 }, want);
  await p.evaluate(() => { window.__fxN = 0; });
  await sleep(1400);
  await p.waitForFunction(() => !window.__vt.rig.tween, { timeout: 10000 });
}
const measure = (p, id) => p.evaluate((id) => {
  const cam = window.__vt.camera, v = cam.position.clone(); window.__vt.sys.worldPos(id, v); v.project(cam);
  const W = innerWidth, H = innerHeight, x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
  const c = document.querySelector('.vt-card:not([hidden]):not([inert])'), side = matchMedia('(orientation: landscape) and (max-height: 500px), (min-width: 900px) and (min-height: 501px)').matches;
  const open = !!(side && c && !document.documentElement.classList.contains('pd-an')), free = open ? c.offsetLeft : W;
  return { x, y, W, H, open, want: free / 2, again: window.__fxN };
}, id);

async function run(br, w, h, console) {
  const ctx = await br.createBrowserContext(), p = await ctx.newPage(), tag = w + 'x' + h, errs = [];
  p.on('pageerror', (e) => errs.push(e.message.slice(0, 160)));
  await p.setViewport({ width: w, height: h });
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const load = async (hash) => {
    await p.goto(BASE + '/vu-tru/?nointro=1' + hash, { waitUntil: 'load', timeout: 60000 });
    await p.waitForFunction(() => window.__vt && window.vtUi && window.__vtEarth && document.getElementById('vt-load').classList.contains('vt-done'), { timeout: 40000 });
    await p.evaluate(() => { const rig = window.__vt.rig, to = rig.to; window.__fxN = 0; rig.to = (g, ...a) => { if (g.fx != null) window.__fxN++; return to(g, ...a); }; });
  };
  const go = (scene, id) => p.evaluate((d) => dispatchEvent(new CustomEvent('vt:go', { detail: d })), { scene, id });
  const click = (sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) throw new Error('thiếu ' + s); e.click(); }, sel);
  const check = async (name, id, state = 'body', pic = '') => {
    await settle(p, state); const m = await measure(p, id), off = (m.x - m.want) / m.W * 100, ok = Math.abs(off) <= 2;
    if (!ok) bad++;
    console.log(`${ok ? '✓' : '✗'} ${tag} ${name.padEnd(34)} cột ${m.open ? 'mở ' : 'thu'}`
      + ` tâm x=${m.x.toFixed(0)} cần ${m.want.toFixed(0)} lệch ${off.toFixed(1)}% y=${(m.y / m.H * 100).toFixed(0)}% chỉnh-sau-khi-tới=${m.again}`);
    if (SHOT && pic) await p.screenshot({ path: `${SHOT}/${tag}-${pic}.jpg`, type: 'jpeg', quality: 80 });
  };
  const side = w >= 900 || (w > h && h <= 500);
  const fold = () => (side ? click('.vt-card:not([hidden]) .vt-fold-x') : null), unfold = () => (side ? click('.vt-fold-tab') : null);
  await load('#sao-hoa'); await check('mở #sao-hoa', 'sao-hoa');
  await go('body', 'sao-moc'); await check('cột mở -> Sao Mộc', 'sao-moc');
  await go('body', 'sao-tho'); await check('cột mở -> Sao Thổ', 'sao-tho', 'body', 'mo');
  await fold(); await check('thu cột', 'sao-tho');
  await go('body', 'sao-thuy'); await check('thu -> sao-thuy', 'sao-thuy');
  for (const id of ['sao-kim', 'sao-choi-67p', 'sao-tho']) { // đường người dùng hay đi: về Hệ rồi bấm hành tinh khác
    await go('system'); await settle(p, 'system'); await go('body', id); await check('thu -> Hệ -> ' + id, id, 'body', id === 'sao-kim' ? 'thu' : '');
  }
  await load('?tai-lai#sao-thien-vuong'); await check('tải lại khi thu #sao-thien-vuong', 'sao-thien-vuong');
  await unfold(); await check('mở cột lại', 'sao-thien-vuong');
  await go('earth'); await check('Trái Đất (địa cầu)', 'trai-dat', 'earth');
  await go('country', 'VNM'); await check('quốc gia VNM, cột mở', 'trai-dat', 'earth');
  await fold(); await check('quốc gia VNM, thu cột', 'trai-dat', 'earth');
  await go('country', 'JPN'); await check('thu -> quốc gia JPN', 'trai-dat', 'earth');
  await unfold(); await check('quốc gia JPN, mở cột', 'trai-dat', 'earth');
  await go('system'); await settle(p, 'system'); await go('body', 'sao-moc'); await check('Hệ -> Sao Mộc, cột mở', 'sao-moc');
  await fold(); await go('system'); await settle(p, 'system'); await go('body', 'sao-hai-vuong'); await check('Hệ -> Sao Hải Vương, cột thu', 'sao-hai-vuong');
  await go('body', 'mat-trang'); await settle(p, 'body');
  await go('walk', 'mat-trang'); await settle(p, 'walk'); await p.evaluate(() => dispatchEvent(new CustomEvent('vt:back'))); await check('đi bộ -> về, cột thu', 'mat-trang');
  await go('pano', 'sao-kim'); await p.waitForFunction(() => window.__vt.state === 'pano' && !document.body.classList.contains('vt-cine-on'), { timeout: 40000 });
  await p.evaluate(() => dispatchEvent(new CustomEvent('vt:back'))); await sleep(900); await check('360° -> về, cột thu', 'sao-kim');
  if (errs.length) { bad++; console.log('✗ ' + tag + ' lỗi trang: ' + errs.slice(0, 3).join(' | ')); }
  await ctx.close();
}

(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--ignore-gpu-blocklist', '--use-angle=metal',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  const stop = setTimeout(async () => { console.log('✗ quá ' + LIMIT / 1000 + 's'); await br.close(); process.exit(2); }, LIMIT);
  await Promise.all(SIZES.filter(([w, h]) => !ONLY || ONLY === w + 'x' + h).map(async ([w, h]) => { // các cỡ chạy song song trong một Chrome, in gộp theo cỡ
    const out = [], log = { log: (s) => out.push(s) };
    try { await run(br, w, h, log); } catch (e) { bad++; out.push('✗ ' + w + 'x' + h + ' dừng: ' + e.message.slice(0, 200)); }
    console.log(out.join('\n'));
  }));
  clearTimeout(stop); await br.close();
  console.log(bad ? '✗ ' + bad + ' bước lệch/lỗi' : '✓ mọi bước ở giữa'); process.exit(bad ? 1 : 0);
})();
