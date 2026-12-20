// P4: tải ảnh gốc (cache) + nén webp 4096x2048 và 2048x1024 bằng Chrome. Dùng: NODE_PATH=<puppeteer-core> node p4-fetch.js
const fs = require('fs'), path = require('path'), http = require('http'), puppeteer = require('puppeteer-core');
const SEL = require('./p4-select');
const SP = '/private/tmp/claude-501/s/653889225708/scratchpad/vutru-d1/';
const RAW = { ...JSON.parse(fs.readFileSync(SP + 'panos-raw.json')), ...JSON.parse(fs.readFileSync(SP + 'p4-raw.json')) };
const DL = '/private/tmp/claude-501/s/653889225708/scratchpad/p4-orig'; fs.mkdirSync(DL, { recursive: true });
const OUT = path.join(__dirname, '../../landing/vu-tru/img/pano'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const find = (iso, t) => (RAW[iso] || []).find(f => f.title.slice(5).startsWith(t) || f.title.slice(5) === t);
(async () => {
  const srv = http.createServer((q, r) => { try { r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Content-Type', 'image/jpeg'); r.end(fs.readFileSync(path.join(DL, decodeURIComponent(q.url.slice(1))))); } catch (e) { r.statusCode = 404; r.end(); } }).listen(0);
  const port = srv.address().port;
  const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' });
  
  const n = {}; const man = {};
  for (const [iso, tt] of SEL) {
    let base = null, f = null;
    for (const t of [].concat(tt)) {
      f = find(iso, t); if (!f) { console.log('KHÔNG THẤY', t); continue; }
      const nm = `${iso}-${(n[iso] || 0) + 1}`, orig = nm + '.orig', file = path.join(DL, orig);
      for (let i = 0; i < 5 && !fs.existsSync(file); i++) {
        const r = await fetch(f.url.split('?')[0], { headers: { 'User-Agent': 'vutru-data-builder/1.0 (educational open data build)' } }); await sleep(25000);
        if (r.ok) fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); else { console.log(r.status, nm); await sleep(((+r.headers.get('retry-after') || 300) + 30) * 1000); }
      }
      if (!fs.existsSync(file)) continue;
      const d0 = fs.readFileSync(file);
      if (!(d0[d0.length - 2] === 0xff && d0[d0.length - 1] === 0xd9) && !/png|webp/i.test(f.mime || '')) { console.log('HỎNG (cụt)', f.title.slice(5, 40)); fs.renameSync(file, file + '.bad'); continue; }
      base = nm; n[iso] = (n[iso] || 0) + 1; break;
    }
    if (!base) { console.log('BỎ', iso); continue; } const orig = base + '.orig';
    const pg = await b.newPage(); await pg.goto('http://localhost:' + port + '/' + orig);
    for (const [suf, w, h, q] of [['', 4096, 2048, 0.72], ['-m', 2048, 1024, 0.7]]) {
      const d = await pg.evaluate(async (u, w, h, q) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = w; c.height = h;
        const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h); return c.toDataURL('image/webp', q); }, `http://localhost:${port}/${orig}`, w, h, q);
      fs.writeFileSync(path.join(OUT, base + suf + '.webp'), Buffer.from(d.split(',')[1], 'base64'));
    }
    await pg.close();
    (man[iso] = man[iso] || []).push({ base, title: f.title }); fs.writeFileSync(path.join(__dirname, 'p4-manifest.json'), JSON.stringify(man, null, 1));
    console.log('ok', base, f.w + 'x' + f.h, fs.statSync(path.join(OUT, base + '.webp')).size >> 10, 'KB');
  }
  await b.close(); srv.close();
})();
