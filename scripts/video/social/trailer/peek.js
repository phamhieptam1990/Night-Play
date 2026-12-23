// Xem nhanh một cảnh: peek(scenes, site, id, w, h, outDir) -> quay cảnh, ghép 4 khung (u=0,.33,.66,1) thành peek-<id>.jpg trong outDir.
const fs = require('fs'), P = require('puppeteer-core'), { shoot } = require('./shoot.js');
async function peek(scenes, site, id, w, h, outDir, dpr = 1) {
  const s = scenes.find((x) => x.id === id) || (scenes.phone.id === id && scenes.phone), dir = outDir + '/' + id;
  const br = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal'] });
  fs.rmSync(dir, { recursive: true, force: true }); await shoot(br, s, { w, h, dir, site, dpr }); await br.close();
  const sh = require('sharp'), n = Math.round(s.dur * 30), ks = [0, .33, .66, 1].map((k) => Math.round(k * (n - 1))), tw = Math.round(w / 3), th = Math.round(h / 3);
  const ims = await Promise.all(ks.map((k) => sh(dir + '/f' + String(k).padStart(4, '0') + '.jpg').resize(tw, th).toBuffer()));
  await sh({ create: { width: ims.length * tw, height: th, channels: 3, background: '#222' } }).composite(ims.map((b, i) => ({ input: b, left: i * tw, top: 0 }))).jpeg().toFile(outDir + '/peek-' + id + '.jpg');
}
module.exports = { peek };
