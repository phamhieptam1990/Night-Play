// Mở popup chọn hiện tượng theo URL: /vu-tru/#fxmenu (từ menu chung) và khi hash đổi lúc đang ở app. Đóng popup thì dọn hash.
import { openFxMenu } from './vt-ui-fxmenu.js';

const isFx = () => location.hash === '#fxmenu';
const clean = () => { if (isFx()) history.replaceState(null, '', location.pathname + location.search); };
function openIt() {
  if (!isFx()) return;
  openFxMenu(null);
  // onClose do openFxMenu không nhận: theo dõi scrim biến mất để dọn hash
  const iv = setInterval(() => { if (!document.querySelector('.vt-scrim')) { clearInterval(iv); clean(); } }, 400);
}
export function initFxHash() {
  const load = document.getElementById('vt-load');
  const go = () => { if (!load || load.classList.contains('vt-done')) return openIt(); const mo = new MutationObserver(() => { if (load.classList.contains('vt-done')) { mo.disconnect(); setTimeout(openIt, 300); } }); mo.observe(load, { attributes: true, attributeFilter: ['class'] }); };
  go();
  window.addEventListener('hashchange', () => { if (isFx()) openIt(); });
}
