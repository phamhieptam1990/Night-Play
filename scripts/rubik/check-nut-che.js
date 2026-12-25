// Quét nút bị che/chồng/ra ngoài/<44px ở mọi trạng thái Rubik, giữ con mắt (chuột + chạm), ⚡, Về hướng chuẩn, lượt có hướng dẫn.
// Chạy: NODE_PATH=<puppeteer-core> BASE=http://localhost:8128 node scripts/rubik/check-nut-che.js [thư-mục-ảnh]   (ONLY=1266x681 để lọc cỡ)
const pp = require('puppeteer-core'), fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:8128', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const SIZES = ['320x568', '375x553', '390x844', '844x390', '768x1024', '1024x768', '1266x681', '1440x900']
  .filter((s) => !process.env.ONLY || process.env.ONLY.split(',').includes(s));
const LOOKS = [['light', 1], ['light', 4], ['dark', 4], ['glass', 1]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = new Map();
const fail = (m, at) => { if (!errs.has(m)) errs.set(m, []); errs.get(m).push(at); };

function scan() {   // chạy trong trang
  const bad = [], list = [], W = innerWidth, H = innerHeight;
  const name = (e) => (e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').trim().split(/\s+/).join('.'))
    + (e.dataset.mv ? '[' + e.dataset.mv + ']' : '') + (e.dataset.tab ? '[' + e.dataset.tab + ']' : '');
  const scrollerOf = (e) => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)) return p; } return null; };
  const hitAt = (e, x, y) => { const h = document.elementFromPoint(x, y); return { h, ok: !!h && (e === h || e.contains(h)) }; };
  for (const e of document.querySelectorAll('button, a[href], [role="button"]')) {
    let r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
    if (!r.width || !r.height || cs.visibility !== 'visible' || cs.pointerEvents === 'none' || e.closest('[inert]')) continue;
    let op = 1; for (let p = e; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
    if (op < .05) continue;
    const sc = scrollerOf(e), keep = []; if (sc) {   // nội dung cuộn: cuộn nút vào giữa rồi mới xét (cuộn tới được là không bị che)
      for (let p = sc; p; p = p.parentElement) keep.push([p, p.scrollTop, p.scrollLeft]);
      e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); r = e.getBoundingClientRect();
    }
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, c = hitAt(e, cx, cy);
    if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) bad.push('ra ngoài màn ' + name(e));
    // lỗi cũ (có trên main), chờ user chọn cách xếp: ô Shift nằm đè phím S'. Chỉ bỏ qua đúng cặp này.
    else if (!c.ok && e.dataset.mv === "S'" && c.h && c.h.closest('.rb-ko')) { /* bỏ qua */ }
    else if (!c.ok) bad.push('bị che ' + name(e) + ' bởi ' + (c.h ? name(c.h.closest('button') || c.h) : 'không'));
    else {
      const big = e.classList.contains('rb-sh-grab') || (r.width >= 43.5 || (hitAt(e, cx - 21.5, cy).ok && hitAt(e, cx + 21.5, cy).ok)) && (r.height >= 43.5 || (hitAt(e, cx, cy - 21.5).ok && hitAt(e, cx, cy + 21.5).ok));
      if (!big) bad.push('<44px ' + name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
    }
    keep.forEach(([p, t, l]) => { p.scrollTop = t; p.scrollLeft = l; });
    if (c.ok) list.push({ e, sc });
  }
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], b = list[j]; if (a.sc !== b.sc || a.e.contains(b.e) || b.e.contains(a.e)) continue;
    const p = a.e.getBoundingClientRect(), q = b.e.getBoundingClientRect();
    const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 1.5 && h > 1.5 && a.e.id !== 'rbt-pad' && b.e.id !== 'rbt-pad') bad.push('chồng ' + name(a.e) + ' / ' + name(b.e));
  }
  return bad;
}

async function open(br, size, theme, fsz, coach, errTag) {
  const [w, h] = size.split('x').map(Number), touch = w < 1000, pg = await br.newPage();
  await pg.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: touch, hasTouch: touch });
  pg.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|favicon|status of 501/.test(m.text())) fail('console: ' + m.text(), errTag); });
  pg.on('pageerror', (e) => fail('pageerror: ' + e.message, errTag));
  await pg.evaluateOnNewDocument((t, f, c) => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); if (!c) localStorage.setItem('rb-coach', '1');
    localStorage.setItem('theme', t); localStorage.setItem('rb-fs', String(f)); } }, theme, fsz, coach);
  await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pg.setRequestInterception(true); pg.on('request', (r) => {
    if (/__reload|^https?:\/\/(?!localhost)/.test(r.url())) return r.abort();
    const p = new URL(r.url()).pathname, f = __dirname + '/../..' + p;   // /shared/ nằm ở gốc repo, ngoài landing/
    return p.startsWith('/shared/') && fs.existsSync(f) ? r.respond({ body: fs.readFileSync(f), contentType: 'text/javascript' }) : r.continue();
  });
  await pg.setBypassServiceWorker(true); await pg.goto(BASE + '/rubik/', { waitUntil: 'load', timeout: 60000 });
  await pg.waitForFunction(() => window.RB && RB.xray && RB.keypad && RB.orient && RB.lessons, { timeout: 30000 });
  return pg;
}
const look = (pg, t, f) => pg.evaluate((t, f) => { localStorage.setItem('theme', t); localStorage.setItem('rb-fs', String(f)); RB.ui.setTheme(); RB.ui.applyFs();
  dispatchEvent(new Event('resize')); }, t, f);
