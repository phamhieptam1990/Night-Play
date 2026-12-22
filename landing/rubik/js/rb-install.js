/* V20: mời cài PWA. Chỉ từ LẦN DÙNG THỨ 2 (đếm phiên trong localStorage 'rb-visits'), chưa cài (display-mode: standalone), chưa tắt ('rb-install-off').
 * Android/desktop: bắt beforeinstallprompt, nút "Cài" gọi prompt(). iOS Safari: hướng dẫn "Chia sẻ > Thêm vào MH chính". Tắt được (×) và có nút trong Cài đặt > Hiệu năng.
 * API: RB.install = { canPrompt(), isIos(), standalone(), show(force), visits() }. */
import { get, set } from './rb-set.js';
import { notice } from './rb-notice.js';

export function createInstall() {
  let ev = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let visits = +get('visits', 0) || 0;
  try { if (!sessionStorage.getItem('rb-visit')) { sessionStorage.setItem('rb-visit', '1'); visits++; set('visits', visits); } } catch (e) { /* bỏ qua */ }
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ev = e; });
  function show(force) {
    if (standalone() || (!force && (get('install-off', false) || visits < 2))) return false;
    const onClose = () => set('install-off', true);
    if (ev) {
      notice({ id: 'rb-install', text: 'Cài Rubik 3D lên màn hình chính để mở nhanh, chơi cả khi mất mạng.', action: 'Cài', ms: 14000, onClose,
        onAction: () => { const p = ev; ev = null; p.prompt(); } });
      return true;
    }
    if (isIos()) { notice({ id: 'rb-install', text: 'Bấm nút Chia sẻ rồi chọn "Thêm vào MH chính" để mở như một ứng dụng.', ms: 16000, onClose }); return true; }
    return false;
  }
  const api = { canPrompt: () => !!ev, isIos, standalone, show, visits: () => visits };
  window.RB.install = api;
  setTimeout(() => show(false), 6000);
  return api;
}
