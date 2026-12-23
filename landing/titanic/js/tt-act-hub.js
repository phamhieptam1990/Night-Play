// Trang chính của lớp phủ: danh sách 5 máy móc, phòng thí nghiệm, xác tàu (dòng thời gian, nhiệm vụ ROV, so sánh) và sổ hành trình. Dấu ✓ khi đã làm.
import { h } from './tt-dom.js';
import { ta } from './tt-act-i18n.js';
import { has, count } from './tt-log-store.js';
import { svgEl } from './tt-act-ui.js';

const IC = { tel: '<circle cx="12" cy="12" r="8"/><path d="M12 12l4-4M6 12h1.500M12 6v1.500M18 12h-1.500"/>', mor: '<path d="M4 17h16M7 17v-4h10v4M9 13l-1-5h8l-1 5"/>', nest: '<path d="M6 17c0-6 2-9 6-9s6 3 6 9zM12 4v4M10 20h4"/>',
  boil: '<path d="M12 3c3 4 5 6 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>', door: '<path d="M4 20V5h16v15M12 5v15M9 12h-2M17 12h-2"/>', lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  tl: '<path d="M5 4v16M5 7h9M5 12h12M5 17h7"/>', rov: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>', cmp: '<path d="M12 4v16M4 8h5v8H4zM15 8h5v8h-5z"/>',
  log: '<path d="M6 4h11v16H6zM9 8h5M9 12h5"/><circle cx="12" cy="16" r="0.8"/>', quiz: '<circle cx="12" cy="12" r="8"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17v.1"/>', mem: '<path d="M12 21c-5-4-8-7-8-11a4.500 4.500 0 0 1 8-2.500A4.500 4.500 0 0 1 20 10c0 4-3 7-8 11z"/>' };
const ico = (k) => h('span', { class: 'ta-ic', 'aria-hidden': 'true' }, svgEl('<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</g>', 'ta-svg', '0 0 24 24'));
export default function build(ctx) {
  const root = h('div');
  const row = (k, kind) => { const done = kind && has(kind, k);
    return h('button', { class: 'ta-row', type: 'button', onclick: () => ctx.go(k) }, ico(k), h('span', { class: 'ta-rt' }, ta(k), h('small', null, ta(k + 'S'))), done ? h('span', { class: 'ta-ck', 'aria-label': ta('done') }, '✓') : h('span', { class: 'ta-ch', 'aria-hidden': 'true' }, '›'));
      };
  const grp = (t, rows) => [h('h3', { class: 'ta-grp' }, t), h('div', { class: 'ta-list' }, rows)];
  root.append(...grp(ta('g.mach'), ['tel', 'mor', 'nest', 'boil', 'door'].map((k) => row(k, 'act'))), ...grp(ta('g.lab'), [row('lab', 'act')]),
    ...grp(ta('g.wreck'), [row('tl'), h('button', { class: 'ta-row', type: 'button', onclick: () => { ctx.close(); document.dispatchEvent(new CustomEvent('tt-wreck', { detail: { mode: 'rov' } })); } }, ico('rov'),
      h('span', { class: 'ta-rt' }, ta('rov'), h('small', null, ta('rovS') + ' · ' + count('item') + '/8')), h('span', { class: 'ta-ch', 'aria-hidden': 'true' }, '›')),
      h('button', { class: 'ta-row', type: 'button', onclick: () => { ctx.close(); document.dispatchEvent(new CustomEvent('tt-wreck', { detail: { mode: 'cmp' } })); } }, ico('cmp'),
      h('span', { class: 'ta-rt' }, ta('cmp'), h('small', null, ta('cmpS'))), h('span', { class: 'ta-ch', 'aria-hidden': 'true' }, '›'))]),
    ...grp(ta('g.log'), [row('log'), row('quiz'), row('mem')]));
  return { title: () => ta('hub.t'), el: root };
}