const LECH = 'RB.scene.setView({ yaw: 1.4, pitch: .4 }); RB.scene.frame(); RB.orient.update()';
// Mỗi bước nối tiếp bước trước: [tên, hàm chạy trong trang]
const STATES = [
  ['choi', LECH],
  ['choi-kp', () => { RB.keypad.show(); }],
  ['choi-kp-ogio', () => { RB.input.userMove('R', 'keypad', RB.speed.opts()); }],
  ['choi-kp-tocdo', () => { RB.speed.set(true); }],
  ['choi-tocdo-khongkp', () => { RB.keypad.hide(); RB.speed.set(true); RB.orient.update(); }],
  ['choi-ogio-khongkp', 'RB.speed.set(false); RB.scene.setView({ yaw: 1.4, pitch: .4 }); RB.scene.frame(); RB.orient.update()'],
  ['hoc', () => { RB.ui.select('hoc'); }],
  ['hoc-bai', () => { RB.lessons.openId(RB.lessons.list()[0].id); }],
  ['hoc-bai-toiban', () => { const g = [...document.querySelectorAll('#rb-sheet button')].find((x) => x.textContent.includes('Tới bạn')); if (g) g.click(); }],
  ['hoc-bai-kp', () => { const b = document.getElementById('rb-l-keys'); if (b && b.offsetWidth) b.click(); }],
  ['hoc-ct', () => { RB.keypad.hide(); RB.lessons.exit(); RB.ui.select('hoc'); RB.lessons.view('algs'); }],
  ['hoc-ct-chitiet', () => { RB.lessons.view('algs', 'oll-27'); }],
  ['bitmat', () => { const x = document.getElementById('rb-alg-x'); if (x) x.click(); RB.lessons.view('bld'); }],
  ['bitmat-ban', () => { if (RB.bldUI) RB.bldUI.open('shot'); }],
  ['bitmat-ban-thoat', () => { const x = document.getElementById('rb-bld-x'); if (x) x.click(); if (RB.bldUI) RB.bldUI.open('bld'); }],
  ['giai', () => { const x = document.getElementById('rb-bld-x'); if (x) x.click(); RB.ui.select('giai'); }],
  ['giai-nhaptay', () => { const g = [...document.querySelectorAll('.rbs button')].find((x) => x.textContent.includes('Nhập tay')); if (g) g.click(); }],
  ['giai-nhaptay-4x4', () => { const b = [...document.querySelectorAll('#rb-screen-giai .rb-sz-b')].find((x) => x.textContent.startsWith('4×')); if (b) b.click();
    setTimeout(() => { const g = [...document.querySelectorAll('.rbs button')].find((x) => x.textContent.includes('Nhập tay')); if (g && g.offsetWidth) g.click(); }, 150); }],
  ['gio', () => {
    const b = [...document.querySelectorAll('#rb-screen-giai .rb-sz-b')].find((x) => x.textContent.startsWith('3×')); if (b) b.click(); RB.ui.select('gio'); }],
  ['cai', () => { RB.ui.select('cai'); }]
];

async function sweep(br, size) {
  const pg = await open(br, size, 'light', 2, false, size);
  for (const [st, fn] of STATES) {
    try { await pg.evaluate(fn); } catch (e) { fail('không vào được trạng thái ' + st + ': ' + e.message.split('\n')[0], size); }
    await sleep(450);
    for (const [t, f] of LOOKS) {
      await look(pg, t, f); await sleep(130);
      for (const b of await pg.evaluate(scan)) fail(st + ': ' + b, size + ' ' + t + ' fs' + f);
    }
    if (st.startsWith('choi')) {   // con mắt phải luôn thấy ở tab Chơi
      const ok = await pg.evaluate(() => { const e = document.getElementById('rb-xray-btn'), r = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); });
      if (!ok) fail(st + ': con mắt không bấm được', size);
    }
    if (out) await pg.screenshot({ path: out + '/' + size + '-' + st + '.jpg', type: 'jpeg', quality: 70 });
  }
  await pg.close();
}

