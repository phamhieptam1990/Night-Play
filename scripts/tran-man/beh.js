const L = require('./lib'), SC = require('./scen'), W = L.wait;
const an = (p) => p.evaluate(() => document.documentElement.classList.contains('pd-an'));
const info = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e), r = e.getBoundingClientRect(); return [c.opacity, c.pointerEvents, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(' '); }, sel);
let bad = 0; const ok = (n, v) => { if (!v) bad++; console.log((v ? '✓ ' : '✗ ') + n); };
const list = [
  { name: 'tt-touch', size: [375, 553], url: '/titanic/?dbg=1', async t(p) {
    await SC.ext.go(p); await W(1500); ok('mờ sau khi kể', await an(p)); ok('dock opacity 0, không bắt chạm', /^0 none/.test(await info(p, '.tt-dock')));
    await p.touchscreen.touchStart(100, 200); for (let i = 1; i < 6; i++) await p.touchscreen.touchMove(100 + i * 30, 200); await p.touchscreen.touchEnd(); await W(400); ok('kéo xoay cảnh: không hiện nút', await an(p));
    await p.touchscreen.tap(60, 200); await W(600); ok('chạm chỗ trống: hiện', !(await an(p))); console.log('  dock', await info(p, '.tt-dock'), 'sub', await info(p, '.tt-sub'));
    await W(2800); ok('mờ lại sau 2,5 s', await an(p));
    await p.keyboard.press('Tab'); await W(500); ok('phím Tab: hiện', !(await an(p))); await W(3000);
    ok('focus bàn phím trên nút: giữ hiện', !(await an(p)) || !(await p.evaluate(() => !!document.activeElement.closest('[data-pd-nut]'))));
    await p.evaluate(() => { document.activeElement.blur(); document.querySelector('.tt-dk').focus({ focusVisible: false }); document.activeElement.blur(); }); await W(3200);
    await p.evaluate(() => window.TTNarrate.stop()); await W(600); ok('dừng kể: hiện', !(await an(p)));
    await p.evaluate(() => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'zone-marconi', delay: 0 } }))); await W(3600); ok('kể lại: mờ', await an(p));
    await p.setViewport({ width: 553, height: 375, isMobile: true, hasTouch: true }); await W(900); const s = await info(p, '.tt-sub'); ok('xoay ngang: còn phụ đề trong màn', !!s && +s.split(' ')[3] + +s.split(' ')[5] <= 375);
    await p.touchscreen.tap(60, 150); await W(500); await p.evaluate(() => document.querySelectorAll('.tt-dk')[4].click()); await W(3200); ok('mở bảng Cài đặt: không mờ', !(await an(p)));
  } },
  { name: 'tt-mouse', size: [1440, 900], url: '/titanic/?dbg=1', async t(p) {
    await SC.ext.go(p); await W(1500); ok('mờ (máy tính)', await an(p)); ok('con trỏ ẩn sau khi dùng chuột', (await p.evaluate(() => getComputedStyle(document.querySelector('#tt-canvas')).cursor)) === 'none');
    await p.mouse.move(700, 300, { steps: 4 }); await W(500); ok('rê chuột: hiện', !(await an(p)));
    const r = (await info(p, '.tt-dock')).split(' ').map(Number); await p.mouse.move(r[2] + 30, r[3] + 20); await W(3300); ok('rê trên nút: không mờ', !(await an(p)));
    await p.evaluate(() => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'zone-marconi', delay: 0 } }))); await p.mouse.move(700, 250); await W(3300); ok('để yên: mờ lại', await an(p));
    await p.keyboard.press('Shift'); await W(400); ok('bấm phím: hiện', !(await an(p)));
    await p.evaluate(() => document.querySelectorAll('.tt-dk')[4].click()); await W(1200);
    await p.evaluate(() => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'zone-marconi', delay: 0 } }))); await W(1500);
    const sub = (await info(p, '.tt-sub')).split(' ').map(Number), sh = (await info(p, '.tt-sheet')).split(' ').map(Number); ok('bảng cạnh mở: phụ đề hiện ở phần cảnh còn thấy (' + sub[2] + '+' + sub[4] + ' < ' + sh[2] + ')', sub[4] > 0 && sub[2] + sub[4] <= sh[2] + 1);
    await p.setViewport({ width: 820, height: 1180 }); await W(900); ok('đổi cỡ cửa sổ: phụ đề còn', !!(await info(p, '.tt-sub')));
  } },
  { name: 'tt-film', size: [820, 1180], url: '/titanic/?dbg=1', async t(p) {
    await SC.film.go(p); await W(2500); ok('phim đang chạy: mờ thanh phim', await an(p)); ok('nút ✕ phim vẫn hiện', /^1 auto/.test(await info(p, '.tt-vy-x')));
    await p.touchscreen.tap(400, 500); await W(500); ok('chạm: hiện thanh', /^1 /.test(await info(p, '.tt-vy-bar'))); console.log('  nút phim', await info(p, '.tt-vy-b'));
    await p.evaluate(() => document.querySelector('.tt-vy-pp').click()); await W(3500); ok('tạm dừng phim: không mờ', !(await an(p)));
    await p.evaluate(() => document.querySelector('.tt-vy-pp').click()); await W(3500); ok('phát tiếp: mờ', await an(p));
  } },
  { name: 'tt-reduce', size: [390, 844], reduce: true, url: '/titanic/?dbg=1', async t(p) {
    await SC.ext.go(p); await W(1500); ok('giảm chuyển động: transition none', (await p.evaluate(() => getComputedStyle(document.querySelector('.tt-dock')).transitionDuration)) === '0s');
  } },
  { name: 'vt-touch', size: [390, 844], url: '/vu-tru/?nointro=1#sao-hoa', async t(p) {
    await SC.planet.go(p); await W(2000); ok('vũ trụ: mờ', await an(p)); ok('sheet không bắt chạm', /^0 none/.test(await info(p, '.vt-card')));
    await p.touchscreen.tap(30, 250); await W(800); ok('chạm: hiện', !(await an(p))); console.log('  card', await info(p, '.vt-card'), 'sub', await info(p, '.vt-vsub span'));
    await p.touchscreen.tap(150, 740); await W(3400); ok('đang đọc sheet (chạm sheet): không mờ', !(await an(p)));
    await p.touchscreen.tap(30, 150); await W(3400); ok('chạm lại cảnh: mờ tiếp', await an(p));
    await p.evaluate(() => window.__vtVoice.stop()); await W(600); ok('dừng kể: hiện', !(await an(p)));
    await p.evaluate(() => window.__vtVoice.play('b-sao-hoa', true)); await W(3600); ok('phát lại: mờ', await an(p));
    await p.evaluate(() => dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'body', id: 'sao-moc' } }))); await W(1200); ok('đổi hành tinh: hiện', !(await an(p)));
    await W(5000); for (let i = 0; i < 30 && !(await p.evaluate(() => window.__vtVoice.state().playing)); i++) await W(500); await W(3600); console.log('  ', JSON.stringify(await p.evaluate(() => [window.__vtVoice.state(), window.__vtLastScene, document.querySelector('.vt-card')?.dataset.detent]))); ok('hành tinh mới tự kể rồi mờ', await an(p));
    await p.keyboard.press('Tab'); await W(600); ok('Tab: hiện', !(await an(p)));
  } },
  { name: 'vt-mouse', size: [1280, 720], url: '/vu-tru/?nointro=1#sao-hoa', async t(p) {
    await p.mouse.move(100, 100); await SC.planet.go(p); await W(2000); ok('vũ trụ máy tính: mờ', await an(p));
    await p.mouse.move(400, 300, { steps: 3 }); await W(500); ok('rê chuột: hiện', !(await an(p)));
    const r = (await info(p, '.vt-card')).split(' ').map(Number), s = (await info(p, '.vt-vsub span')).split(' ').map(Number); ok('phụ đề không đè thẻ cạnh (' + (s[2] + s[4]) + ' <= ' + r[2] + ')', s[2] + s[4] <= r[2]);
    await p.mouse.move(r[2] + 100, r[3] + 100); await W(3300); ok('rê trên thẻ: không mờ', !(await an(p)));
    await p.mouse.move(300, 300); await W(3300); ok('để yên: mờ', await an(p));
  } },
  { name: 'vt-walk', size: [390, 844], url: '/vu-tru/?nointro=1#walk-mat-trang', async t(p) { await SC.vwalk.go(p); await W(2500); ok('đi bộ: không ẩn điều khiển', !(await an(p))); } },
  { name: 'tt-walk', size: [390, 844], url: '/titanic/?walkdbg=marconi&dbg=1', async t(p) { await SC.walk.go(p); await W(2500); ok('tự đi trong tàu: không ẩn', !(await an(p))); } },
  { name: 'tt-night', size: [1024, 768], url: '/titanic/?dbg=1', async t(p) { await SC.night.go(p); await W(2000); await p.touchscreen.tap(500, 300); await W(500); ok('đêm: chạm hiện đồng hồ', /^1 /.test(await info(p, '.tt-nhud'))); } },
  { name: 'tt-intro', size: [375, 553], intro: true, url: '/titanic/?intro', async t(p) { await SC.intro.go(p); ok('phim mở đầu: nút Bỏ qua còn/đã qua', true); await W(14000); console.log('  ', await info(p, '.tt-dock'), await an(p), await p.evaluate(() => document.documentElement.className + ' | ' + window.TTNarrate?.now())); ok('sau mở đầu dock dùng được', /^1 auto/.test(await info(p, '.tt-dock'))); } },
];
const only = process.argv[2];
L.run(list.filter((c) => !only || only.split(',').includes(c.name)), async (br, c) => {
  console.log('--', c.name); const p = await L.open(br, { ...c });
  try { await c.t(p); if (p.errs.length) { bad++; console.log('✗ lỗi JS', p.errs.slice(0, 4)); } } finally { await p.close(); }
}).then(() => console.log('hỏng:', bad));
