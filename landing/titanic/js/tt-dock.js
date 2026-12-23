// Tab Bar iOS nổi (nhận danh sách tab từ ngoài) + bộ chọn Ngày/Hoàng hôn/Đêm.
import { h, icon } from './tt-dom.js';
import { t } from './tt-i18n.js';
import { S, onChange } from './tt-state.js';
import { TTHud } from './tt-hud.js';

// items: [[khoá, icon, khoá-chuỗi]]; onPick(khoá)
export function initDock(root, items, onPick) {
  const btns = {};
  const nav = h('nav', { class: 'tt-dock', 'aria-label': t('a11y.dock') });
  const build = () => {
    nav.setAttribute('aria-label', t('a11y.dock'));
    nav.replaceChildren(...items.map(([k, ic, key]) => {
      const cur = btns[k]?.getAttribute('aria-current') || 'false';
      return (btns[k] = h('button', { class: 'tt-dk', type: 'button', 'data-k': k, 'aria-current': cur, 'aria-label': t(key), title: t(key), onclick: () => onPick(k) }, icon(ic),
        h('span', { class: 'tt-dk-l' }, t(key))));
    }));
  };
  // Đo thật: nếu có nhãn không vừa 1 dòng thì ẩn mọi nhãn (cả thanh cùng kiểu, cùng độ cao) và phóng to icon; tên vẫn có trong aria-label/title.
  const fit = () => {
    nav.classList.remove('tt-icons');
    if ([...nav.querySelectorAll('.tt-dk-l')].some((l) => l.scrollWidth > l.parentElement.clientWidth - 2)) nav.classList.add('tt-icons');
    document.documentElement.style.setProperty('--tab-h', `${nav.offsetHeight}px`);
  };
  const rebuild = () => { build(); fit(); };
  build(); root.append(nav); fit();
  new ResizeObserver(fit).observe(nav); onChange(() => fit()); document.fonts?.ready.then(fit);
  return { build: rebuild, mark(k) { for (const [kk] of items) btns[kk].setAttribute('aria-current', kk === k ? 'page' : 'false'); } };
}
const TODS = [['day', 'sun', 'tod.day'], ['dusk', 'dusk', 'tod.dusk'], ['night', 'moon', 'tod.night']];
// Nút tròn nhỏ (icon theo thời điểm hiện tại) ở góc; chạm mới bung 3 lựa chọn, để cảnh 3D thoáng.
export function initTod(root, pick) {
  const box = h('div', { class: 'tt-tod' }), menu = h('div', { class: 'tt-tod-menu tt-glass', role: 'group', hidden: true });
  const btn = h('button', { class: 'tt-todfab tt-glass', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: () => toggle() });
  const toggle = (open = menu.hidden) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  const build = () => {
    const cur = TODS.find((x) => x[0] === S.tod) || TODS[2];
    btn.replaceChildren(icon(cur[1])); btn.setAttribute('aria-label', t('tod.label') + ': ' + t(cur[2]));
    menu.setAttribute('aria-label', t('tod.label'));
    menu.replaceChildren(...TODS.map(([k, ic, key]) => h('button', { class: 'tt-todb', type: 'button', 'aria-pressed': String(S.tod === k), onclick: () => { pick(k); toggle(false); } },
      icon(ic), h('span', null, t(key)))));
  };
  box.append(menu, btn); root.append(box); TTHud.slot('TR', box, 3); build(); onChange(build);
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !box.contains(e.target)) toggle(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) toggle(false); });
  return build;
}
