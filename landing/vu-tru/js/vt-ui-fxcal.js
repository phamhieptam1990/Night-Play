// Lịch hiện tượng: sự kiện của các hiện tượng đã đăng ký; đang diễn ra / tối nay xếp đầu, còn lại theo ngày. Nút Xem ngay.
import { h } from './vt-ui-dom.js';
import { group } from './vt-ui-cells.js';
import { fx } from './vt-fx.js';
import { L, tx, fmtDT } from './vt-fx-i18n.js';
import { badge, startFx } from './vt-ui-fxmenu.js';
import { allEvents } from './vt-events.js';
import { isToday, stateLabel } from './vt-events-time.js';

const entry = ({ ev, st }) => {
  const def = fx.get(ev.fx);
  return h(
    'li',
    { class: 'vt-fxcal' + (isToday(st) ? ' vt-fxnow' : '') },
    h(
      'div',
      { class: 'vt-fxcal-t' },
      h('span', { class: 'vt-cell-l' }, L(ev.name), h('small', null, fmtDT(ev.at)), h('small', null, L(ev.detail || ev.sub)))
    ),
    h(
      'div',
      { class: 'vt-fxcal-r' },
      h('span', { class: 'vt-fxcd' }, stateLabel(st)),
      badge(def.real),
      h('button', { class: 'vt-b vt-b-tint vt-fxgo', type: 'button', onclick: () => startFx(ev.fx, ev.opts) }, tx('watch'))
    )
  );
};
export function calendarPage() {
  const list = allEvents(new Date(), 5).slice(0, 24);
  if (!list.length) return h('p', { class: 'vt-grp-f' }, tx('empty'));
  return group(null, h('ul', { class: 'vt-cells vt-fxcal-l' }, list.map(entry)));
}