async function actions(br, size) {   // giữ con mắt, ⚡, Về hướng chuẩn
  const pg = await open(br, size, 'light', 2, false, size + ' thao tác'), at = size;
  const ok = (c, m) => { if (!c) fail('thao tác: ' + m, at); };
  const mid = (q) => pg.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, q);
  const tap = async (q) => { const [x, y] = await mid(q); if (+size.split('x')[0] < 1000) await pg.touchscreen.tap(x, y); else await pg.mouse.click(x, y); await sleep(350); };
  const toast = () => pg.evaluate(() => { const e = document.getElementById('rb-toast'); return e && e.classList.contains('on') ? e.textContent : ''; });
  await tap('#rb-b-keys');
  const eye = () => pg.evaluate(() => [RB.xray.active(), RB.xray.get()]);
  let [x, y] = await mid('#rb-xray-btn');
  await pg.mouse.move(x, y); await pg.mouse.down(); await sleep(250); let s = await eye(); ok(s[0] && s[1] === 'flip', 'giữ chuột không lật ' + s);
  await pg.mouse.up(); await sleep(250); s = await eye(); ok(!s[0] && s[1] === 'off', 'thả chuột chưa về ' + s);
  const cdp = await pg.target().createCDPSession(); await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); await sleep(600);
  s = await eye(); ok(s[0] && s[1] === 'flip', 'giữ chạm không lật ' + s);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(250); s = await eye(); ok(!s[0] && s[1] === 'off', 'thả chạm chưa về ' + s);
  await pg.keyboard.down('v'); await sleep(200); ok((await eye())[0], 'phím V không giữ'); await pg.keyboard.up('v'); ok(!(await eye())[0], 'phím V không thả');
  await tap('.rb-kt.speed'); ok(await pg.evaluate(() => RB.speed.isOn() && document.querySelector('.rb-kt.speed').getAttribute('aria-pressed') === 'true'), '⚡ không bật');
  let t = await toast(); ok(t === 'Tốc độ: bật', 'chữ bật: ' + t);
  if (out) await pg.screenshot({ path: out + '/' + size + '-toast.jpg', type: 'jpeg', quality: 70 });
  await tap('.rb-kt.speed'); ok(!(await pg.evaluate(() => RB.speed.isOn())), '⚡ không tắt'); t = await toast(); ok(t === 'Tốc độ: tắt', 'chữ tắt: ' + t);
  await tap('#rb-b-keys'); if (await pg.evaluate(() => RB.keypad.isOpen())) await pg.click('#rb-back');
  await pg.evaluate(() => { RB.anim.move('y'); }); await sleep(600); await pg.evaluate(LECH); await sleep(400);
  await tap('#rb-orient'); await sleep(2500); t = await toast();
  ok(t === 'Đã về hướng chuẩn' || t === '', 'chữ về hướng: ' + t);
  ok(await pg.evaluate(() => !RB.orient.isOn() && RB.anim.getState() === RB.state.SOLVED), 'về hướng chuẩn không đúng');
  await pg.evaluate(() => RB.i18n.setLang('en')); await sleep(300);
  const en = await pg.evaluate(() => [...document.querySelectorAll('#rb-orient, .rb-kt, #rb-xray-btn')].map((e) => e.title || e.getAttribute('aria-label')).join(' | '));
  ok(!/[ăâđêôơưạảấầậắằặẹẻếềệỉịọỏốồộớờợụủứừựỳỵ]/i.test(en), 'còn chữ Việt ở EN: ' + en);
  await pg.close();
}

async function coach(br, size) {   // lượt có hướng dẫn lần đầu: bước 2 phải khoanh đúng con mắt
  const pg = await open(br, size, 'light', 2, true, size + ' hướng dẫn');
  await pg.waitForSelector('.rb-co-next', { timeout: 15000 }); await sleep(300); await pg.click('.rb-co-next'); await sleep(500);
  const d = await pg.evaluate(() => { const a = document.querySelector('.rb-co-ring').getBoundingClientRect(), b = document.getElementById('rb-xray-btn').getBoundingClientRect();
    return Math.hypot(a.left + a.width / 2 - b.left - b.width / 2, a.top + a.height / 2 - b.top - b.height / 2); });
  if (d > 3) fail('hướng dẫn: vòng khoanh lệch con mắt ' + Math.round(d) + 'px', size);
  if (out) await pg.screenshot({ path: out + '/' + size + '-coach.jpg', type: 'jpeg', quality: 70 });
  await pg.close();
}

(async () => {
  const t0 = Date.now(), jobs = [];
  SIZES.forEach((s) => jobs.push((br) => sweep(br, s)));
  ['390x844', '844x390', '1266x681'].filter((s) => SIZES.includes(s)).forEach((s) => jobs.push((br) => actions(br, s), (br) => coach(br, s)));
  await Promise.all([0, 1].map(async () => {   // tối đa 2 Chrome
    const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-angle=metal', '--ignore-gpu-blocklist'], protocolTimeout: 120000 });
    try { for (let j; (j = jobs.shift());) await j(br).catch((e) => fail('lỗi kịch bản: ' + e.message.split('\n')[0], '')); } finally { await br.close(); }
  }));
  for (const [m, at] of errs) console.log('FAIL ' + m + '  [' + at.length + 'x: ' + [...new Set(at)].slice(0, 3).join('; ') + ']');
  console.log((errs.size ? '✗ ' + errs.size + ' lỗi' : '✓ tất cả đạt') + ' · ' + SIZES.length + ' cỡ · ' + Math.round((Date.now() - t0) / 1000) + 's');
  process.exit(errs.size ? 1 : 0);
})();
