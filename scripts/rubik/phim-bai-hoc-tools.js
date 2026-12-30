// Đồ dùng chung cho check-phim-bai-hoc.js.
const BASE = process.env.BASE || 'http://localhost:8131', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
const launchOpts = { executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist'], protocolTimeout: 120000 };
const DONE = { m: 1, 0: 2, 8: 2, 9: 2, 10: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2 };

async function open(br, { w = 414, h = 715, theme = 'dark', fs = '2', lang = 'vi', desktop = false } = {}) {
  const pg = await br.newPage(); await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: !desktop && w < 1200, hasTouch: !desktop && w < 1200 });
  pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()); });
  await pg.evaluateOnNewDocument((t, f, l, d) => {
    if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', t);
    localStorage.setItem('rb-fs', f); localStorage.setItem('rb-set', JSON.stringify({ lang: l })); localStorage.setItem('rb-lessons-v1', JSON.stringify(d));
  }, theme, fs, lang, DONE);
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.setBypassServiceWorker(true); await load(pg, BASE + '/rubik/');
  return pg;
}
async function load(pg, url) { await pg.goto(url, { waitUntil: 'load' }); await ready(pg); }
async function ready(pg) { await pg.waitForFunction(() => window.RB && RB.lessons && RB.keypad && RB.lessonKeys && RB.anim, { timeout: 30000 }); await sleep(700); }
const idle = async (pg) => { await pg.waitForFunction(() => !RB.anim.isBusy(), { timeout: 20000, polling: 30 }); await sleep(60); };
async function lesson(pg, id, stay) {   // mở bài và đi tới pha tự xoay
  await pg.evaluate((i) => RB.lessons.openId(i), id); await sleep(700);
  if (!stay) { await pg.evaluate(() => { if (document.body.dataset.lmode === 'xem') document.querySelector('.rb-pk-act').click(); }); await sleep(900); await idle(pg); }
}
async function closeLesson(pg) { await pg.evaluate(() => RB.lessons.exit()); await sleep(600); }
async function tap(pg, sel, gap) {   // chạm thật bằng ngón tay
  const p = await pg.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.left + r.width / 2, r.top + r.height / 2] : null; }, sel);
  if (!p) { errs.push('FAIL không chạm được ' + sel); return; }
  await pg.touchscreen.tap(p[0], p[1]); if (gap !== 0) await sleep(gap || 120);
}
const key = (m) => '.rb-k[data-mv="' + m.replace(/"/g, '\\"') + '"]';
const state = (pg) => pg.evaluate(() => RB.anim.getState());
const visible = (pg, s) => pg.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; const r = e.getBoundingClientRect(), c = getComputedStyle(e); return !!(r.width && r.height && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0); }, s);
const cubeW = (pg) => pg.evaluate(async () => {
  const T = await import('three'), c = RB.scene.camera, g = RB.scene.pivot; let lo = 1e9, hi = -1e9;
  for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) for (const d of [-1.5, 1.5]) { const x = (new T.Vector3(a, b, d).applyMatrix4(g.matrixWorld).project(c).x + 1) / 2 * innerWidth; lo = Math.min(lo, x); hi = Math.max(hi, x); }
  return Math.round(hi - lo);
});
async function layout(pg, tag) {   // cỡ chạm, chồng nhau, chữ bị cắt, nhãn mặt, một ngôi nhà
  const r = await pg.evaluate(async () => {
    const T = await import('three'), shown = (e) => { const b = e.getBoundingClientRect(), c = getComputedStyle(e); return b.width && b.height && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.2 && !e.closest('[hidden]'); };
    const name = (e) => e.id || e.dataset.mv || e.className, box = (e) => e.getBoundingClientRect();
    const hit = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
    const btns = [...document.querySelectorAll('.rb-k, .rb-ko, .rb-kpb, .rb-kt, #rb-xray-btn, #rb-back, #rb-ls-x, #rb-voice, #rb-orient, .rb-pk-act')].filter(shown);
    const small = btns.filter((e) => box(e).width < 43.5 || box(e).height < 43.5).map((e) => name(e) + ' ' + Math.round(box(e).width) + 'x' + Math.round(box(e).height));
    const off = btns.filter((e) => { const b = box(e); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; }).map(name);
    const over = [];
    btns.forEach((a, i) => btns.slice(i + 1).forEach((b) => { if (hit(box(a), box(b))) over.push(name(a) + '×' + name(b)); }));
    const sheet = document.getElementById('rb-sheet'), kp = document.getElementById('rb-keypad');
    if (!sheet.hidden) { if (hit(box(sheet), box(kp))) over.push('thẻ×phím'); btns.filter((e) => !sheet.contains(e) && hit(box(e), box(sheet))).forEach((e) => over.push(name(e) + '×thẻ')); }
    const cut = [...document.querySelectorAll('.rb-kpb span, .rb-kt small, .rb-xray-btn small, .rb-say')].filter(shown).filter((e) => e.scrollWidth > e.clientWidth + 1 || (e.classList.contains('rb-say') && e.scrollHeight > e.clientHeight + 3)).map((e) => e.textContent.slice(0, 30));
    const lbl = [];
    document.querySelectorAll('#rb-flabels i').forEach((e) => { if (!shown(e)) return; const a = box(e); btns.concat([sheet, kp]).filter(shown).forEach((b) => { if (hit(a, box(b))) lbl.push(e.textContent + '×' + name(b)); }); });
    const c = RB.scene.camera, g = RB.scene.pivot, xs = [], ys = [];
    for (const a of [-1.5, 1.5]) for (const b of [-1.5, 1.5]) for (const d of [-1.5, 1.5]) { const v = new T.Vector3(a, b, d).applyMatrix4(g.matrixWorld).project(c); xs.push((v.x + 1) / 2 * innerWidth); ys.push((1 - v.y) / 2 * innerHeight); }
    const cube = { left: Math.min(...xs) + 8, right: Math.max(...xs) - 8, top: Math.min(...ys) + 8, bottom: Math.max(...ys) - 8 };
    const onCube = btns.concat(sheet.hidden ? [] : [sheet]).filter((e) => hit(box(e), cube)).map(name);
    const houses = [...document.querySelectorAll('#rb-back.rb-is-home, #rb-home-kp')].filter(shown).length;
    return { small, off, over, cut, lbl, onCube, houses };
  });
  for (const k of ['small', 'off', 'over', 'cut', 'lbl', 'onCube']) ok(!r[k].length, tag + ' ' + { small: 'nút < 44px', off: 'ra ngoài màn', over: 'chồng nhau', cut: 'chữ bị cắt', lbl: 'nhãn mặt đè', onCube: 'đè khối' }[k] + ': ' + r[k].join(', '));
  ok(r.houses <= 1, tag + ' hai ngôi nhà cùng lúc');
}
async function shot(pg, name) { if (process.env.SHOTS) await pg.screenshot({ path: process.env.SHOTS + '/' + name + '.png' }); }
module.exports = { BASE, sleep, errs, ok, launchOpts, open, load, ready, idle, lesson, closeLesson, tap, key, state, visible, cubeW, layout, shot };
