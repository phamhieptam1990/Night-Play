// Sinh ảnh trời img/sky/milkyway-{lg,sm}.webp từ ảnh toàn trời ESO/S. Brunier (eso0932a, CC BY 4.0, toạ độ thiên hà).
// Dùng: curl -o eso.jpg https://cdn.eso.org/images/large/eso0932a.jpg
//       NODE_PATH=<puppeteer-core> node scripts/vutru/make-sky.js <thư mục chứa eso.jpg>
const pp = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const src = process.argv[2], out = path.join(__dirname, '../../landing/vu-tru/img/sky');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JOBS = [['milkyway-lg.webp', 4096, 2048, 1200 * 1024], ['milkyway-sm.webp', 2048, 1024, 300 * 1024]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const srv = http.createServer((q, r) => { try { r.end(fs.readFileSync(path.join(src, path.basename(q.url)))); } catch (e) { r.statusCode = 404; r.end(); } }).listen(0);
  const b = await pp.launch({ executablePath: CHROME, headless: 'new' });
  const p = await b.newPage(); await p.goto(`http://localhost:${srv.address().port}/eso.jpg`);
  for (const [name, w, h, max] of JOBS) {
    for (let q = 0.86; q > 0.2; q -= 0.04) {
      const d = await p.evaluate(async (w, h, q) => {
        const im = await createImageBitmap(await (await fetch('/eso.jpg')).blob(), { resizeWidth: w, resizeHeight: h, resizeQuality: 'high' });
        const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const id = g.getImageData(0, 0, w, h), a = id.data;
        for (let i = 0; i < a.length; i += 4) { // hạ mức đen (nền phải thật tối), giữ lõi và dải bụi
          for (let k = 0; k < 3; k++) { const v = Math.max(0, a[i + k] - 14) / 241; a[i + k] = Math.round(255 * Math.pow(v, 1.3)); }
        }
        g.putImageData(id, 0, 0); return c.toDataURL('image/webp', q);
      }, w, h, q);
      const buf = Buffer.from(d.split(',')[1], 'base64');
      if (buf.length <= max) { fs.writeFileSync(path.join(out, name), buf); console.log(name, buf.length, 'q=' + q.toFixed(2)); break; }
    }
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
