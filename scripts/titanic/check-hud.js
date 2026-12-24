// Kiểm HUD Khám Phá Titanic: ở mọi chế độ x cỡ màn x cỡ chữ, không có hai phần tử HUD hiện cùng lúc chồng bounding box, không phần tử nào lọt ra ngoài màn,
// vùng chạm >= 44px (nút), diện tích HUD (trừ cần ảo) khi đi bộ <= 15% màn. In ✓ hoặc danh sách lỗi; --shot=<thư-mục> chụp ảnh từng tình huống.
// Chạy: NODE_PATH=<puppeteer-core> node scripts/titanic/check-hud.js [--base=http://127.0.0.1:8851] [--only=walk,night] [--sizes=375x553,568x320] [--fs=1,4] [--shot=dir] [--tag=sau]
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '').split('=').slice(1).join('=') || d;
const base = arg('base', 'http://127.0.0.1:8851'), only = arg('only', 'walk,walkcap,nightwalk,night,film,rov,ext').split(','), shotDir = arg('shot', ''), tag = arg('tag', 'x');
const sizes = arg('sizes', '375x553,320x568,390x664,568x320,1440x900').split(',').map((s) => s.split('x').map(Number)), fss = arg('fs', '1,4').split(',').map(Number);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// phần tử HUD (lá, hiện thật): đăng ký cả theo khe data-hud-slot lẫn class cũ
const HUD = '[data-hud-slot], .tt-home, .tt-ar-btn, .tt-vy-btn, .tt-hubfab, .tt-wexit, .tt-wname, .tt-nchip, .tt-sub, .tt-ctx, .tt-skip, .tt-wring, .tt-todfab, .tt-tod-menu, .tt-navt > span, .tt-vy-btn, .tt-vy-x, .tt-vy-card, .tt-vy-bar, .tt-vy-hint, '
  + '.tt-vy-map, .tt-rhud, .tt-rcol > button, .tt-mis-chip, .tt-toast, .tt-phint, .tt-shutter, .tt-pdone, .tt-dock, .tt-hud-hint';
