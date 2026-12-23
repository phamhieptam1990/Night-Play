// Xem nhanh: OUT=<thư mục> node vutru-fb-peek.js <id> [w] [h]  -> 4 khung (u=0,.33,.66,1) ghép thành peek-<id>.jpg
const P = require('puppeteer-core'), { shoot } = require('./vutru-fb/shoot.js'), sc = require('./vutru-fb/scenes.js'), fs = require('fs');
(async () => {
  const id = process.argv[2], w = +process.argv[3] || 1080, h = +process.argv[4] || 1920, s = sc.find((x) => x.id === id), dir = process.env.OUT + '/' + id;
  const br = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
  fs.rmSync(dir, { recursive: true, force: true }); await shoot(br, s, { w, h, dir }); await br.close();
  const sh = require('sharp'), n = Math.round(s.dur * 30), ks = [0, .33, .66, 1].map((k) => Math.round(k * (n - 1))), tw = Math.round(w / 4.5), th = Math.round(h / 4.5);
  const ims = await Promise.all(ks.map((k) => sh(dir + '/f' + String(k).padStart(4, '0') + '.jpg').resize(tw, th).toBuffer()));
  await sh({ create: { width: ims.length * tw, height: th, channels: 3, background: '#222' } }).composite(ims.map((b, i) => ({ input: b, left: i * tw, top: 0 }))).jpeg().toFile(process.env.OUT + '/peek-' + id + '.jpg');
})();
