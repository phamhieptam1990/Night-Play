// Sheet 3 nấc kiểu Apple Maps: kéo bằng tay có quán tính, thả bật nảy theo spring, bo góc/lề đổi liên tục khi kéo lên.
import { S } from './kp-state.js';

export const SIDE = '(orientation: landscape) and (max-height: 500px), (min-width: 900px) and (min-height: 501px)';
const offs = (el, node) => { let y = 0; for (let n = node; n && n !== el; n = n.offsetParent) y += n.offsetTop; return y + node.offsetHeight; };
export function initDetents(el, onChange) {
  const q = (s) => el.querySelector(s);
  let idx = 1, vis = 0, raf = 0, drag = null, H = [120, 300, 500];
  const side = () => matchMedia(SIDE).matches;
  const measure = () => {
    const cs = getComputedStyle(el), tab = parseFloat(cs.bottom) || 49, full = Math.max(160, innerHeight - tab - (parseFloat(cs.getPropertyValue('--sh-top')) || 76)), cap = 0.66 * (innerHeight - tab);
    const small = Math.min(full, offs(el, q('.kp-sh-head')) + 14);
    let mid = small + 80;
    for (const s of ['.kp-tiles', '.kp-sum', '.kp-card-act']) { const n = q(s); if (n && offs(el, n) + 16 <= cap) { mid = offs(el, n) + 16; break; } }
    if (mid > cap) mid = cap;
    H = [small, Math.min(full, Math.max(mid, small + 70)), full];
  };
  const apply = (v) => {
    vis = v;
    if (side()) { el.style.removeProperty('--sh-h'); return; }
    const p = Math.max(0, Math.min(1, (v - H[1]) / Math.max(1, H[2] - H[1])));
    el.style.setProperty('--sh-h', v + 'px'); el.style.setProperty('--sh-r', 38 - 28 * p + 'px'); el.style.setProperty('--sh-in', 8 - 8 * p + 'px');
  };
  const near = (v) => H.reduce((b, x, i) => (Math.abs(x - v) < Math.abs(H[b] - v) ? i : b), 0);
  function spring(to, v0) {
    cancelAnimationFrame(raf);
    if (S.reduceMotion || side()) { apply(to); return; }
    let x = vis, v = v0, last = performance.now();
    const k = 230, c = 24;
    const step = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      v += (-k * (x - to) - c * v) * dt; x += v * dt; apply(Math.min(H[2], x));
      if (Math.abs(v) > 6 || Math.abs(x - to) > 0.4) raf = requestAnimationFrame(step); else apply(to);
    };
    raf = requestAnimationFrame(step);
  }
  function set(i, instant, v0 = 0) {
    idx = Math.max(0, Math.min(2, i)); el.dataset.detent = String(idx);
    if (instant) { cancelAnimationFrame(raf); apply(H[idx]); } else spring(H[idx], v0);
    onChange?.(idx);
  }
  // --- kéo ---
  const begin = (y, e) => {
    if (side() || e.target.closest('input')) return;
    cancelAnimationFrame(raf); drag = { y0: y, v0: vis, mode: null, head: !!e.target.closest('.kp-grip,.kp-card-nav,.kp-sh-head'), s: [[performance.now(), y]] };
  };
  const move = (y, e) => {
    if (!drag) return; const dy = y - drag.y0, sc = q('.kp-card-body');
    if (!drag.mode) {
      if (Math.abs(dy) < 6) return;
      drag.mode = idx < 2 || drag.head || (dy > 0 && sc.scrollTop <= 0) ? 'sheet' : 'scroll';
      if (drag.mode === 'sheet') { drag.y0 = y; drag.v0 = vis; }
    }
    if (drag.mode !== 'sheet') return;
    if (e.cancelable) e.preventDefault();
    let v = drag.v0 - (y - drag.y0);
    if (v > H[2]) v = H[2] + (v - H[2]) * 0.15; if (v < H[0]) v = H[0] - (H[0] - v) * 0.25;
    apply(Math.min(H[2] + 14, v)); drag.s.push([performance.now(), y]); if (drag.s.length > 6) drag.s.shift();
  };
  const end = () => {
    if (!drag) return; const d = drag; drag = null; if (d.mode !== 'sheet') return;
    const a = d.s[0], b = d.s[d.s.length - 1], vy = b[0] > a[0] ? ((b[1] - a[1]) / (b[0] - a[0])) * 1000 : 0; // px/s, + = xuống
    const i = near(vis - vy * 0.18); set(i, false, -vy);
    el._swallow = true; setTimeout(() => { el._swallow = false; }, 350);
  };
  el.addEventListener('touchstart', (e) => begin(e.touches[0].clientY, e), { passive: true });
  el.addEventListener('touchmove', (e) => move(e.touches[0].clientY, e), { passive: false });
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  el.addEventListener('mousedown', (e) => { if (!e.target.closest('.kp-grip,.kp-sh-head')) return; begin(e.clientY, e); const mm = (ev) => move(ev.clientY, ev), mu = () => { end();
    removeEventListener('mousemove', mm); removeEventListener('mouseup', mu); }; addEventListener('mousemove', mm); addEventListener('mouseup', mu); });
  addEventListener('resize', () => { if (!el.hidden) { measure(); apply(side() ? 0 : H[idx]); } });
  return {
    get idx() { return idx; },
    refresh() { measure(); apply(side() ? 0 : H[idx]); },
    set(i, instant) { measure(); set(i, instant); },
    cycle() { measure(); set(idx === 0 ? 1 : idx === 1 ? 2 : 1); }
  };
}
