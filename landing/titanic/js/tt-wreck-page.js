// Sheet tab "Xác tàu": hai nút vào cảnh (Lặn xuống · So sánh 1912/2026) + thẻ thông tin có nguồn và mức chắc chắn (data/wreck.json).
import { h } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { tw, bi } from './tt-wreck-i18n.js';
import { cells, group, infoRow } from './tt-cells.js';

let data = null, srcs = {};
const load = () => (data ? Promise.resolve(data) : Promise.all([fetch('data/wreck.json').then((r) => r.json()), fetch('data/sources.json').then((r) => r.json())]).then(([w,
  s]) => { srcs = Object.fromEntries(s.sources.map((x) => [x.code, x])); return (data = w); }).catch(() => (data = { cards: [], objects: [] })));
export const wreckTitle = () => t('wreck.title');
const go = (mode) => document.dispatchEvent(new CustomEvent('tt-wreck', { detail: { mode } }));
const big = (cls, title, sub, mode) => h('button', { class: 'tt-wbig ' + cls, type: 'button', onclick: () => go(mode) }, h('b', null, title), h('small', null, sub));
const card = (c, withSrc = true) => h('div', { class: 'tt-wc', onclick: c.title ? () => dispatchEvent(new CustomEvent('tt:narrate', { detail: { id: 'wreck-card-' + c.id } })) : null }, h('b', null, bi(c.title || c.name)), h('p', null, bi(c.body || c.note)),
  h('div', { class: 'tt-wmeta' }, h('span', { class: 'tt-wbadge', 'data-c': c.certainty }, tw('cert.' + c.certainty)), withSrc ? h('span', null,
    tw('src') + ': ' + (c.sources || []).map((k) => srcs[k] ? k : k).join(', ')) : null));
export const wreckBody = () => {
  const root = h('div', null, h('div', { class: 'tt-wbigs' }, big('tt-wb1', tw('dive'), tw('diveS'), 'dive'), big('tt-wb2', tw('cmp'), tw('cmpS'), 'cmp')), h('p', { class: 'tt-lead' }, tw('lead')),
    group(tw('facts'), cells([1, 2, 3, 4].map((i) => infoRow(t('w.' + i), t('w.' + i + 's'))))));
  const fill = h('div', { class: 'tt-wfill' }); root.append(fill);
  load().then((d) => {
    if (!fill.isConnected) return;
    fill.append(group(tw('info'), h('div', { class: 'tt-wcs' }, d.cards.map((c) => card(c)))), group(tw('obj'), h('div', { class: 'tt-wcs' }, d.objects.map((c) => card(c))), tw('objF')), h('p',
      { class: 'tt-grp-f' }, tw('sheetF'), ' ', h('a', { href: 'nguon/', class: 'tt-link' }, t('about.src'))));
  });
  return root;
};
