// Kiểm sự kiện thiên văn /vu-tru: giả lập đồng hồ, so số với astronomy-engine, chồng lấn thẻ, Xem/đóng/mở lại, #su-kien, lịch, lỗi JS/404.
// Chạy: NODE_PATH=<puppeteer-core> node scripts/vutru/check-su-kien.js [--base=http://127.0.0.1:8126] [--only=time,layout,flow] [--shots=<thư mục>]
const pp = require('puppeteer-core');
const path = require('path');
const A = require(path.join(__dirname, '../../landing/vu-tru/lib/astronomy.browser.min.js'));
const arg = (k, d) => (process.argv.slice(2).find((x) => x.startsWith('--' + k + '=')) || '=' + d).split('=').slice(1).join('=');
const BASE = arg('base', 'http://127.0.0.1:8126'),
  ONLY = arg('only', '').split(',').filter(Boolean),
  SHOTS = arg('shots', '');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0,
  passes = 0;
const ok = (c, msg) => {
  if (c) passes++;
  else {
    fails++;
    console.log('✗ ' + msg);
  }
};
const vn = (s) => new Date(s + '+07:00').getTime();

async function open(br, { at, w = 375, h = 553, lang = 'vi', theme = 'dark', fs = 1, hash = '', keep = false }) {
  const ctx = await br.createBrowserContext(),
    p = await ctx.newPage(),
    errs = [];
  p.on('pageerror', (e) => errs.push('exception: ' + e.message.slice(0, 160)));
  p.on('console', (m) => m.type() === 'error' && !/Failed to load resource|net::ERR|CORS|open-meteo|mapillary|usgs/.test(m.text()) && errs.push(m.text().slice(0, 160)));
  p.on('response', (r) => r.status() >= 400 && r.url().startsWith(BASE) && !/\/api\/|\/audio\//.test(r.url()) && errs.push(r.status() + ' ' + r.url().replace(BASE, '')));
  await p.emulateTimezone('Asia/Ho_Chi_Minh');
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 1200, hasTouch: w < 1200 });
  await p.evaluateOnNewDocument(
    (o) => {
      const R = Date,
        off = o.at - R.now();
      class F extends R {
        constructor(...a) {
          if (a.length) super(...a);
          else super(R.now() + off);
        }
        static now() {
          return R.now() + off;
        }
      }
      window.Date = F;
      if (!sessionStorage.getItem('sk-init')) {
        sessionStorage.setItem('sk-init', '1');
        localStorage.setItem('vt-set', JSON.stringify({ lang: o.lang, theme: o.theme, fs: o.fs }));
        localStorage.setItem('theme', o.theme);
      }
    },
    { at, lang, theme, fs }
  );
  await p.goto(BASE + '/vu-tru/?nointro=1' + hash, { waitUntil: 'load', timeout: 90000 });
  await p.waitForFunction(() => document.getElementById('vt-load')?.classList.contains('vt-done'), { timeout: 60000 });
  return { p, errs, close: () => ctx.close() };
}
const card = (p) =>
  p.evaluate(() => {
    const e = document.getElementById('vt-today');
    if (!e || e.hidden || getComputedStyle(e).display === 'none') return null;
    return { title: e.querySelector('b').textContent, sub: e.querySelector('small').textContent, key: e.dataset.key };
  });
const settle = async (p) => {
  await p.waitForFunction(() => document.getElementById('vt-today')?.childElementCount > 0, { timeout: 12000 }).catch(() => {});
  await sleep(600);
  return card(p);
};

// đối chiếu với thư viện
const km = (d) => A.GeoVector(A.Body.Moon, d, true).Length() * 149597870.7;
const fullAfter = (d) => A.SearchMoonPhase(180, d, 40).date;
const hhmm = (d) => new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit' }).format(d);

