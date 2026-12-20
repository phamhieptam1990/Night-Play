// Nhóm "Quốc gia" trong Tìm: lọc không dấu (tên vi/en), chip lọc châu lục, mặc định chỉ hiện nước nổi bật (đặt chân được).
import { h } from './vt-ui-dom.js';
import { t, tr } from './vt-ui-state.js';
import { cells, group } from './vt-ui-cells.js';
import { loadCountries, searchCountries } from './vt-countries-data.js';

const CONTS = ['AS', 'EU', 'AF', 'NA', 'SA', 'OC'];
export function createCountrySearch(pick, redraw) {
  let data = null, cont = '';
  loadCountries().then((d) => { data = d; redraw(); });
  const row = (c) => h('button', { class: 'vt-cell vt-crow', type: 'button', role: 'button', onclick: () => pick(c.id) },
    h('span', { class: 'vt-cflag', 'aria-hidden': 'true' }, c.flag && c.flag.emoji || ''), h('span', { class: 'vt-cell-l' }, tr(c.name), c.capital ? h('small', null, c.capital[document.documentElement.lang] || c.capital.en) : null));
  const chip = (v, label) => h('button', { class: 'vt-chip', type: 'button', 'aria-pressed': String(cont === v), onclick: () => { cont = cont === v ? '' : v; redraw(); } }, label);
  return (q) => {
    if (!data) return [];
    const all = searchCountries(data, q, cont), featured = !q && !cont, list = featured ? all.filter((c) => data.landing.has(c.id)) : all;
    const chips = h('div', { class: 'vt-chips', role: 'group', 'aria-label': t('ctry.search.filter') }, CONTS.map((k) => chip(k, t('ctry.cont.' + k))));
    return [h('section', { class: 'vt-grp vt-cgrp' }, h('h3', { class: 'vt-grp-t' }, t('ctry.search.group')), chips,
      list.length ? cells(list.map(row)) : h('p', { class: 'vt-empty', role: 'status' }, t('ctry.search.empty')),
      featured ? h('p', { class: 'vt-grp-f' }, t('ctry.search.featuredNote', { n: data.list.length })) : null)];
  };
}
