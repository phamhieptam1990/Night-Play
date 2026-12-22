/* rb-sheet.js - sheet kiểu iOS 3 nấc: peek (một dải gọn) / mid / full. Kéo tay nắm hoặc dải peek, chạm tay nắm để đổi nấc.
 * API: RB.sheet = createSheet(parent) -> { el, peek (phần tử dải), body (vùng nội dung cuộn), detent(), setDetent('peek'|'mid'|'full'), show(), hide(), onChange(fn) }.
 * Chiều cao peek đo thật rồi đặt vào biến --sheet-h (khung 3D dừng ngay trên sheet). Chiều cao mid/full tính theo vùng trống giữa nút ← và dải điều khiển. */
export function createSheet(parent) {
  const el = document.createElement('div');
  el.id = 'rb-sheet'; el.dataset.detent = 'peek'; el.hidden = true; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Bài học');
  el.innerHTML = '<button class="rb-sh-grab" type="button" aria-label="Kéo lên để đọc thêm" aria-expanded="false"><i></i></button><div class="rb-sh-peek"></div><div class="rb-sh-body"></div>';
  parent.appendChild(el);
  const grab = el.querySelector('.rb-sh-grab'), peek = el.querySelector('.rb-sh-peek'), body = el.querySelector('.rb-sh-body');
  const listeners = []; let detent = 'peek', drag = null;
  const px = (v) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(v)) || 0;
  const avail = () => { const bottom = el.getBoundingClientRect().bottom; return Math.max(160, bottom - (px('--safe-t') + 76)); };
  const peekH = () => { el.style.height = ''; return peek.offsetHeight; };   // peek đã chừa 22px trên cùng cho tay nắm (nút nổi tuyệt đối)
  const heights = () => ({ peek: peekH(), mid: Math.min(avail(), Math.max(peekH() + 120, Math.round(avail() * 0.55))), full: avail() });
  const refit = () => requestAnimationFrame(() => { const sc = window.RB && window.RB.scene; if (sc && sc.resize) sc.resize(); });   // vùng dùng được đổi -> dựng lại khung nhìn
  function publish() { const v = peekH() + 'px', root = document.documentElement.style; if (root.getPropertyValue('--sheet-h') !== v) { root.setProperty('--sheet-h', v); refit(); } }
  function setDetent(d, quiet) {
    detent = d; el.dataset.detent = d; grab.setAttribute('aria-expanded', String(d !== 'peek'));
    grab.setAttribute('aria-label', d === 'peek' ? 'Kéo lên để đọc thêm' : 'Thu gọn bài học');
    if (d === 'peek') { el.style.height = ''; body.scrollTop = 0; } else el.style.height = heights()[d] + 'px';
    if (!quiet) listeners.forEach((f) => f(d));
  }
  function down(e) {
    if (e.button > 0 || (e.target.closest && e.target.closest('button:not(.rb-sh-grab)'))) return;
    drag = { y: e.clientY, h: el.getBoundingClientRect().height, moved: false, hs: heights() };
    el.classList.add('drag'); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ }
  }
  function move(e) {
    if (!drag) return; const dy = drag.y - e.clientY; if (Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) el.style.height = Math.max(drag.hs.peek, Math.min(drag.hs.full, drag.h + dy)) + 'px';
  }
  function up(e) {
    if (!drag) return; el.classList.remove('drag');
    if (!drag.moved) { setDetent(detent === 'peek' ? 'mid' : 'peek'); drag = null; return; }
    const h = el.getBoundingClientRect().height, d = Object.entries(drag.hs).sort((a, b) => Math.abs(a[1] - h) - Math.abs(b[1] - h))[0][0];
    drag = null; setDetent(d);
  }
  [grab, peek].forEach((n) => { n.addEventListener('pointerdown', down); n.addEventListener('pointermove', move); n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up); });
  grab.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') setDetent(detent === 'peek' ? 'mid' : 'full'); if (e.key === 'ArrowDown') setDetent(detent === 'full' ? 'mid' : 'peek'); });
  new ResizeObserver(() => { if (!el.hidden && detent === 'peek') publish(); }).observe(peek);
  addEventListener('resize', () => { if (!el.hidden) { setDetent(detent, true); publish(); } });
  return {
    el, peek, body, detent: () => detent, setDetent, onChange: (f) => listeners.push(f), publish,
    show() { el.hidden = false; setDetent('peek', true); publish(); },
    hide() { el.hidden = true; document.documentElement.style.removeProperty('--sheet-h'); refit(); }
  };
}
