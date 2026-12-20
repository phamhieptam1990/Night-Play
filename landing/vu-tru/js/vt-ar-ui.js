// Nút "Đặt trên bàn (AR)" trong sheet thiên thể. Gắn bằng cách quan sát #vt-card (không sửa vt-ui-card.js): sheet vẽ lại -> chèn lại ngay trong cùng lượt, trước khi trình duyệt vẽ.
import { h } from './vt-ui-dom.js';
import { tr, onLang } from './vt-ui-state.js';
import { st } from './vt-share-text.js';
import { arOk, launchAr } from './vt-ar.js';

const CUBE = '<path d="M12 3 4.500 7.200v9.600L12 21l7.500-4.200V7.200zM4.500 7.200 12 11.400l7.500-4.200M12 11.400V21"/>';
export function initArUi(data) {
  const el = document.getElementById('vt-card') || document.querySelector('.vt-card'); if (!el) return setTimeout(() => initArUi(data), 300);
  let cur = null; window.addEventListener('vt:select', (e) => { cur = (e.detail || {}).id; });
  const put = () => {
    const act = el.querySelector('.vt-card-act'); if (!act || el.querySelector('.vt-ar-row')) return;
    const nm = el.querySelector('.vt-card-nav'), b = data.byId[cur] || Object.values(data.byId).find((x) => nm && tr(x.name) === nm.textContent);
    if (!b || !arOk(b.id)) return;
    const ic = h('span', { class: 'vt-ic', 'aria-hidden': 'true' }); ic.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${CUBE}</svg>`;
    const btn = h('button', { class: 'vt-b vt-b-tint vt-ar-btn', type: 'button', 'aria-label': st('arTitle', { name: tr(b.name) }), onclick: () => launchAr(b.id, tr(b.name)) }, ic, h('span', null, st('ar')));
    act.after(h('div', { class: 'vt-ar-row' }, btn));
  };
  new MutationObserver(put).observe(el, { childList: true, subtree: true }); onLang(put); put();
}
