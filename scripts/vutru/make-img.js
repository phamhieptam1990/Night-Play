// Nén texture hành tinh + dựng ảnh 360° Sao Hỏa (WebP) bằng Chrome.
// Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/make-img.js <thư mục ảnh gốc> <thư mục ra>
const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const [src, out] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JOBS = [
  ['mercury.jpg', 'mercury.webp', 1024, 512], ['venus_surface.jpg', 'venus.webp', 1024, 512],
  ['earth_daymap.jpg', 'earth.webp', 2048, 1024], ['mars.jpg', 'mars.webp', 1024, 512],
  ['jupiter.jpg', 'jupiter.webp', 1024, 512], ['saturn.jpg', 'saturn.webp', 1024, 512],
  ['uranus.jpg', 'uranus.webp', 1024, 512], ['neptune.jpg', 'neptune.webp', 1024, 512],
  ['moon.jpg', 'moon.webp', 1024, 512],
];
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('Access-Control-Allow-Origin', '*'); try { r.end(fs.readFileSync(path.join(src, decodeURIComponent(q.url.slice(1))))); } catch (e) { r.statusCode = 404; r.end(); } }).listen(0);
  const port = srv.address().port;
  const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files'] });
  const p = await b.newPage(); await p.goto('http://localhost:' + port + '/mars.jpg');
  const enc = (f, w, h, q) => p.evaluate(async (u, w, h, q) => {
    const bl = await (await fetch(u)).blob(); const im = await createImageBitmap(bl);
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h);
    return c.toDataURL('image/webp', q);
  }, `http://localhost:${port}/${f}`, w, h, q);
  for (const [f, o, w, h] of JOBS) { const d = await enc(f, w, h, 0.8); fs.writeFileSync(path.join(out, o), Buffer.from(d.split(',')[1], 'base64')); }
  // 360° Rocknest: dải 13726x3008 = 360° x ~79° -> khung equirectangular 2048x1024, phần trời/đất tô màu liền mép
  const d = await p.evaluate(async (u) => {
    const im = await createImageBitmap(await (await fetch(u)).blob());
    const W = 2048, H = 1024, bh = Math.round(im.height / im.width * W);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const y0 = Math.round(H / 2 - bh * 0.5 - 10);
    const row = (sy) => { const t = document.createElement('canvas'); t.width = 1; t.height = 1; const x = t.getContext('2d'); x.drawImage(c, 0, sy, W, 1, 0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data; };
    g.drawImage(im, 0, y0, W, bh);
    const top = row(y0 + 2), bot = row(y0 + bh - 3);
    let gr = g.createLinearGradient(0, 0, 0, y0); gr.addColorStop(0, 'rgb(' + top[0] * 0.55 + ',' + top[1] * 0.5 + ',' + top[2] * 0.5 + ')'); gr.addColorStop(1, `rgb(${top[0]},${top[1]},${top[2]})`);
    g.fillStyle = gr; g.fillRect(0, 0, W, y0);
    gr = g.createLinearGradient(0, y0 + bh, 0, H); gr.addColorStop(0, `rgb(${bot[0]},${bot[1]},${bot[2]})`); gr.addColorStop(1, `rgb(${bot[0] * 0.6},${bot[1] * 0.55},${bot[2] * 0.5})`);
    g.fillStyle = gr; g.fillRect(0, y0 + bh, W, H - y0 - bh);
    return c.toDataURL('image/webp', 0.82);
  }, `http://localhost:${port}/rocknest.jpg`);
  fs.writeFileSync(path.join(out, 'pano-sao-hoa.webp'), Buffer.from(d.split(',')[1], 'base64'));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
