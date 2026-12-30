// Dựng khung: node render.js <frames.json> <thư mục ra> <rộng> <mẫu> <thư mục lớp diễn viên|-> [chỉ số khung...]
// Bỏ qua khung đã có. Chạy một Chrome headless riêng (Metal), tự đóng khi xong.
const fs = require('fs'), path = require('path');
const puppeteer = require('/Users/lap60775/a4b/luu-phien-24-12/cong-cu/node_modules/puppeteer-core');
const NGUON = '/Users/lap60775/a4b/luu-phien-24-12/giai-thich-3d/cosmos-4/nguon';
(async () => {
  const [jf, out, wArg, sArg, fgDir, ...only] = process.argv.slice(2);
  const J = JSON.parse(fs.readFileSync(jf)), W = +wArg, H = Math.round(W * 16 / 9);
  fs.mkdirSync(out, { recursive: true });
  const name = i => String(i).padStart(5, '0');
  const list = (only.length ? only.map(Number) : J.frames.map((_, i) => i))
    .filter(i => only.length || !fs.existsSync(path.join(out, name(i) + '.jpg')));
  if (!list.length) return;
  const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-renderer-backgrounding'], protocolTimeout: 600000 });
  try {
    const page = await browser.newPage();
    page.on('console', m => console.log('page:', m.text()));
    await page.setContent('<body style="margin:0">');
    await page.addScriptTag({ path: path.join(__dirname, 'web/app.js') });
    const src = {};
    for (const [k, f] of [['noise', 'noise.glsl'], ['sky', 'sky.glsl'], ['common', 'common.glsl'], ['hole', 'hole.frag'], ['cut', 'cut.frag'],
      ['shaft', 'shaft.frag'], ['heart', 'heart.frag'], ['post', 'post.frag']])
      src[k] = fs.readFileSync(path.join(__dirname, 'web', f), 'utf8');
    const url = f => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(NGUON, f)).toString('base64');
    console.log(await page.evaluate((w, h, s, a, b) => init(w, h, s, a, b), W, H, src, url('day8k.jpg'), url('cloud8k.jpg')));
    const q = { samples: +sArg, shutter: .55, fps: J.fps, tiles: W > 600 ? 48 : 16, jpeg: .95 };
    const t0 = Date.now();
    for (let n = 0; n < list.length; n++) {
      const i = list[n], F = J.frames[i];
      let fg = null;
      const fp = fgDir && fgDir !== '-' ? path.join(fgDir, name(i) + '.png') : null;
      if (F.actor.show && fp && fs.existsSync(fp)) fg = 'data:image/png;base64,' + fs.readFileSync(fp).toString('base64');
      const u = await page.evaluate((F, fg, q) => frame(F, fg, q), F, fg, q);
      const dst = path.join(out, name(i) + '.jpg');
      fs.writeFileSync(dst + '.part', Buffer.from(u.split(',')[1], 'base64')); fs.renameSync(dst + '.part', dst);
      if (n % 60 === 0 || n === list.length - 1) console.log(`TIME ${i}: ${((Date.now() - t0) / 1000 / (n + 1)).toFixed(2)}s/khung (${n + 1}/${list.length})`);
    }
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
