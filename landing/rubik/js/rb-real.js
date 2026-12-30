/* rb-real.js - "Làm cùng khối thật": quét (hoặc nhập tay) màu khối trên tay -> lật trắng xuống đáy -> từng nước thật lớn, chạm mới qua. Khối trên màn theo đúng hướng cầm.
 * Lạc: quét lại, tính tiếp từ chỗ đang đứng. Không dùng micro. Giữ màn hình sáng (Wake Lock) nếu máy hỗ trợ. Dở dang lưu 'rb-real' = { held, i }.
 * Cắm vào rb-lesson-run.js như bốn nhịp: createReal(sh) -> { active, start(L, opts), exit, commit, act, hint, restart, tape, afterDemo, info }.
 * opts = { scanned: chuỗi 54 ô (hệ chuẩn) | undefined, onManual(letters|null) }. */
import { setMood, cheer } from './rb-mascot.js';
import { describe } from './rb-tape.js';
import { createMoveArrow } from './rb-move-arrow.js';
import { tr } from './rb-lesson-run.js';

const KEY = 'rb-real';
const load = () => { try { const r = JSON.parse(localStorage.getItem(KEY)); return r && typeof r.held === 'string' && r.held.length === 54 ? r : null; } catch (e) { return null; } };
const store = (r) => { try { if (r) localStorage.setItem(KEY, JSON.stringify(r)); else localStorage.removeItem(KEY); } catch (e) { /* bỏ qua */ } };

