/* Kho tuỳ chọn chung trong localStorage 'rb-set' (JSON). API: get(key, mặc định) · set(key, giá trị) · RB.set. Mặc định chung: rb-defaults.js. Dùng cho bộ màu, con quay, hiệu ứng. */
import { values as DEF } from './rb-defaults.js';
const KEY = 'rb-set';
function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
export const get = (k, d) => { const v = read()[k]; return v !== undefined ? v : DEF[k] !== undefined ? DEF[k] : d; };   // chưa có giá trị: mặc định chung (rb-defaults.js) rồi tới d
export function set(k, v) {
  const o = read(); o[k] = v;
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* bộ nhớ đầy hoặc bị chặn: bỏ qua */ }
  dispatchEvent(new CustomEvent('rb:set', { detail: { key: k, value: v } }));
}
export function unset(keys) {   // xoá khoá (Đặt lại mặc định)
  const o = read(); keys.forEach((k) => { delete o[k]; });
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* bỏ qua */ }
  dispatchEvent(new CustomEvent('rb:set', { detail: { key: '*', value: null } }));
}
window.RB = window.RB || {}; window.RB.set = { get, set, unset };
