// Ảnh ao bước 5 trang Vận chuyển: chụp chặng 5 của phim 3D nhưng tráo tôm sang dáng mới (không sửa phim trang chủ).
// Chạy: node server.js 8796 & rồi NODE_PATH=<puppeteer-core> node vc-ao.js 8796  -> img/canh/<bộ>/vc-5-{doc,ngang}.webp
const P = require('puppeteer-core'), fs = require('fs'), path = require('path');
const PORT = process.argv[2] || 8796, WEB = path.join(__dirname, '..', '..', '..', 'landing', 'tomgionghuyhoang');
const doc = (f) => fs.readFileSync(f, 'utf8');
const thay = (s, a, b) => { if (!s.includes(a)) throw new Error('bag.js đã đổi, không thấy: ' + a); return s.replace(a, b); };
const bao = () => {
  let s = doc(path.join(WEB, 'js', 'tom3d', 'bag.js'));
  s = thay(s, 'new THREE.InstancedMesh(plGeo(false), critterMat(fade, 1.6), count)', 'new THREE.InstancedMesh(plGeoK({ day: true, lod: 0 }), glassMat(1.1), count)');
  s = thay(s, 'y: 0.035 + Math.pow(r(), 2.2) * 0.39, s: 0.065 + r() * 0.04', 'y: 0.05 + r() * 0.37, s: 0.055 + r() * 0.02');
  s = thay(s, 'pl.renderOrder = 2;', 'pl.renderOrder = 2; pl.count = Math.min(count, 64);');
  return "import { plGeoK } from './vc-pl-geo.js';\nimport { glassMat } from './vc-mat.js';\n" + s;
};
const TRAO = { 'bag.js': bao, 'pond-fry.js': () => doc(path.join(__dirname, 'vc', 'fry.js')),
  'vc-pl-geo.js': () => doc(path.join(__dirname, 'kit', 'pl-geo.js')), 'vc-mat.js': () => doc(path.join(__dirname, 'kit', 'mat.js')) };
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
setTimeout(() => { console.log('HẾT GIỜ'); process.exit(1); }, 240000);

(async () => {
  const b = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  try {
    for (const [ten, W, H, scale, outW] of [['doc', 390, 844, 2, 720], ['ngang', 1440, 900, 1, 1280]]) {
      const p = await b.newPage();
      await p.setViewport({ width: W, height: H, deviceScaleFactor: scale, hasTouch: W < 900, isMobile: W < 900 });
      p.on('pageerror', (e) => console.log('LỖI', e.message));
      await p.setRequestInterception(true);
      p.on('request', (q) => { const f = q.url().split('?')[0].split('/').pop(); if (TRAO[f]) q.respond({ contentType: 'text/javascript', body: TRAO[f]() }); else q.continue(); });
      await p.goto(`http://localhost:${PORT}/tomgionghuyhoang/thu-3d.html?chup`);
      await p.waitForFunction('window.ready3d || window.fail3d', { timeout: 30000 });
      await ngu(2500);
      for (const mau of ['duong', 'ngoc', 'la', 'dem']) {
        await p.evaluate((m) => window.api.setMau(m), mau);
        await ngu(800);
        await p.evaluate(() => { window.api._debug.still(); window.api.setProgress(5); window.api._debug.step(3); });
        await ngu(2300);
        const q = await b.newPage();
        const data = await q.evaluate(async (src, w) => {
          const img = new Image();
          img.src = 'data:image/png;base64,' + src;
          await img.decode();
          const c = document.createElement('canvas');
          c.width = w; c.height = Math.round((img.height * w) / img.width);
          const g = c.getContext('2d');
          g.imageSmoothingQuality = 'high';
          g.drawImage(img, 0, 0, c.width, c.height);
          let out = '';
          for (let chat = 0.84; chat >= 0.5; chat -= 0.05) { out = c.toDataURL('image/webp', chat).split(',')[1]; if (out.length * 0.75 <= 90 * 1024) break; }
          return out;
        }, await p.screenshot({ encoding: 'base64' }), outW);
        await q.close();
        fs.writeFileSync(path.join(WEB, 'img', 'canh', mau, `vc-5-${ten}.webp`), Buffer.from(data, 'base64'));
        console.log(mau, ten, Math.round(data.length * 0.75 / 1024) + ' KB');
      }
      await p.close();
    }
  } finally { await b.close(); }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
