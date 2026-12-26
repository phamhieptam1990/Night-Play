// Cài đặt lưu localStorage 'tt-set' + áp lên <html> (theme, cỡ chữ, giảm chuyển động, ngôn ngữ). Khoá lưu tách theo địa điểm để engine dùng lại.
export const KEY = 'tt-set';
export const DEFAULTS = { lang: 'vi', theme: 'dark', fs: 1, reduceMotion: false, battery: false, tod: 'night', audio: true, vMusic: 0.6, vSfx: 0.8, vNarr: 1, narr: true,
  walkSpeed: 1, role: null, rolesDone: [], lastZone: null, ob: false };   // role {id, i}: vai đang đi và số điểm đã qua; lastZone: khu cuối đã đứng; ob: đã xem hướng dẫn lần đầu
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
export const S = { ...DEFAULTS, ...load() };
// ?lang=vi|en (từ trang tiếng Anh) ưu tiên hơn lựa chọn cũ: ghi vào cài đặt rồi dọn khỏi URL
(() => {
  const u = new URL(location.href), q = u.searchParams.get('lang'); if (!q) return;
  if (q === 'vi' || q === 'en') { S.lang = q; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* riêng tư */ } }
  u.searchParams.delete('lang'); try { history.replaceState(null, '', u.pathname + u.search + u.hash); } catch { /* bỏ qua */ }
})();
const subs = new Set();
export const onChange = (fn) => { subs.add(fn); return () => subs.delete(fn); };
const dark = matchMedia('(prefers-color-scheme: dark)');
export function applySettings() {
  const d = document.documentElement.dataset;
  d.ttTheme = S.theme === 'auto' ? (dark.matches ? 'dark' : 'light') : S.theme;
  d.ttFs = String(S.fs);
  d.ttMotion = S.reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'full';
  document.documentElement.lang = S.lang;
}
export function setSetting(patch) {
  Object.assign(S, patch);
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* chế độ riêng tư: bỏ qua */ }
  applySettings();
  subs.forEach((fn) => fn(patch));
}
dark.addEventListener?.('change', applySettings);
applySettings();
