// Danh sách ảnh đặt chân (Commons/Poly Haven) của một nước trong sheet quốc gia + nội dung chip ghi công (có nhãn ảnh phẳng / cảnh minh hoạ).
import { h, icon } from './vt-ui-dom.js';
import { t, tr } from './vt-ui-state.js';
import { spotsOf, kindOf } from './vt-pano-spots.js';

const send = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));
export function panoGroup(data, c) {
  const list = spotsOf(data, c.id); if (list.length < 2) return null;
  const rows = list.map((p, i) => {
    const ic = icon('earth'); ic.classList.add('vt-place-ic'); const k = kindOf(p);
    return h('button', { class: 'vt-cell vt-place-row', type: 'button', onclick: () => send('vt:go', { scene: 'pano', id: c.id, i }) },
      ic, h('span', { class: 'vt-cell-l' }, h('b', null, tr(p.name || { vi: p.title, en: p.title })), h('small', null, k === '360' ? (p.author || '') + ' · ' + (p.license || '') : t('ctry.pk.' + k))), icon('chev'));
  });
  return h('section', { class: 'vt-sec vt-place' }, h('h3', { class: 'vt-h3' }, t('ctry.panos', { n: list.length })), h('div', { class: 'vt-cells' }, rows));
}
export function creditText(d) {
  const a = { author: d.author || '—', license: d.license || '—' }, nm = d.name ? tr(d.name) + ' · ' : '';
  return nm + t(d.kind === 'flat' ? 'ctry.panoCreditFlat' : d.kind === 'nature' ? 'ctry.panoCreditNature' : 'ctry.panoCredit', a);
}
