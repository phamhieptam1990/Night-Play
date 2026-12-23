/* rb-sizes-course.js - nhóm bài "Cỡ khác" (2×2 nhập môn, 4×4/5×5 rút gọn + parity) trong tab Học > Khoá học. Dữ liệu js/data/sizes.json (build-sizes.js).
 * Mỗi bài chạy bằng rb-lesson-run.js (xem -> tới bạn) trên khối đúng cỡ: L.size làm run tự đổi cỡ khi mở và trả về cỡ cũ khi thoát. Tiến độ ở rb-course-store.js.
 * API: createSizes({ run, canRun }) -> { ready, units(), ofSize(n), name(), list(box, n, ctx), openUnit(id, ctx) }; ctx = { refresh }. Danh sách bài hiện thẳng trong hub tab Học khi chọn cỡ 2×2/4×4/5×5 (rb-hoc-hub.js). */
import { store } from './rb-course-store.js';
import { ringSvg, chevSvg } from './rb-course-ui.js';
import { tr, pick } from './rb-lesson-run.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function createSizes({ run, canRun }) {
  let D = null;
  const ready = fetch(new URL('data/sizes.json', import.meta.url)).then((r) => r.json()).then((d) => { D = d; }).catch((e) => { console.warn('Không tải được bài cỡ khác', e); });
  const units = () => (D ? D.units : []), done = () => units().filter((u) => store.unit(u.id) === 2).length;
  function eyebrow(u) {   // "2×2 · Bài 2: tầng đầu tiên" (bỏ tiền tố "2×2: " của tên bài)
    const list = ofSize(u.size), i = list.indexOf(u) + 1, t = u.size + '×' + u.size, cut = (s) => s.replace(/^\d+×\d+:\s*/, '');
    return [t + ' · Bài ' + i + ': ' + cut(u.name[0]), t + ' · Lesson ' + i + ': ' + cut(u.name[1])];
  }
  function open(u, ctx) {
    if (!canRun || !run || run.isActive()) return;
    const p = u.play;
    run.start({ id: 200 + units().indexOf(u), last: true, eyebrow: eyebrow(u), name: u.name, short: u.short, body: u.body, alg: p.alg, demo: p.demo,
      setup: p.setup, solution: p.solution, goal: p.goal, focus: p.focus, say: p.say, hint: p.hint, size: u.size },
    { onProgress: (id, k) => { store.setUnit(u.id, k === 'done' ? 2 : 1); }, onExit: ctx.refresh });
  }
  const ofSize = (n) => units().filter((u) => u.size === n);
  function list(box, n, ctx) {   // danh sách bài của cỡ n NGAY trong hub tab Học (không lồng màn): thẻ tiến độ + nhóm hàng
    box.innerHTML = ''; const us = ofSize(n); if (!D || !us.length) return;
    const k = us.filter((u) => store.unit(u.id) === 2).length, total = us.length, next = us.find((u) => store.unit(u.id) !== 2);
    const card = document.createElement('div'), group = document.createElement('div');
    card.className = 'rb-ls-card'; group.className = 'rb-ls-group'; group.setAttribute('role', 'list');
    card.innerHTML = '<div class="rb-al-dt"><b>' + esc(n + '×' + n) + ' · ' + tr(k + '/' + total + ' bài đã xong', k + '/' + total + ' lessons done') + '</b><span class="rb-al-prog"><i style="width:'
      + Math.round(100 * k / total) + '%"></i></span></div>' + (next ? '<button type="button" class="rb-al-go">' + (k ? tr('Tiếp tục', 'Continue') : tr('Bắt đầu', 'Start')) + '</button>' : '');
    const go = card.querySelector('.rb-al-go'); if (go) go.addEventListener('click', () => open(next, ctx));
    us.forEach((u) => {
      const st = store.unit(u.id), b = document.createElement('button');
      b.type = 'button'; b.className = 'rb-ls-row' + (u === next ? ' cur' : ''); b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', pick(u.name) + (st === 2 ? tr(', đã xong', ', done') : ''));
      b.innerHTML = ringSvg(u.icon, st === 2 ? 1 : st ? 0.5 : 0, true, st === 2) + '<span class="rb-ls-tx"><b>' + esc(pick(u.name)) + '</b><small>' + esc(pick(u.short)) + '</small></span>' + chevSvg;
      b.addEventListener('click', () => open(u, ctx)); group.appendChild(b);
    });
    box.append(card, group);
  }
  return { ready, units, ofSize, name: () => (D ? D.name : ['Cỡ khác', 'Other sizes']), list, openUnit: (id, ctx) => { const u = units().find((x) => x.id === id); if (u) open(u, ctx || { refresh() {} }); } };
}
