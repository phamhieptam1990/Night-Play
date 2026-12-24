// Mục "Hiện tượng" (sheet iOS): nhóm Bầu trời / Thời tiết & mùa / Địa chất / Hành tinh, mỗi hàng nhãn Thật|Mô phỏng; trang danh sách sự kiện của từng hiện tượng.
import { h, icon } from './vt-ui-dom.js';
import { openSheet, rerenderSheet, closeSheet } from './vt-ui-sheet.js';
import { onLang } from './vt-ui-state.js';
import { cells, group, linkRow } from './vt-ui-cells.js';
import { fx, GROUPS } from './vt-fx.js';
import { L, tx, fmtDT, countdown } from './vt-fx-i18n.js';
import { calendarPage } from './vt-ui-fxcal.js';
import { hasToday } from './vt-events.js';
import { stateOf, stateLabel } from './vt-events-time.js';

let page = 'root',
  subId = null,
  loaded = null,
  probe = {};
export const badge = (real) => h('span', { class: 'vt-fxb' + (real ? ' vt-fxb-real' : '') }, tx(real ? 'real' : 'sim'));
export const ensureFx = () =>
  loaded ||
  (loaded = import('./vt-fx-all.js').then(() =>
    fx.probeAll().then((p) => {
      probe = p;
    })
  ));
export const go = (p, id) => () => {
  page = p;
  subId = id || null;
  rerenderSheet();
};
export function startFx(id, opts) {
  closeSheet();
  fx.start(id, opts);
}
const row = (def) =>
  h(
    'button',
    { class: 'vt-cell vt-fxrow', type: 'button', onclick: def.items ? go('items', def.id) : () => startFx(def.id) },
    h('span', { class: 'vt-cell-l' }, L(def.title), h('small', null, L(def.blurb))),
    badge(def.real),
    icon('chev')
  );
export const itemRow = (def, it) =>
  h(
    'button',
    { class: 'vt-cell vt-fxrow', type: 'button', onclick: () => startFx(def.id, it.opts) },
    h(
      'span',
      { class: 'vt-cell-l' },
      L(it.title),
      it.date ? h('small', null, fmtDT(it.date) + (it.past ? '' : ' · ' + (it.ev ? stateLabel(stateOf(it.ev)) : countdown(it.date)))) : null,
      it.sub ? h('small', null, L(it.sub)) : null
    ),
    icon('chev')
  );
// chấm báo trên hàng khi hôm nay có sự kiện
export function dotRow(row) {
  if (hasToday()) row.querySelector('.vt-cell-l').append(h('span', { class: 'vt-skdot', role: 'img', 'aria-label': tx('sk.dot') }));
  return row;
}
const defsOf = (g) => fx.list(g).filter((d) => probe[d.id] !== false);

function rootPage() {
  const gs = GROUPS.map((g) => ({ g, d: defsOf(g) })).filter((x) => x.d.length);
  return h(
    'div',
    null,
    group(null, cells(dotRow(linkRow(tx('cal'), '', go('cal'))))),
    gs.length ? gs.map((x) => group(tx('g.' + x.g), cells(x.d.map(row)))) : group(null, h('p', { class: 'vt-grp-f' }, tx('empty')))
  );
}
let items = {};
function itemsPage() {
  const def = fx.get(subId),
    box = h('div', null);
  if (!def) return box;
  const draw = (arr) => {
    const up = arr.filter((i) => !i.past),
      pa = arr.filter((i) => i.past);
    const vn = def.summary && def.summary(up);
    box.replaceChildren(
      ...[
      group(L(def.title), h('p', { class: 'vt-grp-f vt-fxbl' }, L(def.blurb), ' ', badge(def.real))),
      vn ? group(tx('vnNext'), h('p', { class: 'vt-fxvn' }, L(vn))) : null,
      up.length ? group(tx('upcoming'), cells(up.map((i) => itemRow(def, i)))) : null,
      pa.length ? group(tx('famous'), cells(pa.map((i) => itemRow(def, i)))) : null
      ].filter(Boolean)
    );
  };
  if (items[subId]) draw(items[subId]);
  else {
    box.append(h('p', { class: 'vt-grp-f' }, tx('loading')));
    Promise.resolve(def.items())
      .then((a) => {
        items[subId] = a;
        if (page === 'items') draw(a);
      })
      .catch(() => {});
  }
  return box;
}
export async function openFxMenu(opener) {
  await ensureFx();
  page = 'root';
  subId = null;
  items = {};
  return openSheet({
    opener,
    cls: 'vt-sheet-set vt-sheet-fx',
    large: () => page === 'root',
    title: () => (page === 'root' ? tx('title') : page === 'cal' ? tx('cal') : L(fx.get(subId).title)),
    back: () => (page === 'root' ? null : { label: tx('back'), fn: go('root') }),
    build: () => (page === 'root' ? rootPage() : page === 'cal' ? calendarPage() : itemsPage())
  });
}
onLang(() => {
  items = {};
});
