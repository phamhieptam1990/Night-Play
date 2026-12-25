// Cổng cuối trang /vu-tru (UI): chạy check-contrast + check-mobile-layout.measure trên mọi màn, ma trận cỡ × theme × fs × ngôn ngữ.
// Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/r3b-gate.js [--base=http://localhost:8818] [--shot=thư-mục] [--only=tên,tên] [--quick]
// Đưa UI vào từng trạng thái bằng sự kiện vt:scene (không chờ chuyến bay 3D); ép .vt-ui2 hiện dù cine-on.
const pp = require('puppeteer-core'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (k, d) => { const a = A.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=').slice(1).join('=') : d; };
const BASE = opt('base', 'http://localhost:8818'), SHOT = opt('shot', ''), ONLY = opt('only', '').split(',').filter(Boolean), QUICK = A.includes('--quick');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ml = require('../check-mobile-layout.js').measure;
const src = fs.readFileSync(path.join(__dirname, '../check-contrast.js'), 'utf8'), a = src.indexOf('function measure()'), b = src.indexOf('\n(async () =>', a);
const cm = new Function('return (' + src.slice(a, b).trim().replace(/^function measure\(\)/, 'function()') + ')')();
const scene = (p, scene, id) => p.evaluate((s, i) => window.dispatchEvent(new CustomEvent('vt:scene', { detail: { scene: s, id: i } })), scene, id);
const click = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel);
const detent = async (p, sel, n) => { for (let i = 0; i < 3; i++) { const d = await p.evaluate((s) => { const e = document.querySelector(s); return e && e.dataset.detent; }, sel); if (+d === n) break; await click(p, sel + ' .vt-grip'); await sleep(900); } await sleep(500); };
const SEED = (() => { const now = Date.now(), st = {}; let i = 0; for (const [k, id, m] of [['body', 'mat-troi'], ['body', 'sao-hoa'], ['body', 'sao-tho'], ['country', 'VNM', { cont: 'AS' }], ['country', 'FRA', { cont: 'EU' }], ['place', 'halong'], ['mly', '1', { ll: [105.8, 21], iso: 'VNM' }]]) st[k + ':' + id] = { k, i: id, t: now - 86400000 * i++, l: now, n: 1, m }; return JSON.stringify({ v: 1, name: 'Bi', stamps: st, badges: { first: now } }); })();
const openPass = async (p, i) => { await click(p, '[data-k=settings]'); await sleep(700); await p.evaluate(() => document.querySelectorAll('.vt-sheet .vt-cell')[0].click()); await sleep(900);
  await p.evaluate((i) => { const t = document.querySelector('.vt-pp-track'); t.scrollTo({ left: t.children[i].offsetLeft - t.children[0].offsetLeft, behavior: 'auto' }); }, i); await sleep(500); };
const STATES = {
  he: async (p) => scene(p, 'system'),
  'the-nho': async (p) => { await scene(p, 'body', 'sao-hoa'); await sleep(900); await detent(p, '.vt-card:not([hidden])', 0); },
  'the-vua': async (p) => { await scene(p, 'body', 'sao-hoa'); await sleep(900); await detent(p, '.vt-card:not([hidden])', 1); },
  'the-lon': async (p) => { await scene(p, 'body', 'sao-hoa'); await sleep(900); await detent(p, '.vt-card:not([hidden])', 2); },
  'tim-thien-the': async (p) => { await click(p, '[data-k=search]'); await sleep(900); },
  'tim-quoc-gia': async (p) => { await click(p, '[data-k=search]'); await sleep(700); await p.evaluate(() => { const i = document.querySelector('.vt-sbar input'); i.value = 'viet'; i.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(900); },
  'cai-dat': async (p) => { await click(p, '[data-k=settings]'); await sleep(900); },
  'cai-dat-ngon-ngu': async (p) => { await click(p, '[data-k=settings]'); await sleep(700); await p.evaluate(() => document.querySelectorAll('.vt-sheet .vt-cell')[1].click()); await sleep(700); },
  'cai-dat-co-chu': async (p) => { await click(p, '[data-k=settings]'); await sleep(700); await p.evaluate(() => { const c = document.querySelectorAll('.vt-sheet .vt-cell'); c[2] && c[2].click(); }); await sleep(700); },
  'hochieu-bia': async (p) => { await openPass(p, 0); },
  'hochieu-he': async (p) => { await openPass(p, 1); },
  'hochieu-chau-a': async (p) => { await openPass(p, 2); },
  'hochieu-diem-den': async (p) => { await openPass(p, 8); },
  'hochieu-huy-hieu': async (p) => { await openPass(p, 9); },
  'dau-moi': async (p) => { await p.evaluate(() => window.vtPassport.stamp('event', 'gate', { name: { vi: 'Nhật thực thử', en: 'Test eclipse' } })); await p.waitForSelector('.vt-pp-toast', { timeout: 6000 }); await sleep(1800); },
  'trai-dat': async (p) => { await scene(p, 'earth'); await sleep(900); },
  'vn-nho': async (p) => { await scene(p, 'country', 'VNM'); await sleep(1500); await detent(p, '#vt-country', 0); },
  'vn-vua': async (p) => { await scene(p, 'country', 'VNM'); await sleep(1500); await detent(p, '#vt-country', 1); },
  'vn-lon': async (p) => { await scene(p, 'country', 'VNM'); await sleep(1500); await detent(p, '#vt-country', 2); },
  'vn-ban-do': async (p) => { await scene(p, 'country', 'VNM'); await sleep(1500); await detent(p, '#vt-country', 2); await p.evaluate(() => { const m = document.querySelector('.vt-map-box'); if (m) { m.style.scrollMarginTop = '100px'; m.scrollIntoView({ block: 'start' }); } }); await sleep(700); },
  pano: async (p) => { await scene(p, 'pano', 'sao-hoa'); await sleep(900); }
};
const SIZES = (QUICK ? [[375, 553]] : [[375, 553], [844, 390], [1200, 640]]).filter(([w]) => !opt('w', '') || String(w) === opt('w', ''));
const combos = [];
for (const [w, h] of SIZES) for (const th of ['light', 'dark']) for (const fs of [1, 4]) for (const lang of ['vi', 'en']) {
  if (w !== 375 && !((th === 'dark' && fs === 1) || (th === 'light' && fs === 4))) continue; combos.push({ w, h, th, fs, lang });
}
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
  let bad = 0, n = 0;
  for (const c of combos) {
    const p = await br.newPage(); const errs = [];
    p.on('pageerror', (e) => { if (!/localStorage/.test(e.message)) errs.push(e.message); }); // localStorage: do evaluateOnNewDocument chạy trên about:blank
    await p.evaluateOnNewDocument((c) => { localStorage.setItem('vt-set', JSON.stringify({ lang: c.lang, theme: c.th, fs: c.fs })); localStorage.setItem('theme', c.th); localStorage.setItem('vt-passport', c.seed); }, { ...c, seed: SEED });
    await p.setViewport({ width: c.w, height: c.h, deviceScaleFactor: 1, isMobile: c.w < 900, hasTouch: c.w < 900 });
    await p.goto(BASE + '/vu-tru/?nointro=1&q=low', { waitUntil: 'load', timeout: 60000 });
    await p.waitForFunction(() => { const l = document.getElementById('vt-load'); return !l || l.classList.contains('vt-done') || getComputedStyle(l).display === 'none' || +getComputedStyle(l).opacity < 0.05; }, { timeout: 60000 }).catch(() => {}); // chờ màn tải biến mất rồi mới đo
    await p.evaluate(() => { const l = document.getElementById('vt-load'); if (l && l.classList.contains('vt-done')) l.style.display = 'none'; }); await sleep(2500);
    await p.addStyleTag({ content: '.vt-ui2{opacity:1!important;pointer-events:auto!important;transition:none!important}body.vt-cine-on .vt-ui2>:not(.vt-vsub){opacity:1!important;visibility:visible!important;pointer-events:auto!important}.vt-ehint,.vt-glabels{pointer-events:auto!important}' }); // pointer-events:none làm elementsFromPoint của bộ đo bỏ sót nền của gợi ý
    for (const name of Object.keys(STATES)) {
      if (ONLY.length && !ONLY.includes(name)) continue;
      const tag = `${c.w}x${c.h} ${c.th} fs${c.fs} ${c.lang} ${name}`; n++;
      try {
        await STATES[name](p);
        if (SHOT) await p.screenshot({ path: `${SHOT}/${c.w}x${c.h}-${c.th}-fs${c.fs}-${c.lang}-${name}.png` });
        const cr = (await p.evaluate(cm)).filter((x) => x.ok === false), lr = await p.evaluate(ml);
        for (const f of cr.slice(0, 6)) { bad++; console.log('✗ contrast ' + tag + ' ' + f.k + '<' + f.need + ' ' + f.label); }
        for (const f of lr.slice(0, 6)) { bad++; console.log('✗ layout ' + tag + ' ' + f.type + ': ' + f.sel + (f.text ? ' «' + f.text + '»' : '') + (f.note ? ' — ' + f.note : '')); }
      } catch (e) { bad++; console.log('✗ lỗi ' + tag + ' ' + e.message); }
      await click(p, '[data-k=system]'); await sleep(500);
    }
    if (errs.length) { bad++; console.log('✗ pageerror ' + c.w + ' ' + errs[0]); }
    await p.close();
  }
  await br.close(); console.log(bad ? '✗ ' + bad + ' lỗi / ' + n + ' màn' : '✓ cổng đạt ' + n + ' màn'); process.exit(bad ? 1 : 0);
})();
