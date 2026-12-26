// Chữ trắng trên ảnh thật (phụ đề, ghi công, nhãn): ẩn chữ, chụp, đo nền ngay dưới chữ (mức sáng phân vị 95) rồi tính tương phản WCAG.
// check-contrast.js không đo được nền là ảnh nên cần phép đo điểm ảnh này. Chạy: node scripts/longdat/check-photo-contrast.js
// Cần server: cd landing && python3 -m http.server 8123 ; NODE_PATH=<thư mục có puppeteer-core>
const P = require('puppeteer-core'), fs = require('fs'), path = require('path');
const db = JSON.parse(fs.readFileSync(path.join(__dirname, '../../landing/long-dat/data/photos.json'), 'utf8'));
const ids = Object.keys(db).filter((id) => !['ca-ham-sat', 'tiktaalik'].includes(id));
const sleep = (t) => new Promise((r) => setTimeout(r, t));
// tham số: cỡ màn (vd 375x553) để chạy riêng từng cỡ; mặc định cả hai
const SIZES = (process.argv[2] ? [process.argv[2]] : ['375x553', '667x375']).map((s) => s.split('x').map(Number));
let fail = 0, done = 0, worst = 99;
(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'] });
  try {
    for (const [w, h] of SIZES) {
      const p = await b.newPage();
      await p.setViewport({ width: w, height: h, isMobile: true, hasTouch: true });
      await p.goto('http://localhost:8123/long-dat/?debug=1&q=med', { waitUntil: 'load' });
      await p.waitForFunction(() => window.__cine && window.__ld?.film, { timeout: 40000 });
      await p.addStyleTag({ content: '.ld-hide-text :is(.kp-cine-pill, .kp-cine-pill *, .ld-credit) { color: transparent !important; text-shadow: none !important; }' });
      for (const id of ids) {
        await p.evaluate((id) => { document.documentElement.classList.remove('ld-hide-text'); window.__cine.open(id); }, id);
        await p.waitForFunction(() => !document.querySelector('.kp-cine-pill').hidden, { timeout: 25000 });
        await sleep(1500);
        const boxes = await p.evaluate(() => {
          const of = (el, name) => { const q = document.createRange(); q.selectNodeContents(el); return [...q.getClientRects()].filter((r) => r.width > 4).map((r) => [name, r.x, r.y, r.width, r.height]); };
          const out = [...document.querySelectorAll('.kp-cine-pill b, .kp-cine-pill span, .kp-cine-pill small')].flatMap((e) => of(e, 'phụ đề'));
          const c = document.querySelector('.ld-credit');
          if (c && !c.hidden) out.push(...of(c, 'ghi công'));
          document.documentElement.classList.add('ld-hide-text');
          return out;
        });
        await sleep(120);
        const shot = await p.screenshot({ encoding: 'base64' });
        const res = await p.evaluate(async (src, boxes) => {
          const img = new Image(); img.src = 'data:image/png;base64,' + src; await img.decode();
          const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
          const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
          const lin = (v) => (v /= 255, v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
          return boxes.map(([name, x, y, bw, bh]) => {
            const d = g.getImageData(Math.max(0, x | 0), Math.max(0, y | 0), Math.max(1, bw | 0), Math.max(1, bh | 0)).data, l = [];
            for (let i = 0; i < d.length; i += 4) l.push(0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]));
            l.sort((a, z) => a - z);
            return [name, 1.05 / (l[(l.length * 0.95) | 0] + 0.05)];
          });
        }, shot, boxes);
        const min = Math.min(...res.map((r) => r[1]));
        worst = Math.min(worst, min);
        if (!res.length || min < 4.5) { fail++; console.log('FAIL', w + 'x' + h, id, res.filter((r) => r[1] < 4.5).map((r) => r[0] + ' ' + r[1].toFixed(2)).join(', ')); }
        done++;
        await p.evaluate(() => window.__cine.close()); await sleep(250);
      }
      await p.close();
    }
  } finally { await b.close(); }
  console.log(`tương phản trên ảnh: ${done}/${ids.length * SIZES.length} màn, thấp nhất ${worst.toFixed(2)}:1; FAIL = ${fail}`);
  process.exit(fail || done !== ids.length * SIZES.length ? 1 : 0);
})();
