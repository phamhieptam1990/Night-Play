// Hub "Khám phá Titanic" (cùng ngôn ngữ với menu của Vũ Trụ): nút tròn 44 px ở góc trên phải + chạm lại tab Tham quan mở sheet 3 nấc gồm ô tìm kiếm và các mục có biểu tượng.
// tt-main.js nối hành động qua setHubActions({ voyage, night, why, wreck, map, mem, intro, zone }); sheet dựng bằng tt-sheet.js (hubTitle/hubBody, hubReset trước khi mở).
import { h } from './tt-dom.js';
import { onChange } from './tt-state.js';
import { ht } from './tt-hub-i18n.js';
import { hubIcon } from './tt-hub-icons.js';
import { cells, group } from './tt-cells.js';
import { rerenderSheet, raiseSheet } from './tt-sheet.js';
import { loadHub, zoneCount, row, backRow, classesPage, zonesPage, searchPage } from './tt-hub-zones.js';

let page = 'root', q = '', A = {};
export const setHubActions = (a) => { A = a; };
export const hubReset = (p = 'root') => { page = p; q = ''; };
export const hubTitle = () => (page.startsWith('zg:') ? ht('z' + page.slice(3)) : page === 'zones' ? ht('zones') : ht('title'));
const open = (p) => { page = p; rerenderSheet(); };
const fly = (z) => { if (z) A.zone?.(z); };
const rootPage = () => {
  const r = (ico, k, fn) => row(ico, ht(k), ht(k + 'S', zoneCount()), fn);
  return [group(ht('g1'), cells(r('play', 'voyage', () => A.voyage?.()), r('zones', 'zones', () => open('zones')), r('night', 'night', () => A.night?.()), r('why', 'why', () => A.why?.()))),
    group(ht('g2'), cells(r('wreck', 'wreck', () => A.wreck?.()), r('map', 'map', () => A.map?.()))),
    group(ht('g3'), cells(r('mem', 'mem', () => A.mem?.()), r('doc', 'src', () => { location.href = 'nguon/'; }), r('replay', 'intro', () => A.intro?.())))];
};
export function hubBody() {
  const box = h('div', { class: 'tt-hub' }), out = h('div');
  const input = h('input', { class: 'tt-hq', type: 'search', enterkeyhint: 'search', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: ht('search'), 'aria-label': ht('searchA'), value: q });
  const clear = h('button', { class: 'tt-hqx', type: 'button', 'aria-label': ht('clear'), onclick: () => { q = ''; input.value = ''; draw(); input.focus(); } }, hubIcon('close'));
  const draw = () => {
    clear.hidden = !q; const s = q ? searchPage(q, { fly, wreck: () => A.wreck?.() }) : null;
    if (s) { out.replaceChildren(s); return; }
    out.replaceChildren(...(page === 'root' ? rootPage() : [backRow(() => open(page.startsWith('zg:') ? 'zones' : 'root')), page === 'zones' ? classesPage(open) : zonesPage(page.slice(3), fly)]));
  };
  input.addEventListener('input', () => { q = input.value; draw(); });
  input.addEventListener('focus', () => raiseSheet());      // gõ tìm kiếm: nâng sheet lên nấc cao để thấy kết quả và không bị bàn phím che
  box.append(h('div', { class: 'tt-hs' }, hubIcon('search'), input, clear), out); draw();
  loadHub().then(() => { if (box.isConnected) draw(); });
  return box;
}
export function initHubFab(root, onOpen) {
  const b = h('button', { class: 'tt-hubfab tt-glass', type: 'button', 'aria-haspopup': 'dialog', onclick: onOpen }, hubIcon('menu'));
  const upd = () => { b.setAttribute('aria-label', ht('fab')); b.title = ht('fab'); };
  upd(); onChange((p) => { if ('lang' in p) upd(); }); root.append(b); return b;
}
