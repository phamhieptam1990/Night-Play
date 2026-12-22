/* rb-sizes-course.js - nhóm bài "Cỡ khác" (2×2 nhập môn, 4×4/5×5 rút gọn + parity) trong tab Học > Khoá học. Dữ liệu js/data/sizes.json (build-sizes.js).
 * Mỗi bài chạy bằng rb-lesson-run.js (xem -> tới bạn) trên khối đúng cỡ: L.size làm run tự đổi cỡ khi mở và trả về cỡ cũ khi thoát. Tiến độ ở rb-course-store.js.
 * API: createSizes({ run }) -> { ready, units(), name(), hubRow(group, ctx), level(card, group, ctx), openUnit(id, ctx) }; ctx như rb-course.js (onLevel, onBack, refresh, sub). */
import { store } from './rb-course-store.js';
import { ringSvg, chevSvg } from './rb-course-ui.js';
import { tr, pick } from './rb-lesson-run.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function createSizes({ run, canRun }) {
  let D = null;
  const ready = fetch(new URL('data/sizes.json', import.meta.url)).then((r) => r.json()).then((d) => { D = d; }).catch((e) => { console.warn('Không tải được bài cỡ khác', e); });
  const units = () => (D ? D.units : []), done = () => units().filter((u) => store.unit(u.id) === 2).length;
  function hubRow(group, ctx) {
    if (!D) return;
    const n = done(), total = units().length, frac = total ? n / total : 0, box = document.createElement('div'), b = document.createElement('button');
    box.className = 'rb-lv'; b.type = 'button'; b.className = 'rb-ls-row';
    const meta = tr(n + '/' + total + ' bài · ' + Math.round(100 * frac) + '%', n + '/' + total + ' lessons · ' + Math.round(100 * frac) + '%');
    b.setAttribute('aria-label', pick(D.name) + ', ' + meta);
    b.innerHTML = ringSvg('cube', frac, true, n >= total) + '<span class="rb-ls-tx"><b>' + esc(pick(D.name)) + '</b><small>' + esc(pick(D.short)) + '</small><small class="rb-lv-meta">'
      + esc(meta) + '</small></span>' + chevSvg;
    b.addEventListener('click', () => ctx.onLevel('sizes')); box.appendChild(b); group.appendChild(box);
  }
  function open(u, ctx) {
    if (!canRun || !run || run.isActive()) return;
    const p = u.play;
    run.start({ id: 200 + units().indexOf(u), last: true, eyebrow: D.name, name: u.name, short: u.short, body: u.body, alg: p.alg, demo: p.demo,
      setup: p.setup, solution: p.solution, goal: p.goal, focus: p.focus, say: p.say, hint: p.hint, size: u.size },
    { onProgress: (id, k) => { store.setUnit(u.id, k === 'done' ? 2 : 1); }, onExit: ctx.refresh });
  }
  function level(card, group, ctx) {
    group.className = 'rb-ls-group'; group.setAttribute('role', 'list'); group.innerHTML = ''; card.hidden = false;
    const n = done(), total = units().length, next = units().find((u) => store.unit(u.id) !== 2);
    card.innerHTML = '<button type="button" class="rb-lv-back">‹ ' + tr('Khoá học', 'Course') + '</button><div class="rb-al-dt"><b>' + tr(n + '/' + total + ' bài đã xong', n + '/' + total
      + ' lessons done') + '</b><span class="rb-al-prog"><i style="width:' + Math.round(100 * n / (total || 1)) + '%"></i></span></div>'
      + (next ? '<button type="button" class="rb-al-go">' + (n ? tr('Tiếp tục', 'Continue') : tr('Bắt đầu', 'Start')) + '</button>' : '');
    card.querySelector('.rb-lv-back').addEventListener('click', ctx.onBack);
    const go = card.querySelector('.rb-al-go'); if (go) go.addEventListener('click', () => open(next, ctx));
    units().forEach((u) => {
      const st = store.unit(u.id), b = document.createElement('button');
      b.type = 'button'; b.className = 'rb-ls-row' + (u === next ? ' cur' : ''); b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', pick(u.name) + (st === 2 ? tr(', đã xong', ', done') : ''));
      b.innerHTML = ringSvg(u.icon, st === 2 ? 1 : st ? 0.5 : 0, true, st === 2) + '<span class="rb-ls-tx"><b>' + esc(pick(u.name)) + '</b><small>' + esc(pick(u.short)) + '</small></span>' + chevSvg;
      b.addEventListener('click', () => open(u, ctx)); group.appendChild(b);
    });
    ctx.sub(tr('Khối tự đổi cỡ khi vào bài và quay về khi thoát', 'The cube switches size in a lesson and switches back on exit'));
  }
  return { ready, units, name: () => (D ? D.name : ['Cỡ khác', 'Other sizes']), hubRow, level, openUnit: (id, ctx) => { const u = units().find((x) => x.id === id); if (u) open(u, ctx || { refresh() {} }); } };
}
