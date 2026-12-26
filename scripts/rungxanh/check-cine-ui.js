// Giao diện phim Rừng Xanh: nút ≥44px, không tràn/cắt chữ, phụ đề không quá dài, cảnh tràn màn; nhiều cỡ màn, fs1+fs4, Sáng/Tối/Kính, vi/en.
//   node scripts/rungxanh/check-cine-ui.js <thư-mục-ảnh> <mobile|ipad|desk|theme>
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core'), fs = require('fs');
const [, , out = 'shots/rx-ui', set = 'mobile'] = process.argv;
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const V = { m: [375, 553], m2: [390, 664], land: [667, 375], ipad: [820, 1180], ipadL: [1180, 820], desk: [1440, 900], wide: [1920, 1080] };
// [cỡ màn, fs, theme, lang, loài]
const SETS = {
  mobile: [['m', 1, 'dark', 'vi', 'voi-chau-a'], ['m', 4, 'light', 'vi', 'voi-chau-a'], ['m', 1, 'light', 'en', 'sao-la'], ['m', 4, 'dark', 'en', 'sao-la'],
    ['m2', 1, 'dark', 'vi', 'hong-hoang'], ['m2', 4, 'light', 'vi', 'khuou-mao-trang'], ['land', 1, 'dark', 'vi', 'ho-siberia'], ['land', 4, 'dark', 'vi', 'cu-li-lon']],
  ipad: [['ipad', 1, 'dark', 'vi', 'tinh-tinh'], ['ipad', 4, 'light', 'vi', 'dai-bang-den'], ['ipadL', 1, 'dark', 'vi', 'dai-bang-harpy'], ['ipadL', 4, 'glass', 'en', 'vet-amazon']],
  desk: [['desk', 1, 'dark', 'vi', 'bao-dom'], ['desk', 1, 'light', 'vi', 'bao-gam'], ['desk', 4, 'glass', 'vi', 'tu-can-toco'], ['wide', 1, 'dark', 'vi', 'chao-mao']],
  theme: ['dark', 'light', 'glass'].flatMap((th) => [['m', 1, th, 'vi', 'cong-xanh'], ['m', 4, th, 'vi', 'cong-xanh'], ['desk', 1, th, 'vi', 'cong-xanh']])
};
let fail = 0;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'] });
  try {
    for (const [i, [vn, size, theme, lang, id]] of SETS[set].entries()) {
      const [w, h] = V[vn], mobile = w < 700 || h < 500 || vn.startsWith('ipad'), name = `${set}-${i}-${vn}-fs${size}-${theme}-${lang}`;
      const p = await b.newPage(), errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
      await p.setRequestInterception(true);
      p.on('request', (r) => (/rung-xanh\/data\/cdn\.json/.test(r.url()) ? r.respond({ contentType: 'application/json', body: '{}' }) : r.continue()));
      await p.evaluateOnNewDocument((s, th) => { localStorage.setItem('kp-rung-xanh', s); localStorage.setItem('theme', th); }, JSON.stringify({ fs: size, theme, lang, night: false }), theme);
      await p.goto(`http://localhost:8123/rung-xanh/?debug=1#${id}`, { waitUntil: 'load' });
      await p.addStyleTag({ content: '.rx-debug{display:none}' });
      await p.waitForFunction(() => window.__cine?.state.ready, { timeout: 40000 });
      await sleep(2600);
      await p.screenshot({ path: `${out}/${name}-title.jpg`, type: 'jpeg', quality: 80 });
      await p.waitForFunction(() => !document.querySelector('.kp-cine-pill').hidden, { timeout: 16000 }).catch(() => {});
      await sleep(600);
      const info = await p.evaluate(() => {
        const bad = [], r = (e) => e.getBoundingClientRect(), pill = document.querySelector('.kp-cine-pill'), box = document.querySelector('.kp-cine');
        for (const e of box.querySelectorAll('button')) {
          if (e.hidden || !e.offsetWidth) continue; const q = r(e);
          if (q.width < 44 || q.height < 44) bad.push(['nhỏ', e.className, q.width | 0, q.height | 0]);
          if (q.right > innerWidth + 1 || q.left < -1 || q.bottom > innerHeight + 1) bad.push(['tràn', e.className]);
          if (e.scrollWidth > e.clientWidth + 1) bad.push(['cắt chữ', e.className]);
        }
        if (pill.hidden) bad.push(['không có phụ đề']);
        else { const q = r(pill); if (q.left < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1 || q.height > innerHeight * 0.34) bad.push(['phụ đề tràn/quá cao', q.height | 0]); }
        const c = r(document.getElementById('kp-canvas'));
        if (c.width < innerWidth || c.height < innerHeight) bad.push(['cảnh không tràn màn']);
        const credit = document.querySelector('.rx-credit');
        if (credit.offsetHeight) for (const e of box.querySelectorAll('.kp-cine-top button')) {
          const a = r(credit), q = r(e); if (e.offsetWidth && a.left < q.right && a.right > q.left && a.top < q.bottom && a.bottom > q.top) bad.push(['ghi công đè nút']);
        }
        return { bad, pill: getComputedStyle(pill.querySelector('b')).fontSize, theme: document.documentElement.dataset.kpTheme };
      });
      await p.screenshot({ path: `${out}/${name}-story.jpg`, type: 'jpeg', quality: 80 });
      if (info.theme !== theme) info.bad.push(['sai theme', info.theme]);
      if (info.bad.length || errs.length) fail++;
      console.log(name, id, JSON.stringify(info), errs.slice(0, 3).join(' | '));
      await p.close();
    }
  } finally { await b.close(); }
  console.log('FAIL =', fail); process.exitCode = fail ? 1 : 0;
})();
