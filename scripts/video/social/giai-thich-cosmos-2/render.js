// Dựng khung: node render.js <frames.json> <thư mục ra> <rộng> <mẫu> <thư mục lớp diễn viên|-> [chỉ số khung...]
// Bỏ qua khung đã có. Chạy một Chrome headless riêng (Metal), tự đóng khi xong. Trang giả http://cosmos.local/ để nạp ảnh tại chỗ.
const fs = require('fs'), path = require('path');
const puppeteer = require('/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules/puppeteer-core');
const NASA = '/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-2/nasa';
const FILES = { '/day.jpg': 'day16k.jpg', '/cloud.jpg': '8k_earth_clouds.jpg', '/night.jpg': '8k_earth_nightmap.jpg' };
(async () => {
  const [jf, out, wArg, sArg, fgDir, ...only] = process.argv.slice(2);
  const J = JSON.parse(fs.readFileSync(jf)), W = +wArg, H = Math.round(W * 16 / 9);
  fs.mkdirSync(out, { recursive: true });
  const name = i => String(i).padStart(5, '0');
  const list = (only.length ? only.map(Number) : J.frames.map((_, i) => i))
    .filter(i => !fs.existsSync(path.join(out, name(i) + '.jpg')));
  if (!list.length) return;
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding'], protocolTimeout: 600000 });
  try {
    const page = await browser.newPage();
    page.on('console', m => console.log('page:', m.text()));
    page.on('pageerror', e => console.log('page:', e.message));
    await page.setRequestInterception(true);
    page.on('request', r => {
      const p = new URL(r.url()).pathname;
      if (FILES[p]) r.respond({ contentType: 'image/jpeg', body: fs.readFileSync(path.join(NASA, FILES[p])) });
      else r.respond({ contentType: 'text/html', body: '<body style="margin:0">' });
    });
    await page.goto('http://cosmos.local/');
    await page.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'web/app.js'), 'utf8') });
    const src = {};
    for (const [k, f] of [['noise', 'noise.glsl'], ['sky', 'sky.glsl'], ['earth', 'earth.glsl'], ['chamber', 'chamber.glsl'],
      ['tongue', 'tongue.glsl'], ['main', 'main.frag'], ['comp', 'comp.frag']]) src[k] = fs.readFileSync(path.join(__dirname, 'web', f), 'utf8');
    console.log(await page.evaluate((w, h, s) => init(w, h, s), W, H, src));
    const q = { samples: +sArg, tiles: W > 600 ? 32 : 12, jpeg: .95 };
    const t0 = Date.now();
    for (let n = 0; n < list.length; n++) {
      const i = list[n], F = J.frames[i];
      let fg = null, an = null;
      if (F.actor.show && fgDir !== '-') {
        fg = 'data:image/png;base64,' + fs.readFileSync(path.join(fgDir, name(i) + '.png')).toString('base64');
        an = JSON.parse(fs.readFileSync(path.join(fgDir, name(i) + '.json')));
      }
      const url = await page.evaluate((F, fg, an, q) => frame(F, fg, an, q), F, fg, an, q);
      const dst = path.join(out, name(i) + '.jpg');
      fs.writeFileSync(dst + '.part', Buffer.from(url.split(',')[1], 'base64')); fs.renameSync(dst + '.part', dst);
      if (n % 30 === 0 || n === list.length - 1) console.log(`TIME ${i}: ${((Date.now() - t0) / 1000 / (n + 1)).toFixed(2)}s/khung (${n + 1}/${list.length})`);
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
