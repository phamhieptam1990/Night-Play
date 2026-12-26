// Giao diện phim Lòng Đất: nút ≥44px, không tràn/cắt chữ, phụ đề không quá cao, cảnh tràn màn, nhãn không đè nút, nút tự ẩn khi kể;
// nhiều cỡ màn, fs1+fs4, Sáng/Tối/Kính, vi/en; thêm lưới "Xem thêm" và thẻ Thông tin.
//   node scripts/longdat/check-cine-ui.js <thư-mục-ảnh> <mobile|ipad|desk|theme>
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core'), fs = require('fs'), path = require('path'), os = require('os');
const [, , out = 'shots/ld-ui', set = 'mobile'] = process.argv;
const sleep = (t) => new Promise((r) => setTimeout(r, t));
const V = { m: [375, 553], m2: [390, 664], land: [667, 375], ipad: [820, 1180], ipadL: [1180, 820], desk: [1440, 900], wide: [1920, 1080] };
// [cỡ màn, fs, theme, lang, mục, giảm chuyển động]
const SETS = {
  mobile: [['m', 1, 'dark', 'vi', 'te-te-java'], ['m', 4, 'light', 'vi', 'voi-ma-mut'], ['m', 1, 'light', 'en', 'tiktaalik'], ['m', 4, 'dark', 'en', 'doi-canh-dai'],
    ['m2', 1, 'dark', 'vi', 'kien-cat-la'], ['land', 1, 'dark', 'vi', 'tam-giac-ba-sung'], ['land', 4, 'dark', 'vi', 'ca-mu-mexico'], ['m', 1, 'dark', 'vi', 'ca-ham-sat', true]],
  ipad: [['ipad', 1, 'dark', 'vi', 'ho-rang-kiem'], ['ipad', 4, 'light', 'vi', 'archaeopteryx'], ['ipadL', 1, 'dark', 'vi', 'chuot-dong'], ['ipadL', 4, 'glass', 'en', 'olm']],
  desk: [['desk', 1, 'dark', 'vi', 'khung-long-bao-chua'], ['desk', 1, 'light', 'vi', 'bo-ba-thuy'], ['desk', 4, 'glass', 'vi', 'vuon-khong-lo'], ['wide', 1, 'dark', 'vi', 'khung-long-lung-kiem']],
  theme: ['dark', 'light', 'glass'].flatMap((th) => [['m', 1, th, 'vi', 'lung-lon'], ['m', 4, th, 'vi', 'ca-hang-nam'], ['desk', 1, th, 'vi', 'lung-chau-au']])
};
let fail = 0, done = 0;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ld-ui-'));
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', userDataDir: prof,
    args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'], protocolTimeout: 120000 });
  // phần tử đang hiện tràn ngang khung chứa hoặc nút bị cắt chữ
  const listBad = () => {
    const bad = [], s = document.querySelector('.kp-sheet');
    for (const e of s.querySelectorAll('.kp-cell, .kp-more-tile, .kp-hback')) {
      if (!e.offsetWidth) continue;
      const q = e.getBoundingClientRect();
      if (q.width < 44 || q.height < 44) bad.push(['nhỏ', e.className, q.width | 0, q.height | 0]);
      if (q.right > innerWidth + 1 || q.left < -1 || e.scrollWidth > e.clientWidth + 1) bad.push(['tràn/cắt', e.className]);
    }
    return bad;
  };
  try {
    for (const [i, [vn, size, theme, lang, id, still]] of SETS[set].entries()) {
      const [w, h] = V[vn], mobile = w < 700 || h < 500 || vn.startsWith('ipad'), name = `${set}-${i}-${vn}-fs${size}-${theme}-${lang}-${id}`;
      const p = await b.newPage(), errs = [];
      p.on('pageerror', (e) => errs.push(e.message));
      p.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
      await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
      if (still) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await p.setRequestInterception(true);
      p.on('request', (r) => (/long-dat\/data\/cdn\.json/.test(r.url()) ? r.respond({ contentType: 'application/json', body: '{}' }) : r.continue()));
      await p.evaluateOnNewDocument((s, th) => { localStorage.setItem('kp-long-dat', s); localStorage.setItem('theme', th); }, JSON.stringify({ fs: size, theme, lang }), theme);
      await p.goto(`http://localhost:8123/long-dat/?debug=1${mobile ? '&q=med' : ''}#${id}`, { waitUntil: 'load' });
      await p.addStyleTag({ content: '.ld-debug{display:none}' });
      await p.waitForFunction(() => window.__cine?.state.ready, { timeout: 40000 });
      await sleep(2600);
      await p.screenshot({ path: `${out}/${name}-title.jpg`, type: 'jpeg', quality: 80 });
      await p.waitForFunction(() => !document.querySelector('.kp-cine-pill').hidden, { timeout: 16000 }).catch(() => {});
      await sleep(3500);
      const info = await p.evaluate(() => {
        const bad = [], r = (e) => e.getBoundingClientRect(), pill = document.querySelector('.kp-cine-pill'), box = document.querySelector('.kp-cine');
        const hit = (a, c) => a.left < c.right && a.right > c.left && a.top < c.bottom && a.bottom > c.top;
        const buttons = [...box.querySelectorAll('button')].filter((e) => !e.hidden && e.offsetWidth);
        for (const e of buttons) {
          const q = r(e);
          if (q.width < 44 || q.height < 44) bad.push(['nhỏ', e.className, q.width | 0, q.height | 0]);
          if (q.right > innerWidth + 1 || q.left < -1 || q.bottom > innerHeight + 1) bad.push(['tràn', e.className]);
          if (e.scrollWidth > e.clientWidth + 1) bad.push(['cắt chữ', e.className]);
        }
        if (!pill.hidden) { const q = r(pill); if (q.left < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1 || q.height > innerHeight * 0.36) bad.push(['phụ đề tràn/quá cao', q.height | 0]); }
        else bad.push(['không có phụ đề']);
        const sub = pill.querySelector('b'), bg = getComputedStyle(pill).backgroundColor, shadow = getComputedStyle(pill).textShadow;
        if (bg !== 'rgba(0, 0, 0, 0)' || shadow === 'none' || getComputedStyle(sub).color !== 'rgb(255, 255, 255)') bad.push(['phụ đề sai kiểu', bg]);
        const c = r(document.getElementById('kp-canvas'));
        if (c.width < innerWidth || c.height < innerHeight) bad.push(['cảnh không tràn màn']);
        for (const sel of ['.ld-badge', '.ld-credit']) {
          const el = box.querySelector(sel);
          if (!el || el.hidden || !el.offsetHeight) continue;
          const a = r(el);
          if (a.left < -1 || a.right > innerWidth + 1) bad.push(['tràn', sel]);
          for (const e of buttons) if (!el.contains(e) && +getComputedStyle(e.closest('.kp-cine-top, .kp-cine-bar') || e).opacity > 0.1 && hit(a, r(e))) bad.push([sel + ' đè nút', e.className]);
          if (!pill.hidden && hit(a, r(pill))) bad.push([sel + ' đè phụ đề']);
        }
        return { bad, quiet: box.classList.contains('kp-quiet'), theme: document.documentElement.dataset.kpTheme };
      });
      await p.screenshot({ path: `${out}/${name}-story.jpg`, type: 'jpeg', quality: 80 });
      if (info.theme !== theme) info.bad.push(['sai theme', info.theme]);
      if (!info.quiet) info.bad.push(['nút không tự ẩn khi kể']);
      // thẻ Thông tin, rồi (sau khi về) danh sách loài và lưới "Xem thêm"
      await p.evaluate(() => { document.querySelector('.kp-cine-view').click(); document.querySelector('.kp-cine-info').click(); });
      await sleep(900);
      await p.screenshot({ path: `${out}/${name}-card.jpg`, type: 'jpeg', quality: 70 });
      await p.evaluate(() => { window.__ld.card.close(); window.__cine.close(); });
      await sleep(1200);
      await p.evaluate(() => document.querySelector('.kp-dk[data-k="species"]').click()); await sleep(900);
      await p.evaluate(() => document.querySelector('.kp-more-row').scrollIntoView()); await sleep(300);
      info.bad.push(...(await p.evaluate(listBad)));
      await p.screenshot({ path: `${out}/${name}-list.jpg`, type: 'jpeg', quality: 70 });
      await p.evaluate(() => document.querySelector('.kp-more-row').click()); await sleep(1200);
      info.bad.push(...(await p.evaluate(listBad)));
      await p.screenshot({ path: `${out}/${name}-more.jpg`, type: 'jpeg', quality: 70 });
      if (info.bad.length || errs.length) fail++;
      done++;
      console.log(name, JSON.stringify(info), errs.slice(0, 3).join(' | '));
      await p.close();
    }
  } finally { await b.close(); fs.rmSync(prof, { recursive: true, force: true }); }
  console.log(set, done + '/' + SETS[set].length, 'FAIL =', fail); process.exitCode = fail || done !== SETS[set].length ? 1 : 0;
})();
