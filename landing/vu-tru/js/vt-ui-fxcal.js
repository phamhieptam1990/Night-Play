// Lịch hiện tượng: mọi sự kiện sắp tới của các hiện tượng đã đăng ký, sắp theo ngày, đếm ngược + nút Xem ngay.
import { h } from './vt-ui-dom.js';
import { rerenderSheet } from './vt-ui-sheet.js';
import { cells, group } from './vt-ui-cells.js';
import { fx } from './vt-fx.js';
import { L, tx, fmtDT, countdown } from './vt-fx-i18n.js';
import { badge, startFx } from './vt-ui-fxmenu.js';

let all = null,
  busy = false;
async function load(items) {
  busy = true;
  const out = [];
  for (const def of fx.list()) {
    if (!def.items) continue;
    try {
      const a = items[def.id] || (items[def.id] = await def.items());
      a.filter((i) => !i.past && i.date)
        .sort((x, y) => x.date - y.date)
        .slice(0, 5)
        .forEach((i) => out.push({ def, it: i }));
    } catch (e) {
      /* bỏ qua */
    }
  }
  all = out.sort((a, b) => a.it.date - b.it.date);
  busy = false;
  rerenderSheet();
}
const entry = ({ def, it }) =>
  h(
    'li',
    { class: 'vt-fxcal' },
    h(
      'div',
      { class: 'vt-fxcal-t' },
      h(
        'span',
        { class: 'vt-cell-l' },
        L(def.title) + ' · ' + L(it.title).replace(L(def.title), '').trim() || L(it.title),
        h('small', null, fmtDT(it.date)),
        it.sub ? h('small', null, L(it.sub)) : null
      )
    ),
    h(
      'div',
      { class: 'vt-fxcal-r' },
      h('span', { class: 'vt-fxcd' }, countdown(it.date)),
      badge(it.real !== false && def.real),
      h('button', { class: 'vt-b vt-b-tint vt-fxgo', type: 'button', onclick: () => startFx(def.id, it.opts) }, tx('watch'))
    )
  );
export function calendarPage(items) {
  if (!all && !busy) load(items);
  if (!all) return h('p', { class: 'vt-grp-f' }, tx('loading'));
  return group(null, h('ul', { class: 'vt-cells vt-fxcal-l' }, all.slice(0, 24).map(entry)));
}
