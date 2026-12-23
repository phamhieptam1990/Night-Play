// Nút nổi "Thử máy móc" trong HUD khi đứng đúng khu 3D: đài chỉ huy → điện báo, Marconi → Morse, tổ chim → chuông, buồng nồi hơi → xúc than, vách kín nước → cửa kín nước.
// Chỉ NGHE sự kiện tt:zone (không đụng tt-int-*); mở lớp Máy móc bằng sự kiện tt-act {page}. Khe BR2: xếp ngay trên nút ngữ cảnh BR (css/tt-hud.css).
import { h } from './tt-dom.js';
import { onChange } from './tt-state.js';
import { t } from './tt-i18n.js';
import { TTHud } from './tt-hud.js';

const MAP = { captain: 'tel', marconi: 'mor', 'crows-nest': 'nest', boiler: 'boil', watertight: 'door' };
export function initMachineFab(root) {
  let zone = null, page = null;
  const b = h('button', { class: 'tt-glass tt-mfab', type: 'button', hidden: true, onclick: () => { if (page) document.dispatchEvent(new CustomEvent('tt-act', { detail: { page } })); } });
  const lab = h('span', { class: 'tt-mfab-t' }); b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/></svg>'; b.append(lab);
  root.append(b); TTHud.slot('BR2', b, 4);
  const upd = () => {
    page = MAP[zone] || null; b.hidden = !page;
    if (page) { lab.textContent = t('mf.' + page); b.setAttribute('aria-label', lab.textContent); b.dataset.page = page; }
  };
  // xếp ngay trên nút ngữ cảnh (cao thay đổi theo cỡ chữ: chữ lớn xuống nhiều dòng), không có thì về vị trí CSS mặc định
  let raf = 0;
  const place = () => { raf = 0; const c = root.querySelector('.tt-ctx:not([hidden])'), r = root.getBoundingClientRect(), cr = c && c.getBoundingClientRect();
    b.style.bottom = cr && cr.height > 1 ? Math.round(r.bottom - cr.top + 8) + 'px' : ''; };
  const sched = () => { if (!raf) raf = requestAnimationFrame(place); };
  new MutationObserver(sched).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  if (window.ResizeObserver) new ResizeObserver(sched).observe(root); addEventListener('resize', sched);
  addEventListener('tt:zone', (e) => { zone = e.detail?.id || null; upd(); });
  addEventListener('tt-act-opened', () => { b.hidden = true; }); addEventListener('tt-act-closed', upd);
  onChange((p) => { if ('lang' in p) upd(); });
  return b;
}
