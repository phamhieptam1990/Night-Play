#!/usr/bin/env node
// Đi tay mọi khu nội thất: vào từng khu (?walkdbg=<id>), (1) điểm xuất phát phải đứng được, (2) đẩy cần tiến 3 s + quay 4 hướng phải di chuyển ≥ 0,5 m (không kẹt tường),
// (3) loang lưới 0,25 m từ chỗ đứng: vùng tới được ≥ 4 m² (trừ khu nhỏ hơn 4 m² như tổ chim) và ≥ 50% diện tích đứng được (không bị khối vật chặn cô lập). In khu kẹt; thoát mã 1 nếu có.
//   NODE_PATH=<puppeteer-core> node scripts/titanic/walk-all.js [base=http://localhost:3411] [--only=<id>]
const A = process.argv.slice(2), BASE = A.find((a) => /^http/.test(a)) || 'http://localhost:3411', ONLY = (A.find((a) => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const fs = require('fs'), path = require('path'), zones = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'landing', 'titanic', 'data', 'zones.json'), 'utf8')).zones.map((z) => z.id);
(async () => {
  const pp = require('puppeteer-core'), br = await pp.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const stuck = [], errs = []; let n = 0;
  for (const id of zones) {
    if (ONLY.length && !ONLY.includes(id)) continue; n++;
    const pg = await br.newPage(); await pg.setViewport({ width: 390, height: 664, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    pg.on('pageerror', (e) => errs.push(id + ' ' + e.message));
    await pg.evaluateOnNewDocument(() => { try { localStorage.setItem('tt-set', JSON.stringify({ ob: true, audio: false })); sessionStorage.setItem('tt-intro-seen', '1'); } catch (e) { /* */ } });
    let r;
    try {
      await pg.goto(BASE + '/titanic/?walkdbg=' + id + '&nointro&dbg&q=off', { waitUntil: 'domcontentloaded' });
      await pg.waitForFunction(() => window.__tt?.nav?.walk?.on(), { timeout: 40000 }); await new Promise((x) => setTimeout(x, 1200));
      r = await pg.evaluate(async () => {
        const w = window.__tt.nav.walk, S = w.state, sl = (ms) => new Promise((x) => setTimeout(x, ms)), out = { rects: S.rects.length };
        out.spawnOk = !S.rects.length || w.fits(S.x, S.z);
        const x0 = S.x, z0 = S.z; let moved = 0;
        for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { S.yaw = yaw; const a = { x: S.x, z: S.z }; w.axis(0, 1); await sl(1500); w.axis(0, 0); moved = Math.max(moved, Math.hypot(S.x - a.x, S.z - a.z)); }
        out.moved = +moved.toFixed(2);
        if (S.rects.length) {   // loang lưới
          const R = S.rects, xs = Math.min(...R.map((r) => r.x0)), xe = Math.max(...R.map((r) => r.x1)), zs = Math.min(...R.map((r) => r.z0)), ze = Math.max(...R.map((r) => r.z1)), st = 0.25;
          const nx = Math.ceil((xe - xs) / st), nz = Math.ceil((ze - zs) / st), seen = new Uint8Array(nx * nz); let tot = 0;
          for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if (w.fits(xs + i * st, zs + j * st)) tot++;
          const ci = Math.round((x0 - xs) / st), cj = Math.round((z0 - zs) / st), q = []; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) q.push([ci + a, cj + b]);   // hạt giống 3×3 quanh chỗ đứng (làm tròn lưới có thể lệch 1 ô) let reach = 0;
          let reach = 0; while (q.length) { const [i, j] = q.pop(); if (i < 0 || j < 0 || i >= nx || j >= nz || seen[i * nz + j]) continue; seen[i * nz + j] = 1; if (!w.fits(xs + i * st, zs + j * st)) continue; reach++; q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
          out.areaM2 = +(tot * st * st).toFixed(1); out.reachM2 = +(reach * st * st).toFixed(1);
        }
        return out;
      });
    } catch (e) { r = { error: e.message.slice(0, 80) }; }
    const bad = r.error || !r.spawnOk || r.moved < (r.areaM2 < 4 ? 0.3 : 0.5) || (r.rects && ((r.areaM2 >= 4 && r.reachM2 < 4) || r.reachM2 < 0.5 * r.areaM2));
    if (bad) stuck.push(id + ' ' + JSON.stringify(r));
    await pg.close();
  }
  console.log(`walk-all: ${n} khu, ${stuck.length} kẹt` + (errs.length ? ', ' + errs.length + ' lỗi trang' : '')); stuck.forEach((s) => console.log('  KẸT ' + s)); errs.slice(0, 5).forEach((e) => console.log('  ERR ' + e));
  await br.close(); process.exit(stuck.length ? 1 : 0);
})();
