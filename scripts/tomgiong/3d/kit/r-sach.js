// Kết xuất bộ hình kệ sách vào img/kit/sach-*.webp. Cần server: node scripts/tomgiong/3d/server.js 8796 "$PWD/scripts/tomgiong/3d/kit"
// Chạy: NODE_PATH=<puppeteer-core> node scripts/tomgiong/3d/kit/r-sach.js [cổng]   (in khổ khung để chép vào js/tl-ke-sach.js)
const fs = require('fs'), path = require('path');
const P = require('puppeteer-core');
const DIR = path.join(__dirname, '..', '..', '..', '..', 'landing', 'tomgionghuyhoang', 'img', 'kit');
const port = +process.argv[2] || 8796;
setTimeout(() => { console.error('quá giờ'); process.exit(1); }, 150000).unref();

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    protocolTimeout: 140000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const pg = await b.newPage();
    pg.on('pageerror', (e) => console.log('LỖI TRANG', e.message));
    pg.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
    await pg.goto(`http://localhost:${port}/__tmp/kit.js`);
    const ra = await pg.evaluate(async () => (await import('/__tmp/r-sach-canh.js')).ketXuat());
    const tong = { lon: 0, nho: 0 };
    for (const [ten, r] of Object.entries(ra)) {
      const goc = ten.startsWith('sach-') ? ten : 'sach-' + ten;
      for (const [k, duoi] of [['lon', ''], ['nho', '-s']]) {
        fs.writeFileSync(path.join(DIR, goc + duoi + '.webp'), Buffer.from(r[k].url.split(',')[1], 'base64'));
        tong[k] += r[k].kb;
      }
      console.log(goc, 'rộng', r.rong, 'cao', r.cao, '| lớn', r.lon.w + 'x' + r.lon.h, r.lon.kb, 'KB q' + r.lon.q, '| nhỏ', r.nho.w, r.nho.kb, 'KB');
    }
    console.log('tổng KB lớn', Math.round(tong.lon), 'nhỏ', Math.round(tong.nho));
  } finally { await b.close(); }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
