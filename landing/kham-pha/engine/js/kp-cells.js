// Thành phần kiểu Settings iOS: nhóm inset, hàng liên kết (›), hàng ✓, UISwitch, Segmented Control.
import { h, icon } from './kp-dom.js';

export const cells = (...rows) => h('div', { class: 'kp-cells' }, rows.flat().filter(Boolean));
export const group = (title, body, footer) => h('section', { class: 'kp-grp' }, title ? h('h3', { class: 'kp-grp-t' }, title) : null, body, footer ? h('p', { class: 'kp-grp-f' }, footer) : null);
export const linkRow = (label, value, onclick) => h('button', { class: 'kp-cell', type: 'button', onclick },
  h('span', { class: 'kp-cell-l' }, label), h('span', { class: 'kp-cell-v' }, value), icon('chev'));
export const checkRow = (label, on, onclick, lang, sub) => h('button', { class: 'kp-cell', type: 'button', role: 'radio', 'aria-checked': String(on), lang, onclick },
  h('span', { class: 'kp-cell-l' }, label, sub ? h('small', null, sub) : null), on ? h('span', { class: 'kp-ck' }, icon('check')) : null);
export const switchRow = (label, on, onclick) => h('button', { class: 'kp-cell', type: 'button', role: 'switch', 'aria-checked': String(on), onclick },
  h('span', { class: 'kp-cell-l' }, label), h('span', { class: 'kp-sw-k', 'aria-hidden': 'true' }, h('span')));
export const segRow = (opts, cur, onpick, label) => h('div', { class: 'kp-segrow' },
  h('div', { class: 'kp-seg', role: 'group', 'aria-label': label }, opts.map(([v, text]) => h('button', {
    class: 'kp-segb', type: 'button', 'aria-pressed': String(cur === v), onclick: () => onpick(v) }, text))));
