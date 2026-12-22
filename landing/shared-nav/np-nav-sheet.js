// Mobile / iPad dọc (<900px): bấm mục có menu thì mở SHEET kính từ đáy (1 cột, thẻ nổi bật nhỏ). Đóng: vuốt xuống ở thanh kéo, chạm ngoài, nút X, Esc.
import { mount, closeOv } from './np-nav-overlay.js';
import { NAV, sheetBody } from './np-nav-mega.js';
import { icon } from './np-nav-icons.js';
import { tx, pick } from './np-nav-i18n.js';

export function openMenuSheet(id, lang, opener) {
  const m = NAV.find((x) => x.id === id); if (!m) return;
  const el = mount('menu', '<div class="np-panel np-sheet np-msheet" data-m="' + m.id + '"><div class="np-top"><div class="np-grab" aria-hidden="true"></div><div class="np-sh-h"><h2 class="np-h2">' + pick(m.label, lang)
    + '</h2><button type="button" class="np-x" data-x="1" aria-label="' + tx(lang, 'close') + '">' + icon('close') + '</button></div></div><div class="np-sb">' + sheetBody(m, lang) + '</div></div>', opener);
  const panel = el.querySelector('.np-panel'), top = el.querySelector('.np-top'); let y0 = null, dy = 0;
  top.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
  top.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
  top.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; panel.style.transition = ''; if (dy > 70) closeOv(); else panel.style.transform = ''; });
  setTimeout(() => { const f = el.querySelector('.np-mi'); if (f) f.focus({ preventScroll: true }); }, 40);
}