async function times(br) {
  const cases = [
    ['24/12 07:00', '2026-12-24T07:00', /^Tối nay: Siêu trăng$/, /gần Trái Đất nhất năm 2026/],
    ['24/12 12:00', '2026-12-24T12:00', /^Tối nay: Siêu trăng$/, /nhất năm 2026/],
    ['24/12 22:00', '2026-12-24T22:00', /^Tối nay: Siêu trăng$/, /nhất năm 2026/],
    ['25/12 06:00', '2026-12-25T06:00', /^Đang diễn ra: Siêu trăng$/, /nhất năm 2026/],
    ['25/12 12:00', '2026-12-25T12:00', null],
    ['22/12 12:00', '2026-12-22T12:00', /^Còn 2 ngày: Siêu trăng$/, /nhất năm 2026/],
    ['08/11 ngày trống', '2026-11-08T12:00', null],
    ['Geminids 14/12', '2026-12-14T22:00', /^Tối nay: Mưa sao băng Geminids$/, /ZHR ~150|ZHR ~/],
    ['nguyệt thực 07/07/2028', '2028-07-07T01:00', /^Đang diễn ra: Nguyệt thực một phần$/, /Thấy từ Việt Nam|Không thấy/]
  ];
  for (const [name, at, title, sub] of cases) {
    const s = await open(br, { at: vn(at) });
    const c = await settle(s.p);
    console.log('  ' + name + ' → ' + (c ? c.title + ' | ' + c.sub : '(ẩn)'));
    if (!title) ok(!c, name + ': phải ẩn, đang hiện ' + (c && c.title));
    else ok(c && title.test(c.title) && sub.test(c.sub), name + ': thẻ sai ' + JSON.stringify(c));
    ok(!s.errs.length, name + ': ' + s.errs.join(' ‖ '));
    await s.close();
  }
  // so số với thư viện
  const s = await open(br, { at: vn('2026-12-24T12:00') });
  await settle(s.p);
  const list = await s.p.evaluate(async () => {
    const m = await import('./js/vt-fx-moon-data.js');
    const year = [];
    for (const ev of m.supermoonEvents(new Date('2026-01-01T00:00+07:00'), 3)) year.push(ev.at.getTime());
    const next = m.supermoonEvents(new Date('2026-12-26T00:00+07:00'), 1)[0];
    const facts = m.supermoonFacts(new Date(year[2]));
    facts.cities = facts.cities.map((c) => ({ rise: c.rise.getTime(), set: c.set.getTime() }));
    return { year, next: next.at.getTime(), facts };
  });
  const days = list.year.map((t) => new Date(t + 7 * 36e5).toISOString().slice(5, 10));
  ok(days.join() === '01-03,11-24,12-24', 'siêu trăng 2026 ra ' + days.join());
  const full = fullAfter(new Date('2026-12-20T00:00Z'));
  ok(Math.abs(list.year[2] - full) < 60000, 'giờ trăng tròn lệch');
  ok(Math.abs(list.facts.km - km(full)) < 1, 'khoảng cách lệch ' + list.facts.km);
  const range = [];
  for (let d = fullAfter(new Date('2025-12-31T17:00Z')); d < new Date('2026-12-31T17:00Z'); d = fullAfter(new Date(+d + 20 * 864e5))) range.push(km(d));
  ok(Math.abs(list.facts.max - Math.max(...range)) < 1 && list.facts.nearest === (km(full) <= Math.min(...range) + 1), 'xa nhất / gần nhất năm sai');
  const rs = [[21.03, 105.85], [10.78, 106.7]].map(([la, lo]) => {
    const o = new A.Observer(la, lo, 10),
      rise = A.SearchRiseSet(A.Body.Moon, o, 1, new Date('2026-12-24T05:00Z'), 1).date;
    return [hhmm(rise), hhmm(A.SearchRiseSet(A.Body.Moon, o, -1, rise, 1).date)];
  });
  const gotT = list.facts.cities.map((c) => [hhmm(new Date(c.rise)), hhmm(new Date(c.set))]);
  ok(JSON.stringify(gotT) === JSON.stringify(rs), 'mọc/lặn lệch ' + JSON.stringify(gotT) + ' vs ' + JSON.stringify(rs));
  console.log(
    '  2026: ' + days.join(' ') + ' · ' + Math.round(list.facts.km) + ' km, xa nhất ' + Math.round(list.facts.max) + ' km, to +' + list.facts.bigger.toFixed(1) +
      '%, sáng +' + list.facts.brighter.toFixed(1) + '% · HN/HCM mọc-lặn ' + JSON.stringify(gotT) + ' · kế ' + new Date(list.next + 7 * 36e5).toISOString().slice(0, 16)
  );
  await s.close();
}

