// Chụp ảnh THẬT cho mục "kham-pha-vu-tru" của trang /moi/ (cảnh đang chạy, không màn chờ): landing/moi/img/<id>.webp (<=45KB, 480x624) + og-<id>.png (1200x630, <=120KB).
// Dùng: NODE_PATH=<puppeteer-core> node scripts/vutru/shot-moi.js [id=kham-pha-vu-tru] [hash=#intro]   (cổng http.server tự mở; ép chất lượng cao ?q=high)
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), puppeteer = require('puppeteer-core');
const FONTSTYLE = require('../cozygame/fontface.js');
const root = path.join(__dirname, '..', '..'), out = path.join(root, 'landing', 'moi', 'img'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const id = process.argv[2] || 'kham-pha-vu-tru', hash = process.argv[3] || '#intro', MAX = 45 * 1024, OGMAX = 120 * 1024;
const L = JSON.parse(fs.readFileSync(path.join(root, 'landing', 'moi', 'launches.json'), 'utf8')).find((x) => x.id === id);
if (!L) { console.log('không có mục ' + id + ' trong launches.json'); process.exit(1); }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ogHtml = (title, tag, img) => `<!doctype html><meta charset=utf-8>${FONTSTYLE}<body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;font-family:Inter,sans-serif;color:#fff;background:radial-gradient(900px 500px at 85% 0,rgba(95,243,255,.24),transparent),linear-gradient(180deg,#101a3c,#05060c)">
<div style="position:absolute;left:64px;top:56px;font-size:40px;font-weight:800">Play Hub</div>
<div style="position:absolute;left:64px;top:170px;width:590px"><div style="display:inline-block;padding:8px 18px;border-radius:99px;background:#FFC857;color:#1B1E2F;font:800 26px/1 Inter,sans-serif">Mới</div>
<div style="font:800 ${title.length > 34 ? 46 : title.length > 22 ? 56 : 68}px/1.08 Inter,sans-serif;margin-top:22px">${esc(title)}</div><div style="font-size:27px;line-height:1.35;margin-top:18px;opacity:.9">${esc(tag)}</div></div>
<div style="position:absolute;left:64px;bottom:44px;font-size:30px;font-weight:700;opacity:.95">nightplay.vn/moi/</div>
<div style="position:absolute;right:56px;top:36px;width:436px;height:558px;border-radius:34px;padding:10px;background:linear-gradient(145deg,#d9dbe6,#7b7f94 18%,#2b2e40 45%,#9aa0b8 70%,#3a3d52);transform:rotate(3deg)"><img src="${img}" style="width:100%;height:100%;object-fit:cover;object-position:center;border-radius:26px;display:block"></div>`;
(async () => {
  const PORT = await new Promise((r) => { const t = require('net').createServer().listen(0, () => { const p = t.address().port; t.close(() => r(p)); }); });
  const srv = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: path.join(root, 'landing'), stdio: 'ignore' }); await wait(1200);
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--mute-audio', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--use-angle=swiftshader'] });
  const pg = await br.newPage(); await pg.setViewport({ width: 400, height: 520, deviceScaleFactor: 1.2, isMobile: true, hasTouch: true });
  await pg.evaluateOnNewDocument(() => { try { localStorage.setItem('vt-set', JSON.stringify({ lang: 'vi', theme: 'dark', sound: false })); localStorage.setItem('theme', 'dark'); sessionStorage.setItem('vt-mc-hi', '1'); } catch (e) {} });
  await pg.goto('http://127.0.0.1:' + PORT + '/vu-tru/?nointro=1&q=high' + hash, { waitUntil: 'load' }); await wait(9000);
  await pg.addStyleTag({ content: '.vt-ui2,.vt-mc,.vt-mc-say{display:none!important}' });
  await wait(600);
  let q = 72, buf; do { buf = await pg.screenshot({ type: 'webp', quality: q }); q -= 6; } while (buf.length > MAX && q > 20);
  fs.writeFileSync(path.join(out, id + '.webp'), buf); console.log(id + '.webp', buf.length + ' bytes (q' + (q + 6) + ')'); await pg.close();
  const og = await br.newPage(); await og.setViewport({ width: 1200, height: 630 });
  await og.setContent(ogHtml(L.name.vi, L.tagline.vi, 'data:image/webp;base64,' + Buffer.from(buf).toString('base64')), { waitUntil: 'load' }); await wait(600);
  let b = await og.screenshot({ type: 'png' }); await og.close();
  try { const sharp = require(path.join(root, 'node_modules', 'sharp')); for (const c of [192, 128, 96, 64, 48]) { b = await sharp(b).png({ palette: true, colours: c, dither: 0.6, effort: 8 }).toBuffer(); if (b.length <= OGMAX) break; } } catch (e) { console.log('không có sharp'); }
  fs.writeFileSync(path.join(out, 'og-' + id + '.png'), b); console.log('og-' + id + '.png', b.length + ' bytes' + (b.length > OGMAX ? ' ✗ >120KB' : ''));
  await br.close(); srv.kill();
})();