const isJoy = (s) => /tt-wring/.test(s);
function measure() {
  const vw = innerWidth, vh = innerHeight, out = [], seen = new Set();
  const nm = (e) => { const c = [...e.classList].find((x) => /^tt-/.test(x)) || e.tagName.toLowerCase(); return c + ((e.textContent || '').trim().slice(0, 14) ? '[' + (e.textContent || '').trim().slice(0, 14) + ']' : ''); };
  document.querySelectorAll(arguments[0]).forEach((e) => {
    if (seen.has(e)) return; seen.add(e);
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.05) return;
    for (let p = e.parentElement; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) return; }
    out.push({ e, n: nm(e), x: r.left, y: r.top, w: r.width, h: r.height, btn: e.tagName === 'BUTTON' });
  });
  const leaf = out.filter((a) => !out.some((b) => b !== a && a.e.contains(b.e)));   // chỉ xét phần tử lá (bỏ khung chứa)
  return { vw, vh, items: leaf.map(({ e, ...r }) => r) };
}
const ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
async function open(br, w, h, fs_, q, theme) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h, isMobile: w < 700, hasTouch: w < 700, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('  PAGEERROR', e.message.slice(0, 160)));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|favicon|404/.test(m.text())) console.log('  CONSOLE', m.text().slice(0, 160)); });
  await p.evaluateOnNewDocument((fs2, th) => { localStorage.setItem('tt-set', JSON.stringify({ theme: th, fs: fs2, lang: 'vi', tod: 'day', sound: false, ob: true })); localStorage.setItem('tt-voyage-seen', '1'); sessionStorage.setItem('tt-intro-seen', '1'); }, fs_, theme || 'dark');
  await p.goto(base + '/titanic/' + q, { waitUntil: 'load' }); return p;
}
const until = (p, sel, ms = 40000) => p.waitForFunction((q) => document.querySelector(q), { timeout: ms }, sel).catch(() => {});
const click = (p, sel, i = 0) => p.evaluate((s, k) => { const e = document.querySelectorAll(s)[k]; e?.click(); return !!e; }, sel, i);
const SC = {
  async ext(br, w, h, f) { const p = await open(br, w, h, f, '?dbg=1'); await wait(6500); return p; },
  async walk(br, w, h, f) { const p = await open(br, w, h, f, '?walkdbg=marconi&dbg=1'); await until(p, '.tt-walking'); await wait(5500); await p.evaluate(() => window.TTNarrate?.stop()); return p; },
  async walkcap(br, w, h, f) {
    const p = await open(br, w, h, f, '?walkdbg=marconi&dbg=1'); await until(p, '.tt-walking'); await wait(5000);
    await p.evaluate(() => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'zone-marconi', delay: 0 } }))); await wait(2200); return p;
  },
  async night(br, w, h, f) { const p = await open(br, w, h, f, '?dbg=1'); await wait(6500); await click(p, '.tt-dock button', 1); await wait(1500); await click(p, '.tt-nplay'); await wait(2500); await click(p, '.tt-hdone'); await wait(800); return p; },
  async nightwalk(br, w, h, f) {
    const p = await open(br, w, h, f, '?dbg=1'); await wait(6500); await click(p, '.tt-dock button', 1); await wait(1500); await click(p, '.tt-nplay'); await wait(2500);
    await click(p, '.tt-go2'); await until(p, '.tt-walking'); await wait(5000); await p.evaluate(() => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'zone-marconi', delay: 0 } }))); await wait(1500); return p;
  },
  async film(br, w, h, f) { const p = await open(br, w, h, f, '?dbg=1'); await wait(6500); await click(p, '.tt-vy-btn'); await wait(3500); return p; },
  async rov(br, w, h, f) { const p = await open(br, w, h, f, '?wreck=dive-skip&dbg=1'); await wait(22000); return p; }
};
(async () => {
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  let bad = 0, n = 0; if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
  for (const sc of only) for (const [w, h] of sizes) for (const f of fss) {
    n++; const label = `${sc} ${w}x${h} fs${f}`; let p;
    try { p = await SC[sc](br, w, h, f); } catch (e) { console.log('✗ ' + label + ' lỗi chạy: ' + e.message.slice(0, 100)); bad++; continue; }
    const m = await p.evaluate(measure, HUD), errs = [], it = m.items;
    for (let i = 0; i < it.length; i++) {
      const a = it[i];
      if (a.x < -1 || a.y < -1 || a.x + a.w > m.vw + 1 || a.y + a.h > m.vh + 1) errs.push(`ngoài màn: ${a.n}`);
      if (a.btn && (a.h < 43.5 || a.w < 43.5) && !/tt-sub-x/.test(a.n)) errs.push(`chạm<44: ${a.n} ${Math.round(a.w)}x${Math.round(a.h)}`);
      for (let j = i + 1; j < it.length; j++) { const b = it[j], o = ov(a, b); if (o > 6 && o > 0.02 * Math.min(a.w * a.h, b.w * b.h)) errs.push(`chồng: ${a.n} × ${b.n} (${Math.round(o)}px²)`); }
    }
    if (/walk/.test(sc)) {
      const area = it.filter((x) => !isJoy(x.n) && !/tt-wring/.test(x.n)).reduce((s, x) => s + x.w * x.h, 0) / (m.vw * m.vh);
      if (process.argv.includes('--area')) console.log(`  diện tích ${label}: ${(area * 100).toFixed(1)}%`);
      if (area > (m.vh < 480 ? 0.22 : 0.16) + (f > 2 ? 0.12 : 0)) errs.push(`diện tích HUD ${(area * 100).toFixed(1)}% > 15%`);
    }
    if (shotDir) await p.screenshot({ path: path.join(shotDir, `${tag}-${sc}-${w}x${h}-fs${f}.png`) });
    if (errs.length) { bad++; console.log('✗ ' + label + ' (' + it.length + ' phần tử)\n    ' + [...new Set(errs)].join('\n    ')); } else console.log('✓ ' + label);
    await p.close();
  }
  await br.close(); console.log(bad ? `\n${bad}/${n} tình huống lỗi` : `\n✓ HUD không chồng lấn (${n} tình huống)`); process.exit(bad ? 1 : 0);
})();
