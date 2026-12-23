// Điện thoại (<600px): bấm mục có menu thì mở SHEET kính từ đáy (1 cột). Hàng chip nhóm dính đầu (bấm nhảy tới nhóm, tự sáng theo vị trí cuộn).
// Đóng: vuốt xuống ở phần đầu, chạm ngoài, nút X, Esc.
import { mount, closeOv } from './np-nav-overlay.js';
import { NAV, sheetBody } from './np-nav-mega.js';
import { icon } from './np-nav-icons.js';
import { tx, pick } from './np-nav-i18n.js';

// Chip nhóm: tên IN HOA trong nav-data.json -> Title Case từng từ (Học Vui, Vũ Trụ); "học" đứng sau từ đầu giữ thường (Tin học). Tên có hoa/thường sẵn giữ nguyên.
const cap = (t) => { t = t.trim(); if (t !== t.toUpperCase()) return t; return t.toLowerCase().split(' ').map((w, i) => (i && w === 'học') ? w : w.charAt(0).toUpperCase() + w.slice(1)).join(' '); };

export function openMenuSheet(id, lang, opener) {
  const m = NAV.find((x) => x.id === id); if (!m) return;
  const el = mount('menu', '<div class="np-panel np-sheet np-msheet" data-m="' + m.id + '"><div class="np-top"><div class="np-grab" aria-hidden="true"></div><div class="np-sh-h"><h2 class="np-h2">' + pick(m.label, lang)
    + '</h2><button type="button" class="np-x" data-x="1" aria-label="' + tx(lang, 'close') + '">' + icon('close') + '</button></div></div><div class="np-sb">' + sheetBody(m, lang) + '</div></div>', opener, { id: m.id });
  const panel = el.querySelector('.np-panel'), top = el.querySelector('.np-top'), cols = [...el.querySelectorAll('.np-col')]; let y0 = null, dy = 0;
  if (cols.length > 1) { // chip nhóm
    const bar = document.createElement('div'); bar.className = 'np-tabs'; bar.setAttribute('role', 'tablist');
    bar.innerHTML = cols.map((c, i) => '<button type="button" class="np-tab-i" role="tab" data-i="' + i + '">' + cap(c.querySelector('.np-ct').textContent) + '</button>').join('');
    const thumb = document.createElement('span'); thumb.className = 'np-tab-t'; thumb.setAttribute('aria-hidden', 'true'); bar.prepend(thumb); top.append(bar);
    const chips = [...bar.querySelectorAll('.np-tab-i')]; let cur = -1;
    const set = (k, instant) => { k = Math.max(0, Math.min(cols.length - 1, k)); cols.forEach((c, i) => { c.dataset.on = i === k ? '1' : '0'; c.inert = i !== k; });
      chips.forEach((b, i) => { if (i === k) { b.setAttribute('aria-current', 'true'); thumb.style.width = (b.offsetWidth - 22) + 'px'; thumb.style.transform = 'translateX(' + (b.offsetLeft + 11) + 'px)';
        bar.scrollTo({ left: b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2, behavior: 'auto' }); } else b.removeAttribute('aria-current'); });
      panel.dataset.tab = k; if (k !== cur) panel.scrollTop = 0; cur = k; top.classList.remove('np-edge'); };
    panel.addEventListener('scroll', () => top.classList.toggle('np-edge', panel.scrollTop > 2), { passive: true });
    panel.classList.add('np-tabbed'); set(0);
    bar.addEventListener('click', (e) => { const b = e.target.closest('.np-tab-i'); if (b) set(+b.dataset.i); });
    let sx = 0, sy2 = 0; // vuốt ngang trên danh sách để đổi tab
    panel.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy2 = e.touches[0].clientY; }, { passive: true });
    panel.addEventListener('touchend', (e) => { if (e.target.closest('.np-top')) return; const dx = e.changedTouches[0].clientX - sx, dy2 = e.changedTouches[0].clientY - sy2;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy2)) set(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  }
  top.addEventListener('touchstart', (e) => { if (e.target.closest('.np-tabs')) return; y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
  top.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); panel.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
  top.addEventListener('touchend', () => { if (y0 == null) return; y0 = null; panel.style.transition = ''; if (dy > 70) closeOv(); else panel.style.transform = ''; });
  setTimeout(() => { const f = el.querySelector('.np-mi'); if (f) f.focus({ preventScroll: true }); }, 40);
}
