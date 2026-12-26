// Tab Bar iOS (copy-tách từ vt-ui-dock.js): mục truyền vào [[khoá, khoá-i18n, tên-icon]…]; actions[khoá](nút) chạy khi bấm.
import { h, icon } from './kp-dom.js';
import { t, onLang } from './kp-state.js';
import { closeSheet } from './kp-sheet.js';

export function initDock(root, items, actions) {
  const btns = {};
  const nav = h('nav', { class: 'kp-dock', id: 'kp-dock', 'aria-label': t('a11y.dock') });
  const build = () => {
    nav.setAttribute('aria-label', t('a11y.dock'));
    nav.style.gridTemplateColumns = `repeat(${items.length}, minmax(0, 1fr))`;
    nav.replaceChildren(...items.map(([k, key, ic]) => {
      const b = btns[k] = h('button', { class: 'kp-dk', type: 'button', 'data-k': k, 'aria-current': btns[k]?.getAttribute('aria-current') || null,
        onclick: () => { closeSheet(); actions[k](b); } }, icon(ic), h('span', { class: 'kp-dk-l' }, t(key)));
      return b;
    }));
  };
  build(); onLang(build); root.append(nav);
  new ResizeObserver(() => { document.documentElement.style.setProperty('--tab-h', `${nav.offsetHeight}px`); }).observe(nav);
  return { mark(k) { for (const [id, b] of Object.entries(btns)) b.setAttribute('aria-current', id === k ? 'page' : 'false'); } };
}
