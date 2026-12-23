#!/usr/bin/env node
// Kiểm tour theo vai: (1) dữ liệu roles.json (khu có thật, nguồn, vi/en, lời kể + mp3), (2) e2e đi hết 5 lộ trình bằng giao diện thật.
//   NODE_PATH=<puppeteer-core> node scripts/titanic/check-roles.js [base=http://localhost:3411] [--data] [--shots=<thư mục>]
const fs = require('fs'), path = require('path'), SITE = path.join(__dirname, '..', '..', 'landing', 'titanic');
const A = process.argv.slice(2), BASE = A.find((a) => /^http/.test(a)) || 'http://localhost:3411', SH = (A.find((a) => a.startsWith('--shots=')) || '').slice(8);
const J = (f) => JSON.parse(fs.readFileSync(path.join(SITE, 'data', f), 'utf8')), bad = [];
const roles = J('roles.json'), zones = new Set(J('zones.json').zones.map((z) => z.id)), srcs = new Set(roles.sources.map((s) => s.id));
const nar = { vi: new Map(J('narration-vi.json').items.map((i) => [i.id, i])), en: new Map(J('narration-en.json').items.map((i) => [i.id, i])) };
for (const r of roles.roles) {
  if (!r.name.vi || !r.name.en || !r.who.vi || !r.who.en) bad.push(r.id + ': thiếu tên/mô tả vi/en');
  if (r.stops.length < 8 || r.stops.length > 12) bad.push(r.id + ': ' + r.stops.length + ' điểm (cần 8-12)');
  if (!r.stops[r.night]) bad.push(r.id + ': night sai');
  for (const s of r.stops.concat([r.end])) {
    const id = s.voice; for (const l of ['vi', 'en']) { const it = nar[l].get(id); if (!it || !it.text) bad.push(id + ' thiếu lời kể ' + l); else if (!A.includes('--nomp3') && !fs.existsSync(path.join(SITE, it.file))) bad.push(id + ' thiếu mp3 ' + l); }
    if (s.zone && !zones.has(s.zone)) bad.push(id + ': khu không có ' + s.zone);
    if (!s.src?.length || s.src.some((x) => !srcs.has(x))) bad.push(id + ': nguồn sai');
    const f = s.fact || s.detail; if (!f?.vi || !f?.en) bad.push(id + ': thiếu thẻ sự thật vi/en');
  }
}
console.log('dữ liệu vai:', bad.length ? bad.join('\n  ') : '✓ đạt (' + roles.roles.length + ' vai, ' + roles.roles.reduce((n, r) => n + r.stops.length, 0) + ' điểm)');
if (bad.length || A.includes('--data')) process.exit(bad.length ? 1 : 0);
(async () => {
  const pp = require('puppeteer-core'), exe = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const br = await pp.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const errs = [];
  const only = (A.find((a) => a.startsWith('--role=')) || '').slice(7);
  for (const [ri, r] of roles.roles.entries()) {
    if (only && r.id !== only) continue; const pg = await br.newPage(); await pg.setViewport({ width: 390, height: 664, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    pg.on('pageerror', (e) => errs.push(r.id + ' pageerror ' + e.message)); pg.on('console', (m) => { if (m.type() === 'error') errs.push(r.id + ' console ' + m.text().slice(0, 120)); });
    await pg.evaluateOnNewDocument(() => { try { localStorage.setItem('tt-set', JSON.stringify({ ob: true, theme: 'dark', audio: false })); sessionStorage.setItem('tt-intro-seen', '1'); } catch (e) { /* */ } });
    await pg.goto(BASE + '/titanic/?nointro&roles=all', { waitUntil: 'domcontentloaded' }); await pg.waitForSelector('html.tt-ready', { timeout: 60000 }); await new Promise((x) => setTimeout(x, 2500));
    await pg.evaluate(() => document.querySelector('.tt-hubfab').click()); await pg.waitForSelector('.tt-hrow'); await new Promise((x) => setTimeout(x, 600));
    await pg.evaluate(() => { [...document.querySelectorAll('.tt-hrow')].find((b) => /role|vai|Choose|Chọn một vai/i.test(b.textContent) && /Chọn một vai|Choose a role/.test(b.textContent)).click(); });
    await pg.waitForSelector('.tt-role .tt-hrow'); await new Promise((x) => setTimeout(x, 500));
    if (SH && ri === 0) await pg.screenshot({ path: path.join(SH, 'pick.png') });
    await pg.evaluate((i) => { document.querySelectorAll('.tt-role .tt-group .tt-hrow, .tt-role .tt-hrow')[i]; const rows = [...document.querySelectorAll('.tt-role .tt-hrow')]; rows[rows.length - 5 + i].click(); }, ri);
    let n = 0, ok = true;
    for (; n < r.stops.length; n++) {
      await pg.waitForSelector('.tt-role-go', { timeout: 8000 }); await new Promise((x) => setTimeout(x, 400));
      if (SH && ri === 0 && n === 2) await pg.screenshot({ path: path.join(SH, 'stop.png') });
      const same = n > 0 && r.stops[n - 1].zone === r.stops[n].zone;   // cùng khu liền kề: không có tt:zone, chỉ phát lời kể
      const z = same ? r.stops[n].zone : await pg.evaluate(() => new Promise((res) => { const f = (e) => { if (e.detail?.id) { removeEventListener('tt:zone', f); res(e.detail.id); } }; addEventListener('tt:zone', f); document.querySelector('.tt-role-go').click(); setTimeout(() => res(null), 90000); }));
      if (same) await pg.evaluate(() => document.querySelector('.tt-role-go').click());
      if (z !== r.stops[n].zone) { errs.push(r.id + ' điểm ' + (n + 1) + ' tới ' + z + ' thay vì ' + r.stops[n].zone); console.log(errs[errs.length - 1]); ok = false; break; }
      await new Promise((x) => setTimeout(x, 900));
      const chip = await pg.evaluate(() => document.querySelector('.tt-rolechip')?.textContent || '');
      if (!chip.includes((n + 1) + '/') && n + 1 < r.stops.length) errs.push(r.id + ' chip sai: ' + chip);
      if (n + 1 < r.stops.length || true) { await pg.evaluate(() => { document.querySelector('.tt-rolechip').click(); }); await new Promise((x) => setTimeout(x, 700)); }
    }
    if (ok) { await pg.waitForSelector('.tt-role-big', { timeout: 8000 }).catch(() => { errs.push(r.id + ' không ra màn kết thúc'); }); if (SH && (ri === 0 || ri === 2)) await pg.screenshot({ path: path.join(SH, 'end-' + r.id + '.png') }); }
    console.log(r.id, ok ? '✓ ' + n + '/' + r.stops.length + ' điểm' : '✗'); await pg.close();
  }
  await br.close(); console.log(errs.length ? 'LỖI:\n  ' + errs.join('\n  ') : '✓ 5 lộ trình không kẹt, console sạch'); process.exit(errs.length ? 1 : 0);
})();
