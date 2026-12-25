// Cảnh lặn ROV: đo chồng nhau giữa mọi nhãn/nút/phụ đề/cần ảo, vùng bấm >= 44px, không lọt ngoài màn.
// Mỗi cỡ: lúc nút đang hiện (gợi ý), đang kể, bấm Dò (thông báo), chế độ ảnh. PD_SIZES/PD_FS/PD_LANG để thu hẹp; PD_SHOT=<thư mục> chụp ảnh.
// Chạy: NODE_PATH=<puppeteer-core> node scripts/tran-man/rov.js  (server landing cổng 8125)
const fs = require('fs'), path = require('path'), L = require('./lib'), W = L.wait;
const env = (k, d) => (process.env[k] || d).split(',');
const SIZES = env('PD_SIZES', '568x320,667x375,844x390,932x430,320x568,375x553,390x844,768x1024,1024x768,1600x900').map((s) => s.split('x').map(Number));
const FS = env('PD_FS', '1,4').map(Number), LANG = env('PD_LANG', 'vi,en'), SHOT = process.env.PD_SHOT || '';
const SEL = '.tt-mis-chip, .tt-rcol > button, .tt-rhud, .tt-wexit, .tt-home, .tt-wname, .tt-sub, .tt-sub-x, .tt-wring, .tt-hud-hint, .tt-toast, .tt-phint, .tt-pdone, .tt-shutter, '
  + '.tt-ar-btn, .tt-vy-btn, .tt-hubfab, .tt-todfab, #np-fb-btn, .tt-ct-k, .tt-ct-n, .tt-ct-s';
