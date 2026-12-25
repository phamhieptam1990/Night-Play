// Kết xuất img/kit/thau-xoay.* (video lặp + ảnh chờ) và ghi điểm chỉ dẫn vào kit.json.
// Chạy: node scripts/tomgiong/3d/server.js 8794 "$PWD/scripts/tomgiong/3d/kit" &
//       NODE_PATH=<puppeteer-core> node scripts/tomgiong/3d/kit/thau-video.js [--cong=8794] [--anh=<thư mục soát khung>]
const fs = require('fs'), path = require('path');
const P = require('puppeteer-core');
const DIR = path.join(__dirname, '..', '..', '..', '..', 'landing', 'tomgionghuyhoang', 'img', 'kit');
const opt = (n) => (process.argv.find((a) => a.startsWith(`--${n}=`)) || '').split('=')[1];
const port = opt('cong') || 8794, shots = opt('anh');
// --ten=thau-tren: bản nhìn thẳng xuống cho trang Tôm giống (không ghi kit.json)
const TREN = opt('ten') === 'thau-tren', TEN = TREN ? 'thau-tren' : 'thau-xoay';
const save = (name, b64) => { fs.writeFileSync(path.join(DIR, name), Buffer.from(b64, 'base64')); return Math.round(fs.statSync(path.join(DIR, name)).size / 100) / 10; };

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', protocolTimeout: 600000,
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    const p = await b.newPage();
    p.on('pageerror', (e) => console.log('LỖI TRANG', e.message));
    p.on('console', (m) => m.type() === 'error' && console.log('console:', m.text().slice(0, 500)));
    await p.goto(`http://localhost:${port}/__tmp/thau.html${TREN ? '?tren' : ''}`);
    await p.waitForFunction('window.ready', { timeout: 30000 });
    if (shots) {
      for (const t of [0, 2.5, 4.5, 6.5, 8.2]) fs.writeFileSync(path.join(shots, `${TEN}-${t}.webp`), Buffer.from((await p.evaluate((t) => window.still(t, 900, 0.9), t)).split(',')[1], 'base64'));
      return;
    }
    // [tên tệp, codec, bề ngang, trần KB]: hạ tốc độ bit tới khi lọt trần. Chỉ MP4 H.264 (iPhone giải mã bằng phần cứng).
    for (const [name, codec, size, cap] of [[TEN + '.mp4', 'avc1.640020', 840, 1400], [TEN + '-s.mp4', 'avc1.64001f', TREN ? 540 : 600, 700]]) {
      for (let rate = (cap * 8000 * 0.94) / 9; ; rate *= 0.85) {
        const r = await p.evaluate((c, s, x) => window.encode(c, s, x), codec, size, Math.round(rate));
        if (r.loi) { console.log(name, 'LỖI', r.loi); break; }
        if (r.kb > cap && rate > 150000) continue;
        console.log(name, save(name, r.data), 'KB', size + 'x' + (await p.evaluate((s) => window.cao(s), size)));
        break;
      }
    }
    // ảnh chờ đúng khung đầu của video (t = 0) để lúc bắt đầu phát không chớp
    const still = async (name, size, kb) => {
      for (let q = 0.88; ; q -= 0.08) {
        const url = await p.evaluate((s, q) => window.still(0, s, q), size, q);
        if (url.length * 0.75 > kb * 1000 && q > 0.4) continue;
        return { tep: name, w: size, h: await p.evaluate((s) => window.cao(s), size), kb: save(name, url.split(',')[1]) };
      }
    };
    if (TREN) { console.log(await still(TEN + '.webp', 840, 110)); return; }
    const rec = { moTa: 'Thau nước xoáy: tôm con khoẻ bám mép, con yếu bị cuốn vào giữa (video lặp 9 giây, hình minh hoạ)', lon: await still('thau-xoay.webp', 840, 90), nho: await still('thau-xoay-s.webp', 600, 45),
      diem: await p.evaluate(() => window.points()), video: ['thau-xoay-s.mp4', 'thau-xoay.mp4'] };
    const file = path.join(DIR, 'kit.json'), all = JSON.parse(fs.readFileSync(file, 'utf8'));
    all['thau-xoay'] = rec;
    fs.writeFileSync(file, JSON.stringify(Object.fromEntries(Object.keys(all).sort().map((k) => [k, all[k]])), null, 1) + '\n');
    console.log('ảnh chờ', rec.lon.w + 'x' + rec.lon.h, rec.lon.kb, rec.nho.kb, 'KB | điểm', JSON.stringify(rec.diem));
  } finally { await b.close(); }
})().catch((e) => { console.error(e.message); process.exit(1); });
