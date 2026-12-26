// Tìm con vật bị run/giật ở 4 khu động vật: đồng hồ giả đều 60 khung/giây, không vẽ, đo (1) máy quay so với chủ thể, (2) vị trí/góc thân,
// (3) đỉnh qua xương trong hệ thân, (4) lắc cứng cả thân khi mô hình không có clip, cùng chỗ nối vòng clip.
// node scripts/khampha/check-rung.js [--khu=bau-troi,long-dat] [--che-do=canh,phim] [--ids=a,b] [--goc=<thư mục landing khác>] [--out=tệp.json]
// Chuyển động bằng shader (vỗ cánh, uốn thân) CPU không thấy: xem ảnh. Cần NODE_PATH=<thư mục có puppeteer-core>.
const P = require('puppeteer-core'), http = require('http'), fs = require('fs'), path = require('path');
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const LANDING = path.join(__dirname, '../../landing'), ROOT = path.resolve(arg('goc', LANDING));
const AREAS = arg('khu', 'bau-troi,long-dat,rung-xanh,dai-duong').split(','), MODES = arg('che-do', 'canh,phim').split(','), ONLY = arg('ids', '').split(',').filter(Boolean);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
// móc chỉ dành cho script kiểm, chèn lúc phục vụ tệp (không sửa mã trang)
const PATCH = {
  'kham-pha/engine/fauna/kp-gltf.js': [['a.play();', 'a.play(); gltf.scene.userData.kpAnim = { mixer, action: a, scene: gltf.scene };']],
  'kham-pha/engine/cine/kp-cine.js': [['get model() {', 'get subject() { return subject; }, get model() {']],
  'kham-pha/engine/cine/kp-cine-subject.js': [['react, root, points, mates,', 'parts, react, root, points, mates,']],
  'long-dat/js/ld-crowd.js': [['count: () => list.length,', 'count: () => list.length, list: () => list,']],
  'dai-duong/js/dd-crowd.js': [['count: () => actors', 'list: () => actors, count: () => actors']]
};
const server = http.createServer((q, r) => {
  const rel = decodeURIComponent(q.url.split('?')[0]).replace(/^\//, '');
  if (/cdn\.json$/.test(rel)) { r.writeHead(200); return r.end('{}'); }
  let f = path.join(ROOT, rel);
  if (!fs.existsSync(f)) f = path.join(LANDING, rel);
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  if (!PATCH[rel]) return fs.createReadStream(f).pipe(r);
  let body = fs.readFileSync(f, 'utf8');
  for (const [a, b] of PATCH[rel]) { if (!body.includes(a)) console.log('CẢNH BÁO: không chèn được móc vào', rel); body = body.replace(a, b); }
  r.end(body);
});
const clock = () => {   // requestAnimationFrame + performance.now giả để mỗi bước đúng 1/60 giây; đồng hồ không bao giờ lùi
  const real = performance.now.bind(performance); let q = [], fake = null, lead = 0, auto = null;
  window.requestAnimationFrame = (f) => { q.push(f); return q.length; };
  performance.now = () => fake ?? real() + lead;
  const run = () => { const a = q; q = []; const n = performance.now(); for (const f of a) f(n); };
  auto = setInterval(run, 16);
  window.__step = () => { fake += 1000 / 60; run(); };
  window.__hold = () => { clearInterval(auto); fake = performance.now(); };
  window.__go = () => { if (fake != null) lead = fake - real(); fake = null; clearInterval(auto); auto = setInterval(run, 16); };
};
const HOOK = { 'bau-troi': '__bt', 'long-dat': '__ld', 'rung-xanh': '__rx', 'dai-duong': '__kp' };

// đưa cảnh chung tới loài `id`; trả false nếu khu không thả loài này vào cảnh
async function toScene(page, area, id) {
  return page.evaluate(async (area, id, hook) => {
    window.__go();
    const k = window[hook], s = k.scene, sp = k.species.find((x) => x.id === id);
    const sleep = (t) => new Promise((ok) => setTimeout(ok, t));
    const wait = async (fn, ms = 9000) => { for (let t = 0; t < ms; t += 100) { if (fn()) return true; await sleep(100); } return false; };
    const mid = (r) => (r ? (r.min + r.max) / 2 : 0);
    if (area === 'bau-troi') {
      if (sp.stand) return false;
      s.setNight(sp.active === 'dem'); s.setAllow((x) => x.id === id); const h = Math.round(mid(sp.altitude)); s.setHeight(h); s.snap(h);
      return wait(() => s.crowd.hero()?.sp.id === id);
    }
    if (area === 'long-dat') {
      const z = await import('./js/ld-zones.js'), per = z.yOfP(1);
      s.focus(id); s.snap(sp._yMid / per); s.rebuild(sp._yMid / per);
      return wait(() => { s.rebuild(); return s.crowd.list().some((e) => e.sp.id === id); });
    }
    if (area === 'rung-xanh') {
      s.setNight(sp.active === 'dem'); s.setAllow((x) => x.id === id); s.setHeight(Math.round(mid(sp.height))); s.snap();
      return wait(() => s.crowd.list().some((c) => c.species.id === id));
    }
    const d = Math.round(mid(sp.depth));
    s.setDepth(d, false); await sleep(900);
    for (const sc of s.crowd.scenes(d)) if (sc.includes(id) || sc === id) s.crowd.show(sc);
    if (await wait(() => s.crowd.list().some((a) => a.sp.id === id), 2500)) return true;
    for (const sc of s.crowd.scenes(d)) { s.crowd.show(sc); if (await wait(() => s.crowd.list().some((a) => a.sp.id === id), 1500)) return true; }
    return false;
  }, area, id, HOOK[area]);
}
const measureScene = (page, area, id) => page.evaluate((area, id, hook) => {
  const s = window[hook].scene;
  const targets = () => {
    if (area === 'bau-troi') { const e = s.crowd.hero(); return e ? [{ obj: e.obj, body: e.obj }] : []; }
    if (area === 'long-dat') return s.crowd.list().filter((e) => e.sp.id === id).map((e) => ({ obj: e.obj, body: e.obj }));
    if (area === 'rung-xanh') return s.crowd.list().filter((c) => c.species.id === id).map((c) => ({ obj: c.obj, body: c.model ? c.model.holder : c.obj }));
    return s.crowd.list().filter((a) => a.sp.id === id).map((a) => ({ obj: a.obj, body: a.obj }));
  };
  return window.__rung.measure(targets, 1500, { cam: s.R.camera, scene: s.R.scene });
}, area, id, HOOK[area]);
async function film(page, area, id) {
  await page.evaluate((id) => { window.__go(); window.__cine.open(id); }, id);
  await page.waitForFunction(() => window.__cine.state.ready, { timeout: 40000, polling: 100 });
  const has = await page.evaluate(() => window.__cine.state.mode === '3d');
  if (!has) return null;
  return page.evaluate(async (hook) => {
    const s = window[hook].scene, sub = window.__cine.subject;
    let scene = sub.root; while (scene.parent) scene = scene.parent;
    const targets = () => [{ obj: sub.root, body: sub.parts[0].body }];
    return window.__rung.measure(targets, 2400, { cam: s.R.camera, scene, screen: true, shot: () => window.__cine.state.shot });
  }, HOOK[area]);
}

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const port = server.address().port, result = [];
  const browser = await P.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new',
    args: ['--use-angle=metal', '--mute-audio'], protocolTimeout: 600000 });
  try {
    for (const area of AREAS) {
      const all = JSON.parse(fs.readFileSync(path.join(LANDING, area, 'data/species.json'), 'utf8')).species;
      const page = await browser.newPage(), errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
      await page.evaluateOnNewDocument(clock);
      for (const mode of MODES) {
        await page.goto(`http://127.0.0.1:${port}/${area}/?debug=1&night=0`, { waitUntil: 'load' });
        await page.waitForFunction((h) => window.__cine && window[h]?.scene, { timeout: 60000, polling: 100 }, HOOK[area]);
        await page.addScriptTag({ path: path.join(__dirname, 'rung-trang.js') });
        await page.evaluate((h) => window[h].scene.R.setRender(() => {}), HOOK[area]);
        for (const sp of all) {
          if (ONLY.length ? !ONLY.includes(sp.id) : !(sp.model || (area === 'dai-duong' && sp.has3d))) continue;
          const row = { khu: area, cheDo: mode, id: sp.id };
          try {
            if (mode === 'canh') { if (await toScene(page, area, sp.id)) Object.assign(row, await measureScene(page, area, sp.id)); else row.bo = 'không có trong cảnh chung'; }
            else {
              const r = await film(page, area, sp.id); if (r) Object.assign(row, r); else row.bo = 'phim ảnh / không có 3D';
              await page.evaluate(() => { window.__go(); window.__cine.close(); });
              await page.evaluate((h) => window[h].scene.R.setRender(() => {}), HOOK[area]);
            }
          } catch (e) { row.loi = e.message.slice(0, 160); }
          result.push(row);
          const v = (k) => `${k} ${row[k].n}/${row[k].max}`;
          console.log(area, mode, sp.id, row.bo || row.loi || `${row.hong.length ? 'RUN ' + row.hong.join(',') : 'ổn'} | ${['may', 'than', 'goc', 'xuong'].map(v).join(' ')} lắc ${row.lac}`
            + (row.noi ? ` nối ${row.noi.lech}/${row.noi.buoc} ${row.noi.ten}` : ''));
          if (arg('out')) fs.writeFileSync(arg('out'), JSON.stringify(result, null, 1));
        }
      }
      if (errors.length) console.log(area, 'LỖI JS:', [...new Set(errors)].slice(0, 5));
      await page.close();
    }
  } finally { await browser.close(); server.close(); }
  for (const area of AREAS) for (const mode of MODES) {
    const r = result.filter((x) => x.khu === area && x.cheDo === mode && x.hong), bad = r.filter((x) => x.hong.length);
    if (r.length) console.log(`TỔNG ${area} ${mode}: ${bad.length}/${r.length} loài còn run`);
  }
  process.exitCode = result.some((x) => x.loi || x.hong?.length) ? 1 : 0;
})();