// thẻ không được đè lên nút / nhãn / thanh đáy; nằm trọn màn
const overlaps = (p) =>
  p.evaluate(() => {
    const e = document.getElementById('vt-today'),
      r = e.getBoundingClientRect(),
      bad = [];
    if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) bad.push('tràn màn');
    document.querySelectorAll('button, a, input, .vt-navt span, .vt-dock, .vt-vsub, .vt-mc, [class*="mc-say"], .vt-ehint').forEach((n) => {
      if (e.contains(n)) return;
      const s = getComputedStyle(n),
        q = n.getBoundingClientRect();
      if (!q.width || s.visibility === 'hidden' || s.display === 'none' || +s.opacity === 0 || !n.checkVisibility()) return;
      if (q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 1 && q.bottom > r.top + 1) bad.push(n.className || n.id || n.tagName);
    });
    e.querySelectorAll('button').forEach((b) => {
      const q = b.getBoundingClientRect();
      if (q.width < 44 || q.height < 44) bad.push('vùng chạm nhỏ ' + b.className);
      if (b.scrollWidth > b.clientWidth + 1) bad.push('chữ tràn nút');
    });
    return { bad, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] };
  });
const SIZES = arg('sizes', '375x553,390x844,844x390,768x1024,1024x768,1920x1080').split(',').map((x) => x.split('x').map(Number));
async function layout(br) {
  for (const [w, h] of SIZES)
    for (const [theme, fs, lang] of [['dark', 1, 'vi'], ['light', 4, 'vi'], ['dark', 4, 'en'], ['light', 1, 'en']]) {
      const tag = w + 'x' + h + ' ' + theme + ' fs' + fs + ' ' + lang;
      const s = await open(br, { at: vn('2026-12-24T12:00'), w, h, theme, fs, lang });
      const c = await settle(s.p);
      ok(c, tag + ': không có thẻ');
      for (const scene of ['system', 'earth']) {
        if (scene === 'earth') {
          await s.p.evaluate(() => document.querySelector('[data-k=earth]').click());
          await sleep(6000);
          await s.p.waitForFunction(() => getComputedStyle(document.getElementById('vt-today')).display !== 'none', { timeout: 15000 }).catch(() => {});
          await sleep(800);
        }
        if (!c) break;
        if (SHOTS) await s.p.screenshot({ path: path.join(SHOTS, 'the-' + w + 'x' + h + '-' + theme + '-fs' + fs + '-' + scene + '.png') });
        ok(await card(s.p), tag + ' ' + scene + ': thẻ không hiện');
        const o = await overlaps(s.p);
        ok(!o.bad.length, tag + ' ' + scene + ' ' + o.rect + ': đè ' + [...new Set(o.bad)].join(', '));
      }
      ok(!s.errs.length, tag + ': ' + s.errs.join(' ‖ '));
      await s.close();
    }
  console.log('  bố cục: đã đo ' + SIZES.length * 4 + ' tổ hợp × 2 cảnh');
}

