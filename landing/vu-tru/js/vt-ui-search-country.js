// Nhóm "Quốc gia" trong Tìm: lọc không dấu (tên vi/en), chip lọc châu lục, mặc định hiện TẤT CẢ nước (có số điểm ảnh 360° để đặt chân).
import { h } from './vt-ui-dom.js';
import { t, tr } from './vt-ui-state.js';
import { cells, group } from './vt-ui-cells.js';
import { loadCountries, searchCountries } from './vt-countries-data.js';
import { loadPlaceIndex } from './vt-places-data.js';

const CONTS = ['AS', 'EU', 'AF', 'NA', 'SA', 'OC'];
export function createCountrySearch(pick, redraw) {
  let data = null, cont = '', idx = {};
  loadCountries().then((d) => { data = d; redraw(); }); loadPlaceIndex().then((i) => { idx = i || {}; redraw(); });
  const row = (c) => h('button', { class: 'vt-cell vt-crow', type: 'button', role: 'button', onclick: () => pick(c.id) },
    h('span', { class: 'vt-cflag', 'aria-hidden': 'true' }, c.flag && c.flag.emoji || ''), h('span', { class: 'vt-cell-l' }, tr(c.name), c.capital || idx[c.id] ? h('small', null, [c.capital && (c.capital[document.documentElement.lang] || c.capital.en), idx[c.id] ? t('places.count', { n: idx[c.id] }) : ''].filter(Boolean).join(' · ')) : null));
  const chip = (v, label) => h('button', { class: 'vt-chip', type: 'button', 'aria-pressed': String(cont === v), onclick: () => { cont = cont === v ? '' : v; redraw(); } }, label);
  return (q) => {
    if (!data) return [];
    const list = searchCountries(data, q, cont);
    const chips = h('div', { class: 'vt-chips', role: 'group', 'aria-label': t('ctry.search.filter') }, CONTS.map((k) => chip(k, t('ctry.cont.' + k))));
    return [h('section', { class: 'vt-grp vt-cgrp' }, h('h3', { class: 'vt-grp-t' }, t('ctry.search.group')), chips,
      list.length ? cells(list.map(row)) : h('p', { class: 'vt-empty', role: 'status' }, t('ctry.search.empty')))];
  };
}
