// Chụp ảnh tĩnh cho trang Bệnh (img/canh/benh-0..5.webp), dùng khi máy không có WebGL hoặc giảm chuyển động.
// Chạy: node server.js 8791 &  rồi  NODE_PATH=<puppeteer-core> node benh-anh.js [--cong=8791]
const P = require('puppeteer-core'), fs = require('fs'), path = require('path');
const PORT = (process.argv.find((a) => a.startsWith('--cong=')) || '=8791').split('=')[1];
const OUT = path.join(__dirname, '..', '..', '..', 'landing', 'tomgionghuyhoang', 'img', 'canh');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu'] });
  const p = await b.newPage();
  // sân tôm 900x1800 (1:2): tôm ở giữa, trên dưới là nước, để css phủ kín nền ở mọi cỡ màn
  await p.setViewport({ width: 900, height: 1800 });
  setTimeout(() => { console.error('quá giờ'); process.exit(2); }, 150000).unref();
  await p.goto(`http://localhost:${PORT}/tomgionghuyhoang/benh/`, { waitUntil: 'load' });
  await p.waitForFunction('document.querySelector(".bn-san.co-3d")', { timeout: 30000 });
  await p.addStyleTag({ content: '.bn-san{position:fixed!important;inset:0 auto auto 0!important;width:900px!important;height:1800px!important;z-index:999!important}'
    + '.bn-san>:not(canvas),.bn-san::after{display:none!important}'
    + 'body *{visibility:hidden!important}.bn-san canvas{visibility:visible!important}' });
  /* cả khung là phần trống (tren = duoi = phai = 0): tôm nằm đúng giữa ảnh */
  const trong = () => p.evaluate(() => { const c = document.querySelector('.bn-san canvas'); c.dataset.tren = c.dataset.duoi = c.dataset.phai = '0'; });
  await trong();
  await p.evaluate(() => window.TomBenh.resize());
  await sleep(1500);
  // lần chụp đầu làm trang xếp lại bố cục (ghi đè dataset): chụp nháp một tấm trước
  await p.screenshot({ type: 'webp', clip: { x: 0, y: 0, width: 900, height: 1800 } });
  await sleep(1500);
  // duong nằm ở gốc img/canh, ba bộ còn lại trong thư mục con
  for (const mau of ['duong', 'ngoc', 'la', 'dem']) {
    const dir = mau === 'duong' ? OUT : path.join(OUT, mau);
    fs.mkdirSync(dir, { recursive: true });
    await p.evaluate((m) => window.TomBenh.setMau(m), mau);
    for (const n of [1, 2, 3, 4, 5, 0]) {   // cả con (0) chụp sau cùng: lúc mới vào trang còn xếp lại bố cục
      await trong();
      await p.evaluate((n) => { window.TomBenh.soi(n); window.TomBenh._debug.step(3); }, n);
      await sleep(1200);
      await trong();
      await p.evaluate(() => window.TomBenh._debug.step(3));
      const file = path.join(dir, `benh-${n}.webp`);
      for (let q = 82; q >= 50; q -= 8) {
        fs.writeFileSync(file, await p.screenshot({ type: 'webp', quality: q, clip: { x: 0, y: 0, width: 900, height: 1800 } }));
        if (fs.statSync(file).size <= 90 * 1024) break;
      }
      console.log(mau, path.basename(file), Math.round(fs.statSync(file).size / 1024) + ' KB');
    }
  }
  await b.close();
})();