async function flow(br) {
  const at = vn('2026-12-24T19:00');
  for (const [w, h, fs, theme] of [[375, 553, 1, 'dark'], [844, 390, 1, 'light'], [375, 553, 4, 'light'], [1920, 1080, 1, 'dark']]) {
    const tag = 'flow ' + w + 'x' + h + ' fs' + fs;
    const s = await open(br, { at, w, h, fs, theme });
    const p = s.p;
    ok(await settle(p), tag + ': không có thẻ');
    // ẩn khi mở popup / chọn hành tinh, hiện lại khi về
    await p.click('[data-k=settings]');
    await sleep(900);
    ok(!(await card(p)), tag + ': thẻ còn hiện khi mở Cài đặt');
    ok(await p.$('.vt-sheet .vt-skdot'), tag + ': Cài đặt thiếu chấm báo');
    await p.keyboard.press('Escape');
    await sleep(900);
    await p.evaluate(() => window.__vt.focus('sao-hoa'));
    await sleep(5000);
    ok(!(await card(p)), tag + ': thẻ còn hiện khi mở hành tinh');
    await p.evaluate(() => window.__vt.system());
    await sleep(3000);
    ok(await card(p), tag + ': thẻ không trở lại');
    // bàn phím: focus nút Xem rồi Enter
    await p.focus('.vt-today-go');
    await p.keyboard.press('Enter');
    await p.waitForSelector('.vt-fxh-info:not([hidden])', { timeout: 30000 }).catch(() => {});
    await sleep(3500);
    const f = await p.evaluate(() => ({
      info: document.querySelector('.vt-fxh-info:not([hidden])')?.innerText || '',
      card: getComputedStyle(document.getElementById('vt-today')).display,
      seg: [...document.querySelectorAll('.vt-fxh-v button')].map((b) => b.textContent + ':' + b.getAttribute('aria-pressed')),
      fit: (() => {
        const r = document.querySelector('.vt-fxh').getBoundingClientRect();
        return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
      })()
    }));
    ok(/08:28 24\/12/.test(f.info) && /356\.729/.test(f.info) && /17:37/.test(f.info) && /17:57/.test(f.info) && /14%/.test(f.info) && /30%/.test(f.info), tag + ': số liệu ' + f.info);
    ok(f.card === 'none' && f.fit && f.seg.join() === 'So sánh:true,Chỉ trăng:false', tag + ': cảnh ' + JSON.stringify([f.card, f.fit, f.seg]));
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'xem-' + w + 'x' + h + '-fs' + fs + '.png') });
    await p.evaluate(() => document.querySelectorAll('.vt-fxh-v button')[1].click());
    await sleep(1500);
    ok(await p.evaluate(() => document.querySelector('.vt-fxh-info').hidden && !document.querySelector('.vt-fxh-line').hidden), tag + ': tắt so sánh không được');
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'plain-' + w + 'x' + h + '-fs' + fs + '.png') });
    await p.evaluate(() => document.querySelectorAll('.vt-fxh-v button')[0].click());
    await sleep(800);
    ok(await p.evaluate(() => !document.querySelector('.vt-fxh-info').hidden), tag + ': bật lại so sánh không được');
    await p.click('#vt-back');
    await sleep(3500);
    ok(await card(p), tag + ': về không thấy thẻ');
    // đóng: nhớ qua lần mở lại
    await p.click('.vt-today-x');
    await sleep(800);
    ok(!(await card(p)), tag + ': đóng không được');
    await p.reload({ waitUntil: 'load' });
    await p.waitForFunction(() => document.getElementById('vt-load')?.classList.contains('vt-done'), { timeout: 60000 });
    await sleep(5000);
    ok(!(await card(p)), tag + ': mở lại vẫn hiện thẻ đã đóng');
    ok(!s.errs.length, tag + ': ' + s.errs.join(' ‖ '));
    await s.close();
  }
  // #su-kien + lịch
  for (const [at2, id] of [['2026-12-24T12:00', 'tuan-trang'], ['2026-12-14T21:00', 'sao-bang'], ['2026-12-27T12:00', 'sao-bang|tuan-trang']]) {
    const s = await open(br, { at: vn(at2), hash: '#su-kien' });
    await s.p.waitForFunction(() => document.documentElement.dataset.vtFx, { timeout: 30000 }).catch(() => {});
    await sleep(2500);
    const got = await s.p.evaluate(() => [document.documentElement.dataset.vtFx, location.hash]);
    ok(new RegExp('^(' + id + ')$').test(got[0]) && !got[1], '#su-kien ' + at2 + ': ' + got);
    ok(!s.errs.length, '#su-kien: ' + s.errs.join(' ‖ '));
    await s.close();
  }
  for (const [at2, first, dot] of [['2026-12-24T12:00', /Siêu trăng[\s\S]*Tối nay/, true], ['2026-11-08T12:00', /./, false]]) {
    const s = await open(br, { at: vn(at2), hash: '#fxmenu' });
    await s.p.waitForSelector('.vt-sheet .vt-cell', { timeout: 30000 });
    await sleep(1200);
    ok(!!(await s.p.$('.vt-sheet .vt-skdot')) === dot, 'chấm báo lịch ' + at2 + ' phải ' + dot);
    if (SHOTS && dot) await s.p.screenshot({ path: path.join(SHOTS, 'menu.png') });
    await s.p.evaluate(() => document.querySelector('.vt-sheet .vt-cell').click());
    await sleep(1500);
    const rows = await s.p.evaluate(() => [...document.querySelectorAll('.vt-fxcal')].map((e) => e.innerText));
    ok(rows.length > 3 && first.test(rows[0]) && !rows.some((r) => /đã qua|-\d/.test(r)), 'lịch ' + at2 + ': ' + JSON.stringify(rows.slice(0, 2)));
    console.log('  lịch ' + at2 + ': ' + rows.length + ' mục, đầu: ' + (rows[0] || '').replace(/\n+/g, ' · '));
    if (SHOTS && dot) await s.p.screenshot({ path: path.join(SHOTS, 'lich.png') });
    ok(!s.errs.length, 'lịch: ' + s.errs.join(' ‖ '));
    await s.close();
  }
}

(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  try {
    for (const [n, f] of [['time', times], ['layout', layout], ['flow', flow]]) if (!ONLY.length || ONLY.includes(n)) await f(br);
  } finally {
    await br.close();
  }
  console.log(fails ? '✗ ' + fails + ' lỗi / ' + (passes + fails) : '✓ đạt ' + passes + ' phép kiểm');
  process.exit(fails ? 1 : 0);
})();
