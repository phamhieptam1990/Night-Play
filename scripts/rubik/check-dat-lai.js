// Kiểm "Đặt lại mặc định" + công tắc "Khối tự xoay khi chờ": NODE_PATH=<puppeteer-core> BASE=http://localhost:8131 node scripts/rubik/check-dat-lai.js
// Phần tĩnh tự báo lỗi khi có khoá cài đặt mới chưa nằm trong RB.DEFAULTS (KEYS / LOCAL).
const pp = require('puppeteer-core'), fs = require('fs'), path = require('path');
const T = require('./phim-bai-hoc-tools.js');
const { sleep, errs, ok, launchOpts, open, idle, lesson, closeLesson } = T;
const JS = path.join(__dirname, '../../landing/rubik/js');
const NOT_SETTING = ['visits', 'lang'];   // bộ đếm lượt vào; ngôn ngữ cố ý giữ nguyên
const KEEP_LOCAL = ['rb-set', 'rb-alg-open', 'rb-solve-hint', 'rb-alg-fav', 'rb-recent-algs', 'rb-practice-v1'];   // không phải cài đặt: kho chung, nhóm đang mở, đã xem gợi ý, yêu thích, gần đây

function statics() {
  const d = fs.readFileSync(path.join(JS, 'rb-defaults.js'), 'utf8'), list = (n) => (new RegExp('const ' + n + ' = \\[([^\\]]*)\\]').exec(d)[1].match(/'([^']+)'/g) || []).map((x) => x.slice(1, -1));
  const KEYS = list('KEYS'), LOCAL = list('LOCAL'), found = {}, local = {};
  fs.readdirSync(JS).filter((f) => /^rb-.*\.js$/.test(f)).forEach((f) => {
    const s = fs.readFileSync(path.join(JS, f), 'utf8');
    const re = [/RB\.set\.(?:get|set)\('([^']+)'/g];
    if (/from '\.\/rb-set\.js'/.test(s)) re.push(/(?<![.\w])(?:get|set|save|pref)\('([^']+)'/g);
    re.forEach((r) => { for (const m of s.matchAll(r)) found[m[1]] = f; });
    for (const m of s.matchAll(/localStorage\.(?:get|set)Item\('([^']+)'/g)) local[m[1]] = f;
  });
  Object.keys(found).forEach((k) => ok(KEYS.includes(k) || NOT_SETTING.includes(k), 'khoá cài đặt "' + k + '" (' + found[k] + ') chưa có trong DEFAULTS.KEYS'));
  Object.keys(local).forEach((k) => ok(LOCAL.includes(k) || KEEP_LOCAL.includes(k), 'khoá localStorage "' + k + '" (' + local[k] + ') chưa phân loại (DEFAULTS.LOCAL hoặc danh sách giữ)'));
}
const yaw = (pg) => pg.evaluate(() => RB.scene.view.yaw);
async function still(pg, tag) { await idle(pg); const a = await yaw(pg); await sleep(1500); const b = await yaw(pg); ok(Math.abs(a - b) < 1e-6,
  tag + ': khối vẫn tự xoay (' + a.toFixed(3) + ' -> ' + b.toFixed(3) + ')'); }
async function spins(pg, tag, want) { await idle(pg); const a = await yaw(pg); await sleep(2500); const b = await yaw(pg); ok((Math.abs(a - b) > 1e-4) === want, tag + ': xoay nền ' + (want ?
  'phải chạy' : 'phải đứng')); }

async function spin(br) {
  const pg = await br.newPage(); await pg.setViewport({ width: 414, height: 896 });   // không giả lập giảm chuyển động
  pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await pg.evaluateOnNewDocument(() => { if (!sessionStorage.s) { sessionStorage.s = 1; localStorage.clear(); localStorage.setItem('rb-coach', '1'); } });
  await pg.setBypassServiceWorker(true); await T.load(pg, T.BASE + '/rubik/'); await sleep(5000);
  await still(pg, 'mở trang');
  await lesson(pg, 9, true); await closeLesson(pg); await pg.evaluate(() => RB.ui.select('choi')); await sleep(500); await still(pg, 'thoát bài học');
  await pg.evaluate(() => { RB.ui.select('hoc'); RB.lessons.view('algs'); }); await sleep(900);
  await pg.evaluate(() => { if (!document.querySelector('.rb-al-main[data-id]')) document.querySelector('.rb-al-hd').click(); document.querySelector('.rb-al-main[data-id]').click(); });
  await sleep(1500); await pg.evaluate(() => document.querySelector('#rb-alg-x').click()); await sleep(600); await pg.evaluate(() => RB.ui.select('choi')); await sleep(500); await still(pg,
    'đóng công thức');
  await pg.evaluate(() => { RB.set.set('sound', false); RB.set.set('color', 'chuan'); }); await still(pg, 'đổi cài đặt');
  await pg.evaluate(() => RB.set.set('spin', true)); await spins(pg, 'bật công tắc, khối đã giải', true);
  await pg.evaluate(() => RB.anim.move('R', { source: 'user' })); await sleep(900); await spins(pg, 'đang chơi dở', false);
  await pg.evaluate(() => { RB.anim.move("R'", { source: 'user' }); }); await sleep(900); await pg.evaluate(() => RB.controls.reset()); await pg.evaluate(() => RB.set.set('sound', true));
    await spins(pg, 'đổi cài đặt khác không làm quay lại', false);
  await pg.close();
}
const CHANGED = {   // khoá rb-set -> giá trị khác mặc định
  color: 'chuan', cubeKind: 'white', cubeRound: 'high', cubeGap: 'mid', tape: { preset: 'tiktok' }, xrayStyle: 'frame', xrayAlways: false, sound: false, vol: 0.3, glass: false, haptic: false,
    fx: false,
  cine: false, reduce: true, sens: 1.7, 'kp-lefty': true, 'kp-size': 'L', 'kp-lesson': false, 'kb-map': 'cstimer', size: 4, themeMode: 'light', fs: '4', gyro: false, hold: 'RF', keycolor: 'one',
    spin: true,
  ctl: 'keys', voice: false, quality: 2, qAuto: 2, 'install-off': true, colorPrev: 'tuoi'
};
const LOCALS = { theme: 'light', 'rb-fs': '4', 'rb-insp': '0', 'rb:help-mode': 'opt', 'rb-cb': '1' };
const PROGRESS = { 'rb-lessons-v1': '{"1":2}', 'rb-times': '[{"t":1234,"s":"R U","p":0,"d":1}]', 'rb-cross': '{"n":3,"opt":1,"best":1}', 'rb-alg-fav': '["sune"]', 'rb-recs': '[]',
  'rb-daily': '{"2026-12-01":{"st":"done"}}' };

async function reset(br, lang, inProgress) {
  const tag = lang + (inProgress ? ' dở' : ' sạch'), pg = await open(br, { h: 896, lang });
  const keys = await pg.evaluate(() => RB.DEFAULTS.KEYS), miss = keys.filter((k) => !(k in CHANGED)); ok(!miss.length, 'bài kiểm chưa đổi khoá: ' + miss);
  await pg.evaluate((c, l, p) => {
    Object.entries(c).filter((e) => e[0] !== 'size' && e[0] !== 'hold').forEach(([k, v]) => RB.set.set(k, v)); Object.entries(l).concat(Object.entries(p)).forEach(([k,
      v]) => localStorage.setItem(k, v));
    RB.set.set('size', c.size); RB.set.set('hold', c.hold);
  }, CHANGED, LOCALS, PROGRESS);
  await sleep(600); await idle(pg);
  if (inProgress) { await pg.evaluate(() => { RB.anim.move('x', { source: 'user' }); RB.anim.move('R', { source: 'user' }); RB.anim.move('U', { source: 'user' }); }); await sleep(900);
    await idle(pg); }
  await pg.evaluate(() => RB.ui.select('cai')); await sleep(400);
  await pg.evaluate(() => { document.querySelector('.rbst-reset').click(); document.querySelector('[data-a="ok"]').click(); }); await sleep(900); await idle(pg);
  const r = await pg.evaluate(() => ({ set: JSON.parse(localStorage.getItem('rb-set')) || {}, ls: Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])),
    values: RB.DEFAULTS.values,
    lang: RB.i18n.lang, dim: RB.dim.get(), faces: RB.anim.faces(), solved: RB.dim.eng().isSolved(RB.anim.getState()), hist: RB.controls.history().length, fs: document.documentElement.dataset.rbFs,
    colour: RB.themes.get(), face: RB.home.FACES, voice: RB.voice ? RB.voice.isOn() : true }));
  Object.keys(CHANGED).forEach((k) => {
    if (k === 'size' && inProgress) return;
    const v = r.set[k], d = r.values[k];
    ok(v === undefined || JSON.stringify(v) === JSON.stringify(d), tag + ': ' + k + ' = ' + JSON.stringify(v) + ' chưa về mặc định');
  });
  Object.keys(LOCALS).forEach((k) => ok(r.ls[k] === undefined || (k === 'rb-cb' && r.ls[k] === '0'), tag + ': ' + k + ' còn ' + r.ls[k]));
  Object.entries(PROGRESS).forEach(([k, v]) => ok(r.ls[k] !== undefined && (k === 'rb-recs' || r.ls[k] === v), tag + ': mất tiến độ ' + k));
  ok(r.lang === lang, tag + ': ngôn ngữ đổi thành ' + r.lang); ok(r.fs === '2' && r.face === 'DLFURB' && r.voice, tag + ': áp ngay (cỡ chữ ' + r.fs + ', hướng ' + r.face + ')');
  ok(r.faces === 'DLFURB', tag + ': khối chưa xoay về hướng chuẩn ' + r.faces);
  if (inProgress) ok(r.dim === 4 && !r.solved && r.hist >= 3, tag + ': mất khối đang chơi dở ' + [r.dim, r.solved, r.hist]); else ok(r.dim === 3, tag + ': cỡ khối ' + r.dim);
  await pg.close();
}
(async () => {
  statics();
  const br = await pp.launch(launchOpts);
  try { await spin(br); await reset(br, 'vi', false); await reset(br, 'en', true); } catch (e) { errs.push('CRASH ' + e.stack.split('\n').slice(0, 4).join(' | ')); } finally { await br.close(); }
  if (errs.length) { console.log([...new Set(errs)].slice(0, 40).join('\n')); process.exit(1); }
  console.log('✓ check-dat-lai đạt');
})();
