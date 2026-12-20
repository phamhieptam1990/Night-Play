// Đợt V1: nén ảnh Ngân Hà, Trái Đất (đèn đêm/mây/normal/specular) và vẽ lại trời 360° Sao Hỏa bằng Chrome.
// Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/make-img2.js <thư mục nguồn> <img ra> <pano-orig.webp>
const puppeteer = require('puppeteer-core'); const http = require('http'), fs = require('fs'), path = require('path');
const [src, out, panoSrc] = process.argv.slice(2);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const JOBS = [['2k_stars_milky_way.jpg', 'milkyway.webp', 2048, 1024, 0.72], ['earth_lights_2048.png', 'earth-lights.webp', 2048, 1024, 0.8],
  ['earth_clouds_1024.png', 'earth-clouds.webp', 1024, 512, 0.85], ['earth_normal_2048.jpg', 'earth-normal.webp', 1024, 512, 0.8],
  ['earth_specular_2048.jpg', 'earth-spec.webp', 1024, 512, 0.7]];
(async () => {
  const srv = http.createServer((q, r) => { try { const f = decodeURIComponent(q.url.slice(1)); r.end(fs.readFileSync(f === 'pano' ? panoSrc : path.join(src, f))); } catch (e) { r.statusCode = 404; r.end(); } }).listen(0);
  const port = srv.address().port, b = await puppeteer.launch({ executablePath: CHROME, headless: 'new' });
  const p = await b.newPage(); await p.goto('http://localhost:' + port + '/pano');
  const enc = (f, w, h, q) => p.evaluate(async (u, w, h, q) => {
    const im = await createImageBitmap(await (await fetch(u)).blob()); const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(im, 0, 0, w, h); return c.toDataURL('image/webp', q);
  }, `http://localhost:${port}/${f}`, w, h, q);
  for (const [f, o, w, h, q] of JOBS) fs.writeFileSync(path.join(out, o), Buffer.from((await enc(f, w, h, q)).split(',')[1], 'base64'));
  // Trời Sao Hỏa: giữ ảnh thật từ hàng Y0 xuống, vẽ lại trời phía trên bằng màu bơ sữa; màu mép lấy theo từng cột (làm mờ ngang) nên liền với ảnh.
  const d = await p.evaluate(async (u) => {
    const im = await createImageBitmap(await (await fetch(u)).blob()); const W = im.width, H = im.height, Y0 = 292;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const row = g.getImageData(0, Y0 + 6, W, 1).data, cols = [];
    for (let x = 0; x < W; x++) { let r = 0, gg = 0, bb = 0, n = 0; for (let k = -90; k <= 90; k += 6) { const i = (((x + k + W) % W)) * 4; r += row[i]; gg += row[i + 1]; bb += row[i + 2]; n++; } cols.push([r / n, gg / n, bb / n]); }
    const zen = [158, 112, 84], img = g.createImageData(W, Y0 + 1);
    for (let y = 0; y <= Y0; y++) { const k = Math.pow(y / Y0, 2.2); // k=1 sát chân trời = đúng màu cột ảnh
      for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, cc = cols[x];
        for (let ch = 0; ch < 3; ch++) img.data[i + ch] = zen[ch] + (cc[ch] - zen[ch]) * k; img.data[i + 3] = 255; } }
    g.putImageData(img, 0, 0);
    const hz = g.getImageData(0, Y0, W, 40); // vùng trời cháy sáng sát chân trời: kéo về màu bơ sữa ấm
    for (let i = 0; i < hz.data.length; i += 4) { const mn = Math.min(hz.data[i], hz.data[i + 1], hz.data[i + 2]); if (mn > 196) { const a = Math.min(1, (mn - 196) / 40) * 0.6; hz.data[i] += (214 - hz.data[i]) * a; hz.data[i + 1] += (186 - hz.data[i + 1]) * a; hz.data[i + 2] += (160 - hz.data[i + 2]) * a; } }
    g.putImageData(hz, 0, Y0);
    return c.toDataURL('image/webp', 0.86);
  }, `http://localhost:${port}/pano`);
  fs.writeFileSync(path.join(out, 'pano-sao-hoa.webp'), Buffer.from(d.split(',')[1], 'base64'));
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
