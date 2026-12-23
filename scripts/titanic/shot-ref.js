// Chụp 3D đúng góc ảnh chuẩn rồi ghép cạnh ảnh 1912 -> docs/titanic-ref/cmp/<zone>.jpg (trái: ảnh chuẩn "1912", phải: "3D").
// Dùng: NODE_PATH=<puppeteer-core> [BASE=http://localhost:3411] [ANGLES=file.json] [ONLY=zone,zone] node scripts/titanic/shot-ref.js [--hq]
//   Đọc docs/titanic-ref/angles.json: [{zone, ref, view, fov, key[], cam:"x,y,z,yaw,pitch[,fov]"}]; mục có cam mới được chụp.
//   cam: toạ độ tàu (x dọc tàu, y = cao mắt, z ngang), yaw/pitch độ (yaw 0 = nhìn về mũi +x, 90 = +z).
//   --probe <zone>: lưới 6 góc (4 ngang + nhìn xuống + nhìn lên) từ điểm vào khu, in toạ độ lên ảnh -> docs/titanic-ref/cmp/probe-<zone>.jpg
//     (dò cam: lấy toạ độ in trên ảnh, chỉnh x,y,z,yaw rồi ghi vào angles.json). PROBE_AT="x,y,z" để thăm dò từ điểm khác.
//   Trang: ?walkdbg=<zone>&refshot=1 (ẩn HUD); camera đổi bằng window.__ttRef.set(...) (tt-refcam.js).
const puppeteer = require('puppeteer-core'), fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..', '..', 'docs', 'titanic-ref'), base = process.env.BASE || 'http://localhost:3411', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const hq = process.argv.includes('--hq'), pi = process.argv.indexOf('--probe'), probe = pi > 0 ? process.argv[pi + 1] : null;
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'];
async function open(br, zone, w, h) {
  const p = await br.newPage(); await p.setViewport({ width: w, height: h });
  await p.evaluateOnNewDocument(() => { localStorage.setItem('tt-set', JSON.stringify({ theme: 'dark', fs: 1, lang: 'vi', tod: 'day', sound: false })); localStorage.setItem('tt-voyage-seen', '1'); });
  await p.goto(`${base}/titanic/?walkdbg=${zone}&refshot=1${hq ? '&q=high' : ''}`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__ttRef && window.__ttRef.cam, { timeout: 90000 }); await wait(hq ? 9000 : 5000); return p;
}
const aim = async (p, cam) => { await p.evaluate((c) => window.__ttRef.set(c), cam); await wait(hq ? 2500 : 1500); return p.screenshot({ type: 'png' }); };
async function stitch(p, parts, W, H, labels) {                                    // ghép ngang các ảnh (data URL) trong canvas của trang
  return p.evaluate(async (parts, W, H, labels) => {
    const c = document.createElement('canvas'); c.width = W * parts.length; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < parts.length; i++) {
      const im = new Image(); im.src = parts[i]; await im.decode(); const r = Math.min(W / im.width, H / im.height), w = im.width * r, h = im.height * r;
      g.drawImage(im, i * W + (W - w) / 2, (H - h) / 2, w, h); g.font = 'bold 22px Helvetica,Arial'; const t = labels[i], tw = g.measureText(t).width;
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(i * W + 8, 8, tw + 16, 34); g.fillStyle = '#fff'; g.fillText(t, i * W + 16, 33);
    }
    return c.toDataURL('image/jpeg', 0.9);
  }, parts, W, H, labels);
}
const save = (f, url) => { fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); console.log('→', path.relative(process.cwd(), f)); };
(async () => {
  fs.mkdirSync(path.join(D, 'cmp'), { recursive: true });
  const br = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ARGS });
  if (probe) {
    const p = await open(br, probe, 640, 400), at = process.env.PROBE_AT;
    const pos = at ? at.split(',').map(Number) : await p.evaluate(() => { const c = window.__ttRef.cam; return [c.position.x, c.position.y, c.position.z]; });
    const views = [[0, 0], [90, 0], [180, 0], [270, 0], [0, -55], [0, 50]], parts = [], labels = [];
    for (const [yaw, pitch] of views) { const cam = [...pos.map((v) => +v.toFixed(2)), yaw, pitch].join(','); parts.push('data:image/png;base64,' + (await aim(p, cam)).toString('base64')); labels.push(cam); }
    const rows = [0, 3].map((i) => stitch(p, parts.slice(i, i + 3), 640, 400, labels.slice(i, i + 3)));
    const a = await rows[0], b = await rows[1];
    save(path.join(D, 'cmp', `probe-${probe}.jpg`), await p.evaluate(async (a, b) => { const c = document.createElement('canvas'); c.width = 1920; c.height = 800; const g = c.getContext('2d'); for (const [u, y] of [[a, 0], [b, 400]]) { const im = new Image(); im.src = u; await im.decode(); g.drawImage(im, 0, y); } return c.toDataURL('image/jpeg', 0.9); }, a, b));
    await br.close(); return;
  }
  const list = JSON.parse(fs.readFileSync(process.env.ANGLES || path.join(D, 'angles.json'), 'utf8')), only = process.env.ONLY ? process.env.ONLY.split(',') : null;
  for (const a of list) {
    if (!a.cam && !a.orbit) continue; if (only && !only.includes(a.zone)) continue;
    const ref = path.join(D, a.ref || a.zone + '.jpg'); if (!fs.existsSync(ref)) { console.log('thiếu ảnh chuẩn', ref); continue; }
    const rb = fs.readFileSync(ref), rurl = 'data:image/jpeg;base64,' + rb.toString('base64');
    const p0 = await br.newPage(); const dim = await (async () => { await p0.setContent('<body></body>'); return p0.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); return [i.width, i.height]; }, rurl); })(); await p0.close();
    const H = 720, W = Math.round(H * dim[0] / dim[1]);
    if (a.orbit) {                                                                  // cảnh NGOÀI tàu: camera quanh tàu, preset ?cam=side|bow|stern|low (tt-cam.js)
      const p = await br.newPage(); await p.setViewport({ width: W, height: H });
      await p.evaluateOnNewDocument(() => { localStorage.setItem('tt-set', JSON.stringify({ theme: 'dark', fs: 1, lang: 'vi', tod: 'day', sound: false })); localStorage.setItem('tt-voyage-seen', '1'); });
      await p.goto(`${base}/titanic/?cam=${a.orbit}&nointro&q=high`, { waitUntil: 'load' }); await wait(hq ? 14000 : 8000);
      await p.addStyleTag({ content: '.tt-ui,.tt-load,.tt-narr,.tt-hud,.tt-skip,.tt-toast{visibility:hidden!important}' }); await wait(500);
      const png = await p.screenshot({ type: 'png' });
      save(path.join(D, 'cmp', a.zone + '.jpg'), await stitch(p, [rurl, 'data:image/png;base64,' + png.toString('base64')], W, H, ['1912', '3D'])); await p.close(); continue;
    }
    const p = await open(br, a.zone, W, H);
    const cam = a.cam.split(',').length >= 6 ? a.cam : a.cam + ',' + (a.fov || 72), png = await aim(p, cam);
    save(path.join(D, 'cmp', a.zone + '.jpg'), await stitch(p, [rurl, 'data:image/png;base64,' + png.toString('base64')], W, H, ['1912', '3D']));
    await p.close();
  }
  await br.close();
})().catch((e) => { console.error(e); process.exit(1); });
