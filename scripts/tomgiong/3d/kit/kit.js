// Kết xuất bộ hình trang con. Cần server: node scripts/tomgiong/3d/server.js 8794 scripts/tomgiong/3d/kit
// Dùng: node kit.js [tên mục... | all] [--cong=8794] [--list] [--ghep <thư mục ảnh ghép>]
//   --mau=duong,ngoc,la,dem : kết xuất hình có nước (nen-ngang nen-doc dan-bam-thanh) theo bộ màu vào img/kit/<id>/
const fs = require('fs'), path = require('path');
const P = require('puppeteer-core');
const sheet = require('./sheet.js');

const DIR = path.join(__dirname, '..', '..', '..', '..', 'landing', 'tomgionghuyhoang', 'img', 'kit');
const args = process.argv.slice(2);
const port = +((args.find((a) => a.startsWith('--cong=')) || '').split('=')[1] || 8794);
const gi = args.indexOf('--ghep'), sheetDir = gi >= 0 ? args[gi + 1] : null;
const maus = ((args.find((a) => a.startsWith('--mau=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const names = args.filter((a, i) => !a.startsWith('--') && (gi < 0 || i !== gi + 1));

// bản theo bộ màu: cùng tên tệp trong thư mục <id>/, kit.json chỉ đánh dấu mục đó có bộ nào
function saveMau(results, id) {
  const file = path.join(DIR, 'kit.json');
  fs.mkdirSync(path.join(DIR, id), { recursive: true });
  for (const [ten, r] of Object.entries(results)) {
    for (const [k, suf] of [['lon', ''], ['nho', '-s']]) fs.writeFileSync(path.join(DIR, id, `${ten}${suf}.webp`), Buffer.from(r[k].url.split(',')[1], 'base64'));
    const all = JSON.parse(fs.readFileSync(file, 'utf8'));
    all[ten].theoMau = [...new Set([...(all[ten].theoMau || []), id])].sort();
    fs.writeFileSync(file, JSON.stringify(all, null, 1) + '\n');
    console.log(`  ${id}/${ten}: ${r.lon.kb} KB | ${r.nho.kb} KB`);
  }
}

function save(results) {
  const file = path.join(DIR, 'kit.json');
  for (const [ten, r] of Object.entries(results)) {
    const rec = { moTa: r.moTa };
    for (const [k, suf] of [['lon', ''], ['nho', '-s']]) {
      const tep = `${ten}${suf}.webp`;
      fs.writeFileSync(path.join(DIR, tep), Buffer.from(r[k].url.split(',')[1], 'base64'));
      rec[k] = { tep, w: r[k].w, h: r[k].h, kb: r[k].kb };
    }
    rec.diem = r.diem;
    Object.assign(rec, r.extra || {});
    // đọc lại ngay trước khi ghi để hai tiến trình chạy song song không đè mục của nhau
    const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    all[ten] = rec;
    const sorted = Object.fromEntries(Object.keys(all).sort().map((k) => [k, all[k]]));
    fs.writeFileSync(file, JSON.stringify(sorted, null, 1) + '\n');
    console.log(`  ${ten}: ${rec.lon.w}x${rec.lon.h} ${rec.lon.kb} KB | ${rec.nho.w}x${rec.nho.h} ${rec.nho.kb} KB${r.cut ? '  !! CHẠM MÉP KHUNG VẼ' : ''}`);
  }
}

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    protocolTimeout: 180000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  let bad = 0;
  try {
    const pg = await b.newPage();
    pg.on('pageerror', (e) => { bad++; console.log('LỖI TRANG', e.message); });
    pg.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
    await pg.goto(`http://localhost:${port}/__tmp/kit.html`, { waitUntil: 'load' });
    await pg.waitForFunction('window.kitReady', { timeout: 60000 });
    const all = await pg.evaluate(() => window.kitNames);
    if (args.includes('--list')) console.log(all.join(' '));
    for (const n of names.includes('all') ? all : names) {
      if (!all.includes(n)) { console.log('không có mục', n); bad++; continue; }
      console.log(n);
      if (!maus.length) save(await pg.evaluate((x) => window.kitRender(x), n));
      else for (const id of maus) saveMau(await pg.evaluate((x, m) => window.kitRender(x, m), n, id), id);
    }
    if (sheetDir) await sheet(pg, DIR, sheetDir);
  } finally { await b.close(); }
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
