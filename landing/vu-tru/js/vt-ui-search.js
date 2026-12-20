// "Tìm": thanh tìm kiếm iOS + danh sách nhóm (tiêu đề nhóm dính). Chạm -> vt:go {scene:'body', id}.
import { h, icon } from './vt-ui-dom.js';
import { t, tr } from './vt-ui-state.js';
import { openSheet, closeSheet } from './vt-ui-sheet.js';
import { cells, group, checkRow } from './vt-ui-cells.js';
import { createCountrySearch } from './vt-ui-search-country.js';

const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
export function openSearch(data, currentId, opener) {
  const pick = (id) => { closeSheet(); window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'body', id } })); };
  const list = h('div'), input = h('input', { type: 'search', enterkeyhint: 'search', autocomplete: 'off', 'aria-label': t('search.placeholder'), placeholder: t('search.placeholder') });
  const clr = h('button', { class: 'vt-sclear', type: 'button', hidden: true, 'aria-label': t('search.clear'), onclick: () => { input.value = ''; draw(); input.focus(); } }, icon('clear'));
  const bar = h('div', { class: 'vt-sbar' }, icon('search'), input, clr);
  const ctry = createCountrySearch((id) => { closeSheet(); window.dispatchEvent(new CustomEvent('vt:go', { detail: { scene: 'country', id } })); }, () => draw());
  const row = (b) => { const r = checkRow(tr(b.name), b.id === currentId, () => pick(b.id), null, tr(b.kind)); r.setAttribute('role', 'button'); r.removeAttribute('aria-checked'); return r; };
  function draw() {
    const q = fold(input.value.trim()); clr.hidden = !q;
    const sects = data.meta.groups.map((g) => {
      const items = data.bodies.filter((b) => b.group === g && (!q || fold(tr(b.name) + ' ' + tr(b.kind)).includes(q)));
      return items.length ? group(t('group.' + g), cells(items.map(row))) : null;
    }).filter(Boolean);
    const cs = ctry(input.value.trim()), all = [...sects, ...cs];
    list.replaceChildren(...(all.length ? all : [h('p', { class: 'vt-empty', role: 'status' }, t('search.empty'))]));
  }
  input.addEventListener('input', draw); draw();
  return openSheet({ opener, cls: 'vt-sheet-list', search: true, doneKey: 'nav.cancel', title: () => t('search.title'), headNode: () => bar, build: () => list });
}
