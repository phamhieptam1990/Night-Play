/* rb-course.js - khoá học 4 cấp trong tab Học: màn tổng (4 thẻ cấp có vòng tiến độ, khoá/mở) và danh sách bài của từng cấp 2-4.
 * Cơ bản = 8 bài (+4 bài ký hiệu mở khi cần) trong rb-lessons.js (tiến độ 'rb-lessons-v1'); cấp 2-4 đọc js/data/course.json (build-course.js), tiến độ ở rb-course-store.js.
 * Cấp sau mở khi xong >= 70% cấp trước hoặc bấm "Tôi đã biết - mở khoá". API: createCourse(deps) -> { ready, hub(card, group, ctx), level(card, group, id, ctx), unit(id), levels() }.
 * ctx.basic = { done, total } của cấp 1; ctx.onLevel(id) vào cấp; ctx.onBack() về màn tổng; ctx.sub(text) đặt dòng phụ ở đầu trang. Chạy bài = rb-course-run.js. */
import { store } from './rb-course-store.js';
import { ringSvg, chevSvg } from './rb-course-ui.js';
import { tr, pick } from './rb-lesson-run.js';

const LV1 = { id: 'basic', icon: 'cube', name: ['Cơ bản', 'Basics'], short: ['8 bài từ số 0 đến tự giải được khối', '8 lessons from zero to solving the cube'] };
const esc = (s) => String(s).replace(/</g, '&lt;');

export function createCourse({ run }) {
  let D = null;
  const ready = fetch(new URL('data/course.json', import.meta.url)).then((r) => r.json()).then((d) => { D = d; }).catch((e) => { console.warn('Không tải được khoá học', e); });
  const levels = () => (D ? D.levels : []);
  const caseFrac = (u) => { if (u.kind !== 'cases') return store.unit(u.id) === 2 ? 1 : 0; const n = u.cases.filter((id) => store.caseDone(id)).length; return n / u.cases.length; };
  const unitState = (u) => (store.unit(u.id) === 2 ? 2 : caseFrac(u) > 0 || store.unit(u.id) === 1 ? 1 : 0);
  const prevPct = (i, ctx) => (i === 0 ? Math.round(100 * ctx.basic.done / ctx.basic.total) : store.pct(D.levels[i - 1]));
  const isOpen = (i, ctx) => store.isOpen(D.levels[i].id, prevPct(i, ctx), D.levels[i].need);

  function hub(card, group, ctx) {
    card.hidden = true; group.innerHTML = ''; group.className = 'rb-lv-list'; group.removeAttribute('role');
    const all = [{ lv: LV1, done: ctx.basic.done, total: ctx.basic.total, open: true }].concat(levels().map((lv, i) => ({ lv, done: store.done(lv), total: lv.units.length, open: isOpen(i,
      ctx), i })));
    const curLv = all.find((o) => o.open && o.done < o.total);
    all.forEach((o, n) => {
      const frac = o.total ? o.done / o.total : 0, pct = Math.round(100 * frac), card2 = document.createElement('div'); card2.className = 'rb-lv' + (o.open ? '' : ' locked');
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rb-ls-row' + (o === curLv ? ' cur' : '');
      const meta = o.open ? tr(o.done + '/' + o.total + ' bài · ' + pct + '%', o.done + '/' + o.total + ' lessons · ' + pct + '%')
        : tr('Cần xong 70% cấp trước (hiện ' + prevPct(o.i, ctx) + '%)', 'Finish 70% of the previous level (now ' + prevPct(o.i, ctx) + '%)');
      b.setAttribute('aria-label', tr('Cấp ' + (n + 1) + ': ', 'Level ' + (n + 1) + ': ') + pick(o.lv.name) + ', ' + meta);
      b.innerHTML = ringSvg(o.lv.icon, frac, o.open, o.done >= o.total && o.total > 0) + '<span class="rb-ls-tx"><b>' + tr('Cấp ' + (n + 1) + ' · ', 'Level ' + (n + 1) + ' · ')
        + pick(o.lv.name) + '</b><small>' +
        pick(o.lv.short) + '</small><small class="rb-lv-meta">' + esc(meta) + '</small></span>' + (o.open ? chevSvg : '');
      b.addEventListener('click', () => { if (o.open) ctx.onLevel(o.lv.id); else ctx.sub(tr('Xong 70% cấp trước để mở, hoặc bấm "Tôi đã biết".',
        'Finish 70% of the previous level, or tap "I already know this".')); });
      card2.appendChild(b);
      if (!o.open) {
        const k = document.createElement('button'); k.type = 'button'; k.className = 'rb-lv-skip'; k.textContent = tr('Tôi đã biết — mở khoá', 'I already know this — unlock');
        k.addEventListener('click', () => { store.unlock(o.lv.id); ctx.refresh(); }); card2.appendChild(k);
      }
      group.appendChild(card2);
    });
  }

  function level(card, group, id, ctx) {
    const lv = levels().find((l) => l.id === id); if (!lv) return;
    group.className = 'rb-ls-group'; group.setAttribute('role', 'list'); group.innerHTML = ''; card.hidden = false;
    const n = store.done(lv), next = lv.units.find((u) => store.unit(u.id) !== 2);
    card.innerHTML = '<button type="button" class="rb-lv-back">‹ ' + tr('Khoá học', 'Course') + '</button><div class="rb-al-dt"><b>' + tr(n + '/' + lv.units.length + ' bài đã xong', n + '/'
      + lv.units.length + ' lessons done') +
      '</b><span class="rb-al-prog"><i style="width:' + store.pct(lv) + '%"></i></span></div>' + (next ? '<button type="button" class="rb-al-go">' + (n ? tr('Tiếp tục',
        'Continue') : tr('Bắt đầu', 'Start')) + '</button>' : '');
    card.querySelector('.rb-lv-back').addEventListener('click', ctx.onBack);
    const go = card.querySelector('.rb-al-go'); if (go) go.addEventListener('click', () => open(next, lv, ctx));
    lv.units.forEach((u) => {
      const st = unitState(u), fr = st === 2 ? 1 : u.kind === 'cases' ? caseFrac(u) : st ? 0.5 : 0, b = document.createElement('button');
      const sub = u.kind === 'cases' ? tr(' · ' + u.cases.filter((c) => store.caseDone(c)).length + '/' + u.cases.length + ' ca', ' · ' + u.cases.filter((c) => store.caseDone(c)).length
        + '/' + u.cases.length + ' cases') : '';
      b.type = 'button'; b.className = 'rb-ls-row' + (u === next ? ' cur' : ''); b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', pick(u.name) + (st === 2 ? tr(', đã xong', ', done') : ''));
      b.innerHTML = ringSvg(u.icon, fr, true, st === 2) + '<span class="rb-ls-tx"><b>' + esc(pick(u.name)) + '</b><small>' + esc(pick(u.short)) + sub + '</small></span>' + chevSvg;
      b.addEventListener('click', () => open(u, lv, ctx)); group.appendChild(b);
    });
    ctx.sub(tr('Xong 70% để mở cấp sau', 'Finish 70% to unlock the next level'));
  }
  function open(u, lv, ctx) { run.open(u, lv, { onExit: ctx.refresh }); }
  return { ready, hub, level, levels, unit: (id) => levels().flatMap((l) => l.units).find((u) => u.id === id) || null,
    openUnit: (id, ctx) => { const lv = levels().find((l) => l.units.some((u) => u.id === id)); if (lv) open(lv.units.find((u) => u.id === id), lv, ctx || { refresh() {} }); } };
}