function measure(sel) {
  const items = [];
  for (const e of document.querySelectorAll(sel)) {
    let vis = true; for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) vis = false; }
    let r = e.getBoundingClientRect(); if (!vis || r.width < 2 || r.height < 2) continue;
    if (e.matches('.tt-sub')) { const t = e.querySelector('.tt-sub-t'); if (t) r = t.getBoundingClientRect(); }
    if (e.matches('.tt-ct-k, .tt-ct-n, .tt-ct-s')) { const g = document.createRange(); g.selectNodeContents(e); r = g.getBoundingClientRect(); }
    items.push({ n: (e.classList[0] || e.id) + '[' + (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 12) + ']', x: r.left, y: r.top, w: r.width, h: r.height, btn: e.tagName === 'BUTTON' });
  }
  return { vw: innerWidth, vh: innerHeight, items };
}
function judge(m) {
  const errs = [], it = m.items;
  it.forEach((a, i) => {
    if (a.x < -1 || a.y < -1 || a.x + a.w > m.vw + 1 || a.y + a.h > m.vh + 1) errs.push('ngoài màn: ' + a.n);
    if (a.btn && (a.h < 43.5 || a.w < 43.5) && !/tt-sub-x/.test(a.n)) errs.push(`chạm<44: ${a.n} ${Math.round(a.w)}x${Math.round(a.h)}`);
    it.slice(i + 1).forEach((b) => {
      const o = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      if (o > 6) errs.push(`chồng: ${a.n} × ${b.n} (${Math.round(o)}px²)`);
    });
  });
  return errs;
}
let bad = 0, n = 0;
const vp = (p, [w, h]) => p.setViewport({ width: w, height: h, isMobile: w < 1500, hasTouch: w < 1500, deviceScaleFactor: 1 });
// đổi mobile <-> máy tính làm trang nạp lại, nên mỗi nhóm một trang riêng
// mỗi trạng thái phải thật sự có đủ phần tử cần đo, nếu không thì "đạt" là giả
const CAN = { hien: ['tt-mis-chip', 'tt-mis-chip', 'tt-rbtn', 'tt-hud-hint'], ke: ['tt-mis-chip', 'tt-rbtn', 'tt-sub'], do: ['tt-mis-chip', 'tt-rbtn', 'tt-toast'], anh: ['tt-shutter'], tieude: ['tt-ct-s', 'tt-sub'] };
async function check(p, size, label) {
  n++; const m = await p.evaluate(measure, SEL), errs = judge(m), co = m.items.map((x) => x.n.split('[')[0]);
  for (const k of CAN[label.split(' ').pop()]) { const i = co.indexOf(k); if (i < 0) errs.push('thiếu: ' + k); else co.splice(i, 1); }
  if (errs.length) { bad++; console.log('✗ ' + label + '\n    ' + [...new Set(errs)].join('\n    ')); }
  if (SHOT) await p.screenshot({ path: path.join(SHOT, label.replace(/ /g, '-') + '.png') });
}
if (SHOT) fs.mkdirSync(SHOT, { recursive: true });
const NHOM = [SIZES.filter(([w]) => w < 1500), SIZES.filter(([w]) => w >= 1500)].filter((g) => g.length);
L.run(LANG.flatMap((lang) => FS.flatMap((f) => NHOM.map((sizes) => ({ name: lang + ' fs' + f, lang, fs: f, sizes })))), async (br, c) => {
  const first = c.sizes[0], p = await L.open(br, { size: first[0] < 1500 ? [844, 390] : first, fs: c.fs, lang: c.lang, url: '/titanic/?wreck=dive-skip&dbg=1' });
  await vp(p, first[0] < 1500 ? [844, 390] : first); await p.waitForSelector('.tt-mis:not([hidden])', { timeout: 60000 }); await W(1500);
  await p.waitForFunction(() => !document.documentElement.classList.contains('tt-ct-showing'), { timeout: 30000 }); await W(1500);
  for (const s of c.sizes) {
    await vp(p, s); await p.evaluate(() => { window.TTNarrate?.stop(); window.__ttw.ui.hint(true); }); await W(900); await check(p, s, `${c.name} ${s.join('x')} hien`);
    await p.evaluate(() => { window.__ttw.ui.hint(false); dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'wreck-site', delay: 0 } })); });
    await p.waitForSelector('.tt-sub.tt-on', { timeout: 8000 }).catch(() => console.log('! không thấy phụ đề ' + c.name + ' ' + s)); await W(3200); await check(p, s, `${c.name} ${s.join('x')} ke`);
    await p.evaluate(() => document.querySelectorAll('.tt-mis-chip')[1].click()); await W(500); await check(p, s, `${c.name} ${s.join('x')} do`);
    await p.evaluate(() => { window.TTNarrate?.stop(); window.__ttw.ui.photoMode(true); }); await W(2600); await check(p, s, `${c.name} ${s.join('x')} anh`);
    await p.evaluate(() => window.__ttw.ui.photoMode(false)); await W(300);
    await p.evaluate(async (l) => {
      const m = await import('/titanic/js/tt-cine-title.js');
      m.showTitle({ kicker: 'RMS TITANIC · 2026', title: l === 'en' ? 'The wreck' : 'Xác tàu', dur: 8000, sub: l === 'en' ? 'The ship lies on the floor of the Atlantic, more than a century on, the resting place of over 1,500 people.'
        : 'Con tàu nằm dưới đáy Đại Tây Dương hơn một thế kỷ và là nơi yên nghỉ của hơn 1.500 người.' });
      dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'wreck-site', delay: 0 } }));
    }, c.lang); await W(2600); await check(p, s, `${c.name} ${s.join('x')} tieude`);
    await p.evaluate(async () => { (await import('/titanic/js/tt-cine-title.js')).hideTitle(); window.TTNarrate?.stop(); }); await W(900);
  }
  if (p.errs.length) { bad++; console.log('✗ lỗi JS', p.errs.slice(0, 4)); }
  await p.close();
}).then(() => { console.log(bad ? `${bad}/${n} tình huống lỗi` : `✓ rov không chồng (${n} tình huống)`); process.exit(bad ? 1 : 0); });
