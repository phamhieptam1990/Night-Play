/* rb-lesson-hl.js - trợ nhìn trong bài học: mảnh đang học đặc, mảnh khác thành kính (rb-lesson-glass.js) + dấu chỉ đường (rb-lesson-marks.js).
 * Mảnh được theo bằng BỘ MÀU (rb-piece.js): xoay thì kính/đặc đi theo mảnh thật, không nhảy khi hết nước. Nghe 'paint' của rb-anim (sau mỗi lần tô lại nhãn).
 * API: createHL(scene, anim) -> { set(spec|'', { state, home, mark, ori }), clear(), refresh() }. spec rỗng = khối bình thường.
 * RB.lessonGlass = { get(), set(bool), active(), info() }: công tắc "khối kính" (RB.set 'glass', mặc định bật). Đang nhìn mặt sau (lật/khung trong suốt) thì tạm trả khối thường. */
import { createGlass } from './rb-lesson-glass.js';
import { createMarks } from './rb-lesson-marks.js';
import { keysFor } from './rb-piece.js';
import { get, set as save } from './rb-set.js';

let shared = null;
function setup(scene, anim) {   // một bộ vẽ chung cho mọi nơi dùng (bài học, tờ Giải giúp): lần set() sau cùng thắng
  if (shared) return shared;
  const glass = createGlass(scene.mats), marks = createMarks(scene.cube);
  scene.cube.group.add(glass.core());
  let focus = null, mark = null, painted = false;
  const enabled = () => !!focus && get('glass', true) !== false && !(window.RB.xray && ['frame', 'flip'].indexOf(window.RB.xray.get()) >= 0) && scene.cube.N === 3;
  function paint() {
    const on = enabled();
    if (!on && !painted) return;
    glass.paint(scene.cube, anim.getState(), focus, on); painted = on;
    if (!on) marks.hide(); else if (!anim.isBusy()) marks.show(anim.getState(), mark); else marks.show(anim.getState(), null);
  }
  const settle = () => { if (enabled()) marks.show(anim.getState(), mark); };
  function refresh() { paint(); settle(); scene.hold(120); scene.frame(); }
  anim.on('paint', paint); anim.on('idle', () => { if (painted) { settle(); scene.frame(); } });
  anim.on('start', () => { if (painted) marks.hideMoving(); });
  const later = () => requestAnimationFrame(() => { glass.rebuild(); if (focus) refresh(); });
  addEventListener('rb:set', later);   // bộ màu, kiểu khối, công tắc kính
  addEventListener('rb:xray', () => { if (focus) refresh(); });
  new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['data-rb-theme'] });
  shared = {
    set(spec, o = {}) {
      const st = o.state || anim.getState();
      focus = keysFor(st, spec, !!o.home); mark = focus && o.mark ? { pieces: o.mark, ori: !!o.ori, noArrow: !!o.noArrow } : null;
      glass.rebuild(); refresh();
    },
    clear() { focus = null; mark = null; refresh(); },
    refresh
  };
  window.RB.lessonGlass = {
    get: () => get('glass', true) !== false, set(v) { save('glass', !!v); refresh(); }, active: () => painted,
    solidPass(fn) {   // vẽ một lượt với khối đặc (ô nhìn phía sau) rồi trả kính
      if (!painted) { fn(); return; }
      const st = anim.getState(); glass.paint(scene.cube, st, focus, false); marks.root.visible = false;
      try { fn(); } finally { glass.paint(scene.cube, st, focus, true); marks.root.visible = true; }
    },
    info: () => Object.assign({ on: painted, keys: focus ? Array.from(focus) : [] }, marks.info())
  };
  return shared;
}

export function createHL(scene, anim) {
  const h = setup(scene, anim); let mine = false;
  return {
    set(spec, o) { mine = !!spec; h.set(spec, o); },
    clear() { if (mine) h.clear(); mine = false; },
    refresh: () => h.refresh()
  };
}
