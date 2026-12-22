/* Rung nhẹ (navigator.vibrate, Android). Tắt: RB.set 'haptic' = false (tab Cài đặt). iOS Safari không hỗ trợ -> bỏ qua. */
import { get } from './rb-set.js';
let last = 0;
export function tick(ms = 8) {
  try {
    if (!navigator.vibrate || get('haptic', true) === false) return;
    const n = performance.now(); if (n - last < 60) return; last = n;
    navigator.vibrate(ms);
  } catch (e) { /* bỏ qua */ }
}
