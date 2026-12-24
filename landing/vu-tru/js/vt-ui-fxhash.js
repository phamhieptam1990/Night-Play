// Mở theo URL: /vu-tru/#fxmenu (popup chọn hiện tượng, từ menu chung) và /vu-tru/#su-kien (mở thẳng sự kiện đang/sắp diễn ra gần nhất).
import { openFxMenu, ensureFx, startFx } from './vt-ui-fxmenu.js';
import { nearest } from './vt-events.js';

const isFx = () => location.hash === '#fxmenu';
const clean = () => { if (isFx()) history.replaceState(null, '', location.pathname + location.search); };
async function openEvent() {
  history.replaceState(null, '', location.pathname + location.search);
  await ensureFx();
  if (window.__vt) await window.__vt.sys.ready;
  const x = nearest();
  if (x) startFx(x.ev.fx, x.ev.opts);
}
const isSk = () => location.hash === '#su-kien';
function openIt() {
  if (isSk()) return openEvent();
  if (!isFx()) return;
  openFxMenu(null);
  // onClose do openFxMenu không nhận: theo dõi scrim biến mất để dọn hash
  const iv = setInterval(() => { if (!document.querySelector('.vt-scrim')) { clearInterval(iv); clean(); } }, 400);
}
export function initFxHash() {
  const load = document.getElementById('vt-load');
  const go = () => { if (!load || load.classList.contains('vt-done')) return openIt(); const mo = new MutationObserver(() => { if (load.classList.contains('vt-done')) { mo.disconnect(); setTimeout(openIt, 300); } }); mo.observe(load, { attributes: true, attributeFilter: ['class'] }); };
  go();
  window.addEventListener('hashchange', () => { if (isFx() || isSk()) openIt(); });
}