export function createReal(sh) {
  const RB = window.RB, P = RB.realPlan, arrow = createMoveArrow(sh.scene);
  let L = null, o = null, view = '', held = '', list = [], i = 0, token = 0, lock = null, lastTap = 0, flipT = 0, scanned = '';
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../css/rb-real.css', import.meta.url).href; document.head.appendChild(css);
  const box = document.createElement('div'); box.className = 'rb-rm'; box.hidden = true; sh.sheet.peek.appendChild(box);
  const say = (t, mood) => { sh.say(t); setMood(sh.mascot, mood || 'idle'); };
  const btn = (a, text, cls) => '<button type="button" class="rb-rm-b' + (cls ? ' ' + cls : '') + '" data-a="' + a + '">' + text + '</button>';
  const eyebrow = (t) => { sh.eyebrow.innerHTML = '<span></span>'; sh.eyebrow.firstChild.textContent = t || tr('Khối thật', 'Real cube'); };

  async function awake() {
    try { if (navigator.wakeLock && !lock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } }
    catch (e) { lock = null; }
    if (!L && lock) asleep();
  }
  function asleep() { const l = lock; lock = null; if (l) l.release().catch(() => {}); }
  document.addEventListener('visibilitychange', () => { if (L && !document.hidden && (view === 'do' || view === 'flip')) awake(); });

  function show(html) { box.innerHTML = html; box.hidden = false; sh.sheet.peek.dataset.real = view; sh.sheet.publish(); }
  function clean() { clearTimeout(flipT); arrow.hide(); }

  function menu(msg) {
    view = 'start'; clean(); asleep(); const r = load(); eyebrow(''); sh.setWon(false);
    say(msg || tr('Cầm khối thật trên tay. Quét sáu mặt để mình dìu từng nước.', 'Hold your real cube. Scan all six faces and I’ll guide every move.'), msg ? 'think' : 'happy');
    const scan = btn('scan', r ? tr('Quét khối khác', 'Scan another') : tr('Quét camera', 'Scan with camera'), r ? 'alt' : '');
    show('<div class="rb-rm-bar col">' + (r ? btn('resume', tr('Làm tiếp khối đang dở', 'Carry on with my cube')) : '') + scan + btn('manual', tr('Nhập tay', 'Enter by hand'), 'alt') + '</div>');
  }
  function scan() {
    if (!RB.scan || !RB.scan.supported()) { menu(tr('Máy này không mở được camera. Nhập màu bằng tay nhé.', 'No camera here. Enter the colours by hand.')); return; }
    const my = token;
    RB.scan.open({
      onResult(letters) { if (my === token && L) got(letters); },
      onManual() { if (my === token && L) o.onManual(null); }
    });
  }
  function got(letters) {
    const v = RB.validate(letters);
    if (!v.ok || RB.lbl.stage(P.held(letters)) < 0) {   // quét sai màu: cho sửa tay, giữ màu đã quét
      view = 'bad'; eyebrow(''); say(tr('Màu quét chưa khớp.', 'Some scanned colours don’t fit.') + (v.message && !(RB.i18n && RB.i18n.lang === 'en') ? ' ' + v.message : ''), 'think');
      scanned = letters; show('<div class="rb-rm-bar col">' + btn('scan', tr('Quét lại', 'Scan again')) + btn('fix', tr('Sửa tay', 'Fix by hand'), 'alt') + '</div>'); return;
    }
    if (RB.state.isSolved(letters)) { menu(tr('Khối này đã giải rồi. Xáo lên rồi quét nhé.', 'This cube is already solved. Scramble it and scan again.')); return; }
    scanned = letters; flip();
  }
  async function flip() {   // hình hướng dẫn lật: khối trên màn đứng như lúc quét rồi tự lật nửa vòng quanh trục trước-sau
    const my = token; view = 'flip'; clean(); eyebrow(tr('Lật khối', 'Flip the cube')); awake();
    say(tr('Lật khối: trắng xuống đáy, xanh lá vẫn trước mặt.', 'Flip the cube: white to the bottom, green still facing you.'));
    show('<p class="rb-rm-note">' + tr('Nửa vòng như xoay vô lăng. Xong: <b>vàng ở trên</b>, <b>xanh lá trước mặt</b>.',
      'Half a turn, like a steering wheel. Then: <b>yellow on top</b>, <b>green facing you</b>.') + '</p>' +
      '<div class="rb-rm-bar">' + btn('again', tr('Xem lại', 'Replay'), 'alt') + btn('go', tr('Đã lật', 'Flipped') + ' ›') + '</div>');
    await sh.resetTo(scanned); if (my !== token || view !== 'flip') return;
    flipT = setTimeout(() => { if (my === token && view === 'flip') sh.anim.move(P.FLIP, { speed: 0.45, noHistory: true, source: 'lesson' }); }, 800);
  }
  function begin(h, at) {
    const pl = P.plan(h); if (!pl) { menu(tr('Màu quét chưa khớp.', 'Some scanned colours don’t fit.')); return; }
    held = h; list = pl; i = Math.min(at || 0, list.length); store({ held, i }); run();
  }
  async function run() {
    const my = token; view = 'do'; clean(); awake();
    await sh.resetTo(P.after(held, list, i)); if (my !== token) return;
    if (i >= list.length) { finish(); return; }
    show('<button type="button" class="rb-rm-mv" data-a="next"><b></b><span></span></button><div class="rb-rm-bar">' + btn('prev', '‹ ' + tr('Lùi', 'Back'), 'alt') +
      btn('next', tr('Xong', 'Done') + ' ›') + '<button type="button" class="rb-rm-cam" data-a="lost" aria-label="' + tr('Khối chưa giống hình? Quét lại', 'Doesn’t match? Scan again') +
      '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3"/></svg></button></div>' +
      btn('lost', tr('Khối chưa giống hình? Quét lại', 'Doesn’t match? Scan again'), 'link'));
    say(tr('Làm trên khối của bạn, xong thì chạm Xong.', 'Turn your cube, then tap Done.')); draw();
  }
  function draw() {
    const x = list[i], nm = RB.lbl.names[x.k - 1], mv = box.querySelector('.rb-rm-mv'); if (!mv) return;
    mv.querySelector('b').textContent = x.m; mv.querySelector('span').textContent = describe(x.m);
    mv.setAttribute('aria-label', x.m + ': ' + describe(x.m) + '. ' + tr('Chạm khi làm xong', 'Tap when done'));
    eyebrow(tr('Nước ', 'Move ') + (i + 1) + '/' + list.length + ' · ' + tr(nm.vi, nm.en));
    let a = i, b = i; while (a > 0 && list[a - 1].k === x.k) a--; while (b < list.length && list[b].k === x.k) b++;
    sh.scroll.setSequence(list.slice(a, b).map((y) => y.m)); sh.scroll.setCurrent(i - a - 1); sh.scroll.onJump(() => {});
    arrow.show(x.m); box.querySelector('[data-a="prev"]').disabled = i === 0;
  }
  async function step(d) {
    if (view !== 'do' || sh.anim.isBusy() || performance.now() - lastTap < 250) return;
    if (d < 0 ? i === 0 : i >= list.length) return;
    lastTap = performance.now(); const my = token, was = list[d > 0 ? i : i - 1];
    const m = d > 0 ? was.m : RB.notation.invert([was.m])[0];
    arrow.hide(); i += d; store({ held, i });
    await sh.anim.move(m, { speed: 1.3, noHistory: true, source: 'lesson' }); if (my !== token || view !== 'do') return;
    if (i >= list.length) { finish(); return; }
    draw(); sh.say('');   // qua nước đầu thì bỏ lời dặn, nhường chỗ cho khối
    const k = list[i].k;
    if (d > 0 && k > was.k) {
      const n = RB.lbl.names[k - 1]; cheer(sh.mascot, 1500);
      say(tr('Xong tầng ' + was.k + '! Tiếp: ' + n.vi + '.', 'Floor ' + was.k + ' done! Next: ' + n.en + '.'), 'happy');
    }
  }
  function finish() {
    view = 'done'; clean(); asleep(); store(null); eyebrow(''); sh.setWon(true); sh.celebrate(); cheer(sh.mascot, 4000); if (RB.fx) RB.fx.confetti();
    sh.scroll.setPlaceholder(tr('Khối thật', 'Real cube'));
    say(tr('Xong rồi! Khối thật của bạn đã giải. Tuyệt vời!', 'Done! Your real cube is solved. Amazing!'), 'happy');
    show('<div class="rb-rm-bar">' + btn('menu', tr('Khối khác', 'Another cube'), 'alt') + btn('close', tr('Về trang Học', 'Back to Learn')) + '</div>');
  }
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!L || !b) return; const a = b.dataset.a;
    if (a === 'next') step(1); else if (a === 'prev') step(-1); else if (a === 'scan' || a === 'lost') scan(); else if (a === 'manual') o.onManual(null);
    else if (a === 'fix') o.onManual(scanned); else if (a === 'again') flip(); else if (a === 'menu') menu(); else if (a === 'close') sh.exit();
    else if (a === 'resume') { const r = load(); if (r) begin(r.held, r.i); }
    else if (a === 'go' && view === 'flip') { if (!sh.anim.isBusy()) begin(P.held(scanned), 0); }
  });
  addEventListener('rb:lang', () => { if (L && view === 'do') run(); });
  return {
    active: () => !!L, commit() {}, hint() {}, restart() {}, tape() {}, afterDemo() {}, act() {},
    start(l, opts) {
      L = l; o = opts; token++; if (sh.input.setEnabled) sh.input.setEnabled(false);
      sh.setMode('real'); sh.ctl.hidden = true; sh.act.hidden = true; sh.tools.closeKeys(); sh.tools.setLesson(null); sh.hl.clear();
      sh.scroll.setPlaceholder(tr('Khối thật', 'Real cube')); sh.sheet.publish();
      if (o.scanned) got(o.scanned); else menu();
    },
    exit() {
      token++; L = null; view = ''; clean(); asleep(); box.hidden = true; box.innerHTML = ''; delete sh.sheet.peek.dataset.real; sh.act.hidden = false;
      if (RB.scan) RB.scan.close(); if (sh.input.setEnabled) sh.input.setEnabled(true);
    },
    info: () => (L ? { view, i, n: list.length, move: view === 'do' && list[i] ? list[i].m : null, held, scanned, wake: !!lock } : null)
  };
}
