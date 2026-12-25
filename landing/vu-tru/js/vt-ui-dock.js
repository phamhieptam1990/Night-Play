// Tab Bar iOS: Hệ Mặt Trời · Trái Đất · Tìm · Cài đặt (49px + home indicator).
import { h, icon } from './vt-ui-dom.js';
import { t, onLang } from './vt-ui-state.js';
import { closeSheet } from './vt-ui-sheet.js';
import { tabFit } from '/shared/tab-fit.js';

const ITEMS = [['system', 'nav.system'], ['earth', 'nav.earth'], ['search', 'nav.search'], ['settings', 'nav.settings']];
export function initDock(root, actions) {
  const btns = {};
  const nav = h('nav', { class: 'vt-dock', id: 'vt-dock', 'aria-label': t('a11y.dock') });
  const build = () => {
    nav.setAttribute('aria-label', t('a11y.dock'));
    nav.replaceChildren(...ITEMS.map(([k, key]) => {
      const b = btns[k] = h('button', { class: 'vt-dk', type: 'button', 'data-k': k, 'aria-current': btns[k]?.getAttribute('aria-current') || null,
        onclick: () => { closeSheet(); actions[k](b); } }, icon(k), h('span', { class: 'vt-dk-l' }, t(key)));
      return b;
    }));
  };
  build(); onLang(build); root.append(nav); tabFit(nav, '.vt-dk-l');
  // --tab-h = khoảng từ đáy màn tới ĐỈNH thanh tab (gồm cả chỗ nổi 8/16px và thanh home); thanh bị ẩn (đi bộ) = 0
  const rs = new ResizeObserver(() => {
    const n = nav.offsetHeight, hh = `${n && n + (parseFloat(getComputedStyle(nav).bottom) || 0)}px`;
    document.documentElement.style.setProperty('--tab-h', hh); document.documentElement.style.setProperty('--vt-dock-h', hh);
  });
  rs.observe(nav); addEventListener('resize', () => { rs.unobserve(nav); rs.observe(nav); }); // đổi lề đáy mà cỡ thanh giữ nguyên
  return {
    // scene: 'system' | 'body' | 'earth' | 'country' | 'pano' | 'intro'
    mark(scene) {
      const cur = scene === 'earth' || scene === 'country' ? 'earth' : 'system';
      for (const k of ['system', 'earth']) btns[k].setAttribute('aria-current', k === cur ? 'page' : 'false');
    }
  };
}
