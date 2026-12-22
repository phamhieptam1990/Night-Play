/* rb-bld-lessons.js - chạy một bài học bịt mắt trên khối 3D: từng bước ngắn (chữ Speffz trên nhãn dán, tô sáng mảnh, demo tự chạy bằng RB.player).
 * API: createLessons({stage, view, player, tape, anim}) -> { open(id, onDone) , current() }. Dữ liệu ở rb-bld-lessons-data.js; đã xem lưu bằng rb-bld-store. */
import { LESSONS } from './rb-bld-lessons-data.js';
import { store } from './rb-bld-store.js';

const tr = (vi, en) => (window.RB.i18n && window.RB.i18n.lang === 'en' ? en : vi);
const pick = (p) => (Array.isArray(p) ? tr(p[0], p[1]) : p);
const ic = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
const I = { prev: '<path d="M15 5l-7 7 7 7"/>', play: '<path d="M7 5.5v13a.5.5 0 00.8.4l10-6.5a.5.5 0 000-.8l-10-6.5a.5.5 0 00-.8.4z" fill="currentColor"/>',
  aa: '<path d="M3 18l5-12 5 12M5 14h6M15 18v-6a3 3 0 016 0v6M15 15h6"/>', next: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>' };
const MODES = ['EC', 'E', 'C', ''], MODE_LB = [['Cả hai', 'Both'], ['Cạnh', 'Edges'], ['Góc', 'Corners'], ['Tắt', 'Off']];

export function createLessons({ stage, view, player, tape, anim }) {
  const RB = window.RB, ctx = { S: RB.state, N: RB.notation, B: RB.bld, M: RB.bldMem };
  let lesson = null, steps = [], i = 0, mode = 0, token = 0;
  const q = (s) => stage.panel.querySelector(s);

  function chips(kind) {
    const keys = 'ABCDEFGHIJKLMNOPQRSTUVWX'.split('').slice(kind === 'w1' ? 0 : 12, kind === 'w1' ? 12 : 24);
    return '<ul class="rb-bd-chips">' + keys.map((k) => '<li><b>' + k + '</b><span>' + ctx.M.WORD[k] + '</span></li>').join('') + '</ul>';
  }
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // [[U' F U]] trong lời giải thích = chip ký hiệu không ngắt dòng, chạm để chạy trên khối
  const rich = (t) => esc(t).replace(/\[\[(.+?)\]\]/g, (m, q) => '<button type="button" class="rb-bd-chip" data-seq="' + q + '" aria-label="' + tr('Chạy ', 'Play ') + q + '">' + q + '</button>');
  function render() {
    const s = steps[i], last = i === steps.length - 1, name = pick(lesson.name), dots = steps.map((x, k) => '<i' + (k === i ? ' class="on"' : '') + '></i>').join('');
    const seg = MODES.map((m, k) => '<button type="button" role="tab" data-m="' + k + '" aria-selected="' + (k === mode) + '">' + pick(MODE_LB[k]) + '</button>').join('');
    stage.panel.setAttribute('aria-label', name);
    stage.panel.innerHTML = '<div class="rb-bd-top"><b>' + tr('Bài ', 'Lesson ') + (lesson.id + 1) + ' · ' + name + '</b></div>' +
      '<p class="rb-bd-tx" aria-live="polite">' + rich(pick(s.t)) + '</p>' + (s.chips ? chips(s.chips) : '') + '<div class="rb-bd-row">' +
      (s.demo ? '<button class="rb-bd-cap" data-a="demo" type="button">' + ic(I.play) + '<span>' + pick(s.demo.label) + '</span></button>' : '') +
      '<div class="rb-seg rb-bd-seg" role="tablist" aria-label="' + tr('Chữ Speffz trên khối', 'Speffz letters on the cube') + '">' + seg + '</div></div>' +
      '<div class="rb-bd-nav"><button class="rb-bd-back" data-a="prev" type="button"' + (i ? '' : ' disabled') + ' aria-label="' + tr('Bước trước', 'Previous step') + '">' + ic(I.prev) +
      '<span>' + tr('Trước', 'Back') + '</span></button><span class="rb-bd-dots" role="img" aria-label="' + (i + 1) + '/' + steps.length + '">' + dots + '</span>' +
      '<button class="rb-bd-next" data-a="next" type="button"><span>' + (last ? tr('Xong', 'Done') : tr('Tiếp', 'Next')) + '</span>' + ic(last ? I.ok : I.next) + '</button></div>';
    stage.publish();
  }
  async function show() {
    const my = ++token, s = steps[i]; if (player.isActive()) player.close();
    mode = Math.max(0, MODES.indexOf(s.v.letters || '')); if (!s.v.letters) mode = 3;
    view.set({ letters: s.v.letters || '', focus: s.v.focus || null, gray: false });
    render(); tape.setPlaceholder(s.demo ? tr('Bấm "' + pick(s.demo.label) + '"', 'Tap "' + pick(s.demo.label) + '"') : pick(lesson.name));
    await stage.reset(s.st || ctx.S.SOLVED); if (my !== token) return; view.refresh();
  }
  async function demo(seq) {
    const s = steps[i]; const sq = typeof seq === 'string' ? seq : s.demo && s.demo.seq; if (!sq) return; const my = ++token; if (player.isActive()) player.close();
    await stage.reset(s.st || ctx.S.SOLVED); if (my !== token) return; view.refresh(); player.load(sq, { autoplay: true });
  }
  const act = {
    prev: () => { if (i > 0) { i--; show(); } },
    next: () => { if (i < steps.length - 1) { i++; show(); } else { store.markSeen('l' + lesson.id); stage.leave(); } },
    demo: () => demo(), setMode: (k) => { mode = k; view.letters(MODES[mode]); render(); }
  };
  stage.panel.addEventListener('click', (e) => {
    const ch = lesson && e.target.closest('[data-seq]'), sg = lesson && e.target.closest('[data-m]');
    if (ch) { demo(ch.dataset.seq); return; } if (sg) { act.setMode(+sg.dataset.m); return; }
    const b = lesson && e.target.closest('[data-a]'); if (b && !b.disabled && act[b.dataset.a]) act[b.dataset.a](); });
  addEventListener('rb:lang', () => { if (lesson && stage.isOpen()) show(); });
  return {
    current: () => lesson,
    open(id, cb) {
      lesson = LESSONS[id]; steps = lesson.steps(ctx); i = 0;
      stage.enter(() => { lesson = null; token++; if (cb) cb(); }); stage.lock(true); show();
    }
  };
}
export { LESSONS };
