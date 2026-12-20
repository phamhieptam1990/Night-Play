// Hiệu ứng chữ: số chạy lên, dòng hiện so le. Tắt hẳn khi giảm chuyển động.
import { S } from './vt-ui-state.js';

export const motionOff = () => S.reduceMotion;
export function countUp(el, to, fmt, ms = 950) {
  cancelAnimationFrame(el._raf || 0);
  el.textContent = fmt(to);
  if (motionOff() || !isFinite(to) || to === 0) return;
  const t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(k >= 1 ? to : to * e);
    if (k < 1) el._raf = requestAnimationFrame(step);
  };
  el.textContent = fmt(0);
  el._raf = requestAnimationFrame(step);
}
// Gán thứ tự để CSS làm hiệu ứng hiện so le (--i).
export function stagger(els, start = 0) {
  els.forEach((el, i) => { el.classList.add('vt-rv'); el.style.setProperty('--i', String(start + i)); });
}
