// Hành vi mega-menu/popover (thanh trên >=600px): hover mở sau 120ms, bấm mở/đóng, Esc/bấm ngoài/rời panel đóng, bàn phím đủ (Tab, mũi tên, Esc). <600px: mở sheet (np-nav-sheet.js).
const FOCUS = '.np-mi, .np-feat, .np-sa';
export function bindExplore(nav, mega, openSheet) {
  const desk = matchMedia('(min-width: 600px)'), hov = matchMedia('(hover: hover) and (pointer: fine)');
  let cur = null, how = '', tIn = 0, tOut = 0;
  const btn = (id) => nav.querySelector('.np-gb[data-m="' + id + '"]');
  const btns = () => [...nav.querySelectorAll('.np-items .np-it')];
  const list = () => [...mega.querySelectorAll('.np-mp[data-m="' + cur + '"] :is(' + FOCUS + ')')];
  function setOpen(id, h) {
    clearTimeout(tIn); clearTimeout(tOut);
    nav.querySelectorAll('.np-gb').forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.m === id)));
    if (id) { nav.dataset.open = id; mega.dataset.open = id; how = h || 'click'; } else { delete nav.dataset.open; delete mega.dataset.open; how = ''; }
    mega.querySelectorAll('.np-mp').forEach((x) => { x.hidden = x.dataset.m !== id; });
    cur = id;
  }
  const close = (focusBtn) => { const id = cur; setOpen(null); if (focusBtn && id && btn(id)) btn(id).focus(); };
  const inside = (n) => n && (nav.contains(n) || mega.contains(n));
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('.np-gb'); if (!b) return;
    if (!desk.matches) return openSheet(b.dataset.m, b);
    if (cur === b.dataset.m) { if (how === 'hover') { how = 'click'; return; } return close(); }
    setOpen(b.dataset.m, 'click'); if (e.detail === 0) list()[0].focus(); // bàn phím: vào mục đầu
  });
  nav.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse' || !hov.matches || !desk.matches) return;
    const b = e.target.closest('.np-gb');
    if (!b) { if (cur && how === 'hover' && !e.target.closest('.np-gb')) tOut = setTimeout(() => setOpen(null), 180); return; }
    clearTimeout(tOut); if (cur === b.dataset.m) return;
    clearTimeout(tIn); const go = () => setOpen(b.dataset.m, 'hover'); if (cur) go(); else tIn = setTimeout(go, 120);
  });
  const leave = (e) => {
    if (e.pointerType !== 'mouse') return; clearTimeout(tIn);
    if (cur && how === 'hover' && !inside(e.relatedTarget)) tOut = setTimeout(() => setOpen(null), 180);
  };
  nav.addEventListener('pointerout', (e) => { if (e.target.closest('.np-gb') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.np-gb'))) leave(e); });
  mega.addEventListener('pointerout', leave);
  mega.addEventListener('pointerover', () => clearTimeout(tOut));
  mega.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) close(false); });
  document.addEventListener('pointerdown', (e) => { if (cur && !inside(e.target)) close(false); });
  document.addEventListener('keydown', (e) => {
    if (!cur) return; const k = e.key, a = document.activeElement;
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return; }
    const L = list(), i = L.indexOf(a), onBtn = a && a.classList && a.classList.contains('np-gb');
    if (k === 'ArrowDown' || k === 'ArrowUp') { if (!L.length) return; e.preventDefault(); L[i < 0 ? (k === 'ArrowDown' ? 0 : L.length - 1) : (i + (k === 'ArrowDown' ? 1 : L.length - 1)) % L.length].focus(); }
    else if ((k === 'ArrowRight' || k === 'ArrowLeft') && onBtn) { const B = btns(), j = B.indexOf(a), n = B[(j + (k === 'ArrowRight' ? 1 : B.length - 1)) % B.length]; e.preventDefault(); n.focus(); if (n.classList.contains('np-gb')) setOpen(n.dataset.m, 'click'); else setOpen(null); }
    else if ((k === 'ArrowRight' || k === 'ArrowLeft') && i >= 0 && a.classList.contains('np-tile')) { e.preventDefault(); L[(i + (k === 'ArrowRight' ? 1 : L.length - 1)) % L.length].focus(); }
    else if (k === 'Home' && i >= 0) { e.preventDefault(); L[0].focus(); } else if (k === 'End' && i >= 0) { e.preventDefault(); L[L.length - 1].focus(); }
    else if (k === 'Tab' && onBtn && !e.shiftKey && L.length) { e.preventDefault(); L[0].focus(); }
    else if (k === 'Tab' && e.shiftKey && i === 0) { e.preventDefault(); btn(cur).focus(); }
    else if (k === 'Tab' && !e.shiftKey && i === L.length - 1) { const id = cur; setOpen(null); btn(id).focus(); } // hết panel: đóng, Tab tiếp sang mục sau của thanh
  }, true);
  addEventListener('resize', () => { if (cur && !desk.matches) close(false); });
  let sy = null; // vuốt lên (cảm ứng) ở nền mờ hoặc đầu popover thì đóng
  mega.addEventListener('touchstart', (e) => { const w = mega.querySelector('.np-mwrap'); sy = e.target.closest('.np-mscrim') || (w && w.scrollTop <= 0) ? e.touches[0].clientY : null; }, { passive: true });
  mega.addEventListener('touchend', (e) => { if (sy != null && e.changedTouches[0].clientY - sy < -60) close(false); sy = null; }, { passive: true });
  // đèn rọi theo con trỏ trên mục + thẻ nổi bật
  let raf = 0, tgt = null, px = 0, py = 0;
  mega.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return; tgt = e.target.closest('.np-mi, .np-feat'); if (!tgt) return; px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; const r = tgt.getBoundingClientRect(); tgt.style.setProperty('--mx', Math.round(px - r.left) + 'px'); tgt.style.setProperty('--my', Math.round(py - r.top) + 'px'); });
  }, { passive: true });
  return { close, isOpen: () => !!cur };
}
