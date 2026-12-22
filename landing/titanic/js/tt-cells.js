// Thành phần kiểu Settings iOS: nhóm inset, hàng thông tin, UISwitch, Segmented Control.
import { h } from './tt-dom.js';

export const cells = (...rows) => h('div', { class: 'tt-cells' }, rows.flat().filter(Boolean));
export const group = (title, body, footer) => h('section', { class: 'tt-grp' }, title ? h('h3', { class: 'tt-grp-t' }, title) : null, body, footer ? h('p', { class: 'tt-grp-f' }, footer) : null);
export const infoRow = (title, sub) => h('div', { class: 'tt-info' }, h('b', null, title), sub ? h('small', null, sub) : null);
export const switchRow = (label, on, onclick, sub) => h('button', { class: 'tt-cell', type: 'button', role: 'switch', 'aria-checked': String(on), onclick },
  h('span', { class: 'tt-cell-l' }, label, sub ? h('small', null, sub) : null), h('span', { class: 'tt-sw-k', 'aria-hidden': 'true' }, h('span')));
export const segRow = (opts, cur, onpick, label) => h('div', { class: 'tt-segrow' },
  h('div', { class: 'tt-seg', role: 'group', 'aria-label': label }, opts.map(([v, text]) => h('button', {
    class: 'tt-segb', type: 'button', 'aria-pressed': String(cur === v), onclick: () => onpick(v) }, text))));
