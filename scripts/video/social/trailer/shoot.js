// Quay cảnh THẬT từ một trang của app (tham số `site`) bằng Chrome + GPU (Metal): thời gian ảo (rAF + performance.now do ta bước từng khung) nên mọi khung đều đủ, không giật.
// Dùng như thư viện: shoot(browser, scene, {w,h,fps,dir,site}) -> ghi dir/f0000.jpg…; scene = {hash,q,dur,setup,fn} (xem scenes.js)
// site = { url:(sc)=>địa chỉ trang, storage:{khoá:chuỗi} hoặc (sc)=>{...} ghi vào localStorage trước khi chạy, hide:CSS ẩn UI, ready:(pg)=>chờ thêm }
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
// sc.inset (0..1, tuỳ chọn): chừa dải trên cao inset*h để đặt chữ (khung quay thấp hơn, dải trên là màu nền tối).
// sc.vw (số hoặc (w,h)=>số, tuỳ chọn): quay ở khung CSS hẹp vw (vd 390 = điện thoại) rồi phóng DPR để ảnh vẫn đủ w x h; không có thì như cũ.
const insOf = (sc, w, h) => (typeof sc.inset === 'function' ? sc.inset(w, h) : sc.inset || 0);
const vpOf = (sc, w, h0, dpr) => { const h = Math.round(h0 * (1 - insOf(sc, w, h0))), vw = typeof sc.vw === 'function' ? sc.vw(w, h) : sc.vw; return vw ? { width: vw, height: Math.round(h * vw / w), deviceScaleFactor: w / vw } : { width: w, height: h, deviceScaleFactor: dpr || 1 }; };
async function open(br, w, h, site, sc, dpr, mobile) {
  const pg = await br.newPage(); await pg.setViewport({ ...vpOf(sc, w, h, dpr), isMobile: !!mobile, hasTouch: !!mobile });
  await pg.evaluateOnNewDocument(VIRT);
  await pg.evaluateOnNewDocument((st) => { try { Object.keys(st).forEach((k) => localStorage.setItem(k, st[k])); } catch (e) {} }, typeof site.storage === 'function' ? site.storage(sc) : (site.storage || {}));
  pg.on('pageerror', (e) => console.log('  [lỗi trang]', e.message.slice(0, 120)));
  if (site.prepare) await site.prepare(pg);   // tuỳ chọn: chặn request để phục vụ app thật (host.js)
  await pg.goto(site.url(sc), { waitUntil: 'load' });
  return pg;
}
async function shoot(br, sc, o) {
  if (sc.script) return shootLive(br, sc, o);   // cảnh DOM chạy thời gian thực (record.js)
  const { w, h, fps = 30, dir, site } = o, pg = await open(br, w, h, site, sc, sc.dpr || o.dpr, sc.mobile); fs.mkdirSync(dir, { recursive: true });
  await pg.addStyleTag({ content: (sc.keepUi ? '*{cursor:none!important}' : site.hide || '*{cursor:none!important}') + (sc.css || '') });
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
async function shootLive(br, sc, o) {
  const { Driver } = require('./record.js'), { w, h, dir, site } = o, dpr = sc.dpr || o.dpr || 1, vp = vpOf(sc, w, h, dpr), pg = await open(br, w, h, site, sc, dpr, sc.mobile !== false);
  await pg.addStyleTag({ content: '*{cursor:none!important}' + (sc.css || '') }); await wait(sc.boot || 2500);
  const d = new Driver(pg, vp.width, sc); await d.prep(); if (sc.setup) await sc.setup(d);
  await d.start(w); await sc.script(d); await d.stop(); fs.mkdirSync(dir, { recursive: true });
  d.save(dir, w, h, Math.round(sc.dur * 30), insOf(sc, w, h)); console.log(' ' + sc.id + ' ' + Math.round(sc.dur * 30) + ' khung (thời gian thực)'); await pg.close();
}
module.exports = { shoot, open, wait };
