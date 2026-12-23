// Luồng quét camera trong Chrome thật bằng camera GIẢ (canvas.captureStream): quét 6 mặt -> lưới -> Giải -> khối về xong.
// Thêm --n=2|4|5 để quét khối N×N (tự bấm Giải sau 6 mặt, chờ bộ giải worker).
// NODE_PATH=<puppeteer-core> BASE=http://localhost:3000 node scripts/rubik/check-scan-flow.js <thư-mục-ảnh> [--w=375 --h=553 --cond=dark --mirror=1 --theme=dark --mobile=1]
const pp = require('puppeteer-core'), path = require('path'), fs = require('fs');
const root = path.join(__dirname, '../../landing/rubik/js/'), S = require(root + 'rb-state.js'), SC = require(root + 'rb-scan-color.js'), NXN = require(root + 'rb-nxn.js'), SX = require(root + 'rb-scan-nxn.js');
const BASE = process.env.BASE || 'http://localhost:3000', CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = process.argv[2] || '.', arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '=' + d).split('=')[1];
const NSZ = +arg('n', 3), W = +arg('w', 375), H = +arg('h', 553), cond = arg('cond', 'normal'), mirror = arg('mirror', '0') === '1', theme = arg('theme', 'dark'), mobile = arg('mobile', W < 700 ? '1' : '0') === '1';
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), errs = [], ok = (c, m) => { if (!c) errs.push('FAIL ' + m); };
const BASEC = { U: [235, 235, 230], D: [240, 210, 30], F: [0, 155, 72], B: [0, 70, 173], R: [185, 18, 32], L: [255, 100, 0] };
const L = cond === 'dark' ? { tint: [1, 0.88, 0.62], gain: 0.5 } : { tint: [1, 1, 1], gain: 1 };
const E = NSZ === 3 ? S : NXN.make(NSZ), st = NSZ === 3 ? S.applySeq(S.SOLVED, S.scramble(25).join(' ')) : E.applySeq(E.SOLVED, E.scramble().join(' '));
const imgs = 'FRBLUD'.split('').map((f) => (NSZ === 3 ? SC.cellIndexMap(f) : SX.cellMap(NSZ, f)).map((k) => BASEC[st[k]].map((v, c) => Math.round(v * L.tint[c] * L.gain))));
(async () => {
  const br = await pp.launch({ executablePath: CHROME, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const pg = await br.newPage(); await pg.setViewport({ width: W, height: H, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
  pg.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text()); }); pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.evaluateOnNewDocument(() => { window.EventSource = function () { this.close = () => {}; }; });   // chặn tự tải lại của máy chủ dev
  await pg.evaluateOnNewDocument((t, imgs, mirror, size, NS) => {
    if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1'); localStorage.setItem('theme', t); localStorage.setItem('rb-set', JSON.stringify({ size: NS })); }
    window.__cur = null;
    navigator.mediaDevices.getUserMedia = async () => {
      const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'); let n = 0;
      setInterval(() => {
        n++; g.fillStyle = '#6b6a66'; g.fillRect(0, 0, 640, 480);
        if (window.__cur !== null) {
          const s = 480 * size, x0 = 320 - s / 2, y0 = 240 - s / 2, im = imgs[window.__cur];
          g.fillStyle = '#0c0c0c'; g.fillRect(x0 - 6, y0 - 6, s + 12, s + 12);
          const cs = s / NS, gp = cs * 0.06;
          for (let i = 0; i < NS; i++) for (let j = 0; j < NS; j++) {
            const p = im[i * NS + j], jit = (Math.sin(n * 7 + i * 3 + j) * 3) | 0;
            g.fillStyle = 'rgb(' + p.map((v) => Math.max(0, Math.min(255, v + jit))).join(',') + ')'; g.fillRect(x0 + j * cs + gp, y0 + i * cs + gp, cs - 2 * gp, cs - 2 * gp);
          }
        }
      }, 50);
      const s = c.captureStream(15), tr = s.getVideoTracks()[0];
      tr.getSettings = () => ({ facingMode: mirror ? 'user' : 'environment', deviceId: 'cam1', width: 640, height: 480 });
      return s;
    };
  }, theme, imgs, mirror, mobile ? 0.42 : 0.58, NSZ);
  await pg.goto(BASE + '/rubik/', { waitUntil: 'load' }); await sleep(5000);
  await pg.waitForSelector('#rb-tab-giai', { timeout: 30000 }); await pg.click('#rb-tab-giai'); await sleep(400);
  const tag = `n${NSZ}-${theme}-${W}x${H}-${cond}${mirror ? '-mirror' : ''}`;
  await pg.screenshot({ path: path.join(out, 'scan-0-giai-' + tag + '.png') });
  if (NSZ === 3) { await pg.click('#rbs-manual'); await sleep(300); } await pg.screenshot({ path: path.join(out, 'scan-0b-nhaptay-' + tag + '.png') });
  await pg.click('#rbs-cam'); await pg.waitForFunction(() => { const v = document.querySelector('#rbsc-video'); return v && v.videoWidth > 0; }, { timeout: 20000 }); await sleep(600);
  ok(await pg.evaluate(() => !!document.querySelector('#rbsc')), 'overlay mở');
  ok(await pg.evaluate(() => document.querySelector('#rbsc-video').style.transform === 'scaleX(-1)') === mirror, 'lật gương hiển thị = ' + mirror);
  ok(await pg.evaluate(() => document.querySelector('#rbsc').getBoundingClientRect().width) > 0, 'overlay có kích thước');
  await sleep(1200);
  ok(await pg.evaluate(() => /1\/6/.test(document.querySelector('#rbsc-step').textContent)), 'tường trống không tự chụp');
  for (let k = 0; k < 6; k++) {
    await pg.evaluate((k) => { window.__cur = k; }, k);
    if (k === 1) { await sleep(450); await pg.screenshot({ path: path.join(out, 'scan-1-quet-' + tag + '.png') }); }
    let t = 0; while (t < 80 && await pg.evaluate((k) => !!document.querySelector('#rbsc') && !new RegExp('Mặt ' + (k + 2) + '/6').test(document.querySelector('#rbsc-step').textContent), k)) { await sleep(150); t++; }
    if (k < 5) ok(await pg.evaluate((k) => document.querySelector('#rbsc-step').textContent.includes('Mặt ' + (k + 2) + '/6'), k), 'tự chụp mặt ' + (k + 1));
    await pg.evaluate(() => { window.__cur = null; }); await sleep(450);
  }
  await sleep(400);
  ok(await pg.evaluate(() => !document.querySelector('#rbsc')), 'overlay đóng sau 6 mặt' + JSON.stringify(await pg.evaluate(() => RB.scan.debug())));
  ok(await pg.evaluate(() => !document.body.classList.contains('rb-scanning')), 'bỏ cờ quét');
  const got = await pg.evaluate(() => RB.solveInput.get()); let bad = 0; for (let i = 0; i < 6 * NSZ * NSZ; i++) if (got[i] !== st[i]) bad++;
  ok(bad === 0, 'lưới = khối quét, ' + bad + ' ô sai');
  await sleep(300); await pg.screenshot({ path: path.join(out, 'scan-2-luoi-' + tag + '.png') });
  if (NSZ === 3) await pg.click('#rbs-go');   // N khác 3: quét xong tự bấm Giải
  let solved = false; for (let i = 0; i < 300 && !solved; i++) {
    await sleep(500);
    solved = NSZ === 3 ? await pg.evaluate(() => { const p = RB.player && RB.player.state(); return !!(p && p.n && p.pos >= p.n && RB.state.isSolved(RB.anim.getState())); })
      : await pg.evaluate((n) => { try { RB.player.setSpeed(4); } catch (e) { /* bỏ qua */ } return document.body.dataset.tab === 'choi' && RB.nxn.make(n).isSolved(RB.anim.getState()) && !RB.anim.isBusy(); }, NSZ);
  }
  ok(solved, 'khối về xong sau Giải'); await pg.screenshot({ path: path.join(out, 'scan-3-xong-' + tag + '.png') });
  const tracks = await pg.evaluate(() => document.querySelector('#rbsc') ? 1 : 0); ok(!tracks, 'không còn overlay');
  await br.close();
  console.log(errs.length ? errs.join('\n') : '✓ luồng quét ' + tag + ' đạt'); process.exit(errs.length ? 1 : 0);
})();
