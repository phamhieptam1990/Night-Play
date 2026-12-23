// Quay cảnh THẬT từ /vu-tru bằng Chrome + GPU (Metal): thời gian ảo (rAF + performance.now do ta bước từng khung) nên mọi khung đều đủ, không giật.
// Dùng như thư viện: shoot(browser, scene, {w,h,fps,dir,base}) -> ghi dir/f0000.jpg…; scene = {hash,q,dur,setup,fn} (xem scenes.js)
const path = require('path'), fs = require('fs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const VIRT = () => {   // chạy trước mọi script của trang: bộ vẽ do ta điều khiển
  const realRaf = window.requestAnimationFrame.bind(window), realNow = performance.now.bind(performance), q = new Map(); let n = 0, off = 0, manual = false, vnow = 0;
  window.requestAnimationFrame = (cb) => { if (!manual) return realRaf(cb); q.set(++n, cb); return n; };
  window.cancelAnimationFrame = (id) => { q.delete(id); };
  performance.now = () => (manual ? vnow : realNow() - off);
  window.__vm = { manual: () => manual, go(t0) { vnow = performance.now(); manual = true; return vnow; },
    step(ms) { vnow += ms; const cbs = [...q.values()]; q.clear(); cbs.forEach((cb) => cb(vnow)); return vnow; } };
};
const HIDE = 'body > *:not(:has(#vt-canvas)):not(canvas){visibility:hidden!important} *{cursor:none!important}';
async function open(br, w, h, hash, q, dpr, mobile) {
  const pg = await br.newPage(); await pg.setViewport({ width: w, height: h, deviceScaleFactor: dpr || 1, isMobile: !!mobile, hasTouch: !!mobile });
  await pg.evaluateOnNewDocument(VIRT);
  await pg.evaluateOnNewDocument(() => { try { localStorage.setItem('vt-set', JSON.stringify({ lang: 'vi', theme: 'dark', sound: false })); localStorage.setItem('vt-intro-seen', '1'); } catch (e) {} });
  pg.on('pageerror', (e) => console.log('  [lỗi trang]', e.message.slice(0, 120)));
  await pg.goto('http://localhost:3411/vu-tru/?q=high' + (q || '') + hash, { waitUntil: 'load' });
  return pg;
}
async function shoot(br, sc, o) {
  const { w, h, fps = 30, dir } = o, pg = await open(br, w, h, sc.hash, sc.q, sc.dpr || o.dpr, sc.mobile); fs.mkdirSync(dir, { recursive: true });
  await pg.addStyleTag({ content: (sc.keepUi ? '*{cursor:none!important}' : HIDE) + (sc.css || '') });
  await wait(sc.boot || 9000);
  if (sc.setup) { await sc.setup(pg, { w, h }); }
  await pg.evaluate(() => { __vm.go(); });
  await pg.evaluate(new Function('w', 'h', 'return (async()=>{' + (sc.init || '') + '})()'), w, h);
  for (let i = 0; i < 8; i++) { await pg.evaluate(() => __vm.step(33.333)); }   // khởi động vài khung rồi mới quay
  const n = Math.round(sc.dur * fps), fnSrc = sc.fn;
  await pg.evaluate(new Function('src', 'window.__fn = new Function("u","t","i","w","h", src);'), fnSrc);
  for (let i = 0; i < n; i++) {
    if (sc.pre) await sc.pre(pg, i, n);
    await pg.evaluate((i, n, fps, w, h) => { __fn(i / (n - 1), i / fps, i, w, h); __vm.step(1000 / fps); }, i, n, fps, w, h);
    if (!o.pick || o.pick.includes(i)) await pg.screenshot({ path: path.join(dir, 'f' + String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    if (i % 30 === 0) process.stdout.write('.');
  }
  if (sc.post) await sc.post(pg); console.log(' ' + sc.id + ' ' + n + ' khung'); await pg.close();
}
module.exports = { shoot, open, wait };
