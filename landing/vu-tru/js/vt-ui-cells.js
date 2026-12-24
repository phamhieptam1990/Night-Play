// Thành phần kiểu Settings iOS: nhóm inset, hàng liên kết (›), hàng ✓, UISwitch, Segmented Control.
import { h, icon } from './vt-ui-dom.js';

export const cells = (...rows) => h('div', { class: 'vt-cells' }, rows.flat().filter(Boolean));
export const group = (title, body, footer) => h('section', { class: 'vt-grp' }, title ? h('h3', { class: 'vt-grp-t' }, title) : null, body, footer ? h('p', { class: 'vt-grp-f' }, footer) : null);
export const linkRow = (label, value, onclick) => h('button', { class: 'vt-cell', type: 'button', onclick },
  h('span', { class: 'vt-cell-l' }, label), h('span', { class: 'vt-cell-v' }, value), icon('chev'));
// hàng mở trang ngoài (nguồn, giấy phép): liên kết thật, tên trên + ghi công dưới
export const extRow = (label, sub, href) => h('a', { class: 'vt-cell', href, target: '_blank', rel: 'noopener noreferrer' },
  h('span', { class: 'vt-cell-l' }, label, sub ? h('small', null, sub) : null), icon('chev'));
export const checkRow = (label, on, onclick, lang, sub) => h('button', { class: 'vt-cell', type: 'button', role: 'radio', 'aria-checked': String(on), lang, onclick },
  h('span', { class: 'vt-cell-l' }, label, sub ? h('small', null, sub) : null), on ? h('span', { class: 'vt-ck' }, icon('check')) : null);
export const switchRow = (label, on, onclick) => h('button', { class: 'vt-cell', type: 'button', role: 'switch', 'aria-checked': String(on), onclick },
  h('span', { class: 'vt-cell-l' }, label), h('span', { class: 'vt-sw-k', 'aria-hidden': 'true' }, h('span')));
export const segRow = (opts, cur, onpick, label) => h('div', { class: 'vt-segrow' },
  h('div', { class: 'vt-seg', role: 'group', 'aria-label': label }, opts.map(([v, text]) => h('button', {
    class: 'vt-segb', type: 'button', 'aria-pressed': String(cur === v), onclick: () => onpick(v) }, text))));
