/* rb-bld-ui.js - mục "Bịt mắt" trong tab Học: danh sách 8 bài + 3 màn luyện (bắn chữ, ghi nhớ, bịt mắt đầy đủ). Mở bằng nút phân đoạn thứ 3 của rb-lessons.js.
 * Mỗi màn dùng chung sân khấu rb-bld-stage.js (khối 3D full + bảng dưới) và lớp hiển thị rb-bld-view.js (chữ Speffz trên nhãn dán, khối xám).
 * API: mount(pane) -> { refresh() }; RB.bldUI = { open(kind, id) } để mở trực tiếp ('lesson', id) | 'shot' | 'memo' | 'bld'. */
import { createStage } from './rb-bld-stage.js';
import { createView } from './rb-bld-view.js';
import { createLessons, LESSONS } from './rb-bld-lessons.js';
import { createTrainer } from './rb-bld-trainer.js';
import { createMemo } from './rb-bld-memo.js';
import { store, fmt } from './rb-bld-store.js';

const tr = (vi, en) => (window.RB.i18n && window.RB.i18n.lang === 'en' ? en : vi);
const pick = (p) => tr(p[0], p[1]);
const R = 18, C = 2 * Math.PI * R, CHEV = '<path d="M9 5l7 7-7 7"/>', CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
const ICON = {
  eye: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.6"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/>',
  loop: '<path d="M7 7h9a4 4 0 010 8H8M7 7l3-3M7 7l3 3M17 17H8"/>', bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/>', corner: '<path d="M5 5h6v6H5zM13 13h6v6h-6z"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', brain: '<path d="M9 5a3 3 0 00-3 3 3 3 0 00-1 5 3 3 0 004 3.5V5zM15 5a3 3 0 013 3 3 3 0 011 5 3 3 0 01-4 3.5V5z"/>',
  half: '<path d="M4 12a8 8 0 0116 0M4 12h16"/>', aa: '<path d="M3 18l5-12 5 12M5 14h6M15 18v-6a3 3 0 016 0v6M15 15h6"/>',
    mem: '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 9h6M9 13h4"/>',
  blind: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6zM4 20L20 4"/>'
};
const ring = (ic, f) => '<svg class="rb-ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="rg-t" cx="22" cy="22" r="' + R + '"/><circle class="rg-f" cx="22" cy="22" r="' + R +
  '" stroke-dasharray="' +
  (f * C).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 22 22)"/><g class="rg-i" transform="translate(10 10)">' + (f >= 1 ? CHECK : ICON[ic]) + '</g></svg>';

export function mount(pane) {
  const RB = window.RB;
  if (!(RB.anim && RB.scene && RB.player && RB.tape && RB.bld && RB.bldMem)) { pane.innerHTML = '<p class="rb-bd-tx" style="padding:16px">' + tr('Cần WebGL để học bịt mắt trên khối 3D.',
    'WebGL is needed for blindfold lessons on the 3D cube.') + '</p>'; return { refresh() {} }; }
  const deps = { anim: RB.anim, player: RB.player, tape: RB.tape, input: RB.input, scene: RB.scene };
  const view = createView(RB.scene, RB.anim), stage = createStage(Object.assign({ view }, deps));
  const lessons = createLessons({ stage, view, player: RB.player, tape: RB.tape, anim: RB.anim });
  const trainer = createTrainer({ stage, view, anim: RB.anim, tape: RB.tape }), memo = createMemo({ stage, view, anim: RB.anim, tape: RB.tape });
  pane.classList.add('rb-bld-pane'); const scroll = document.createElement('div'); scroll.className = 'rb-ls-scroll'; pane.appendChild(scroll);

  function row(ic, f, title, sub, a) {
    return '<button type="button" class="rb-ls-row" role="listitem" data-o="' + a + '" aria-label="' + title + (f >= 1 ? tr(', đã làm', ', done') : '') + '">' + ring(ic, f) +
      '<span class="rb-ls-tx"><b>' + title + '</b><small>' + sub + '</small></span><svg class="rb-chev" viewBox="0 0 24 24" aria-hidden="true">' + CHEV + '</svg></button>';
  }
  function refresh() {
    const seen = LESSONS.filter((l) => store.seen('l' + l.id)).length, sh = store.summary('shot'), me = store.summary('memo'), bl = store.summary('bld');
    const stat = (s, k) => (s.n ? (k === 'avg' ? tr('TB ', 'avg ') + fmt(s.avg || 0) : tr('Tốt nhất ', 'Best ') + fmt(s.best || 0)) + ' · ' + s.ok + '/' + s.n : tr('Chưa luyện', 'Not tried yet'));
    scroll.innerHTML = '<div class="rb-al-dt rb-bd-sum"><b>' + tr(seen + '/' + LESSONS.length + ' bài đã xem', seen + '/' + LESSONS.length + ' lessons seen') +
      '</b><span class="rb-al-prog"><i style="width:' +
      Math.round(100 * seen / LESSONS.length) + '%"></i></span></div><p class="rb-bd-tx">' +
      RB.home.note('bld') + '</p><h3 class="rb-bd-gh">' + tr('Bài học', 'Lessons') + '</h3><div class="rb-ls-group" role="list">' +
      LESSONS.map((l) => row(l.icon, store.seen('l' + l.id) ? 1 : 0, pick(l.name), pick(l.short), 'l' + l.id)).join('') + '</div><h3 class="rb-bd-gh">' + tr('Luyện tập', 'Practice') +
      '</h3><div class="rb-ls-group" role="list">' + row('aa', sh.n ? 1 : 0, tr('Luyện bắn chữ', 'Letter shooting'), stat(sh, 'avg'), 'shot') + row('mem', me.n ? 1 : 0, tr('Luyện ghi nhớ',
        'Memory drill'), stat(me, 'best'), 'memo') +
      row('blind', bl.n ? 1 : 0, tr('Bịt mắt đầy đủ', 'Full blindfold'), stat(bl, 'best'), 'bld') + '</div>';
  }
  function open(kind, id) {
    const back = refresh;
    if (kind === 'lesson') lessons.open(id, back); else if (kind === 'shot') trainer.open(back); else memo.open(kind, back);
  }
  scroll.addEventListener('click', (e) => {
    const b = e.target.closest('[data-o]'); if (!b) return; const o = b.dataset.o;
    if (o.charAt(0) === 'l') open('lesson', +o.slice(1)); else open(o);
  });
  addEventListener('rb:lang', refresh); refresh(); RB.bldUI = { open, stage, view, memo };
  return { refresh };
}
