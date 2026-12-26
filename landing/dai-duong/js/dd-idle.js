// Giao diện cảnh chung tự mờ sau 4 giây không chạm (thanh độ sâu, tab bar, linh vật) cho cảnh biển chiếm trọn khung.
// Chạm/phím/cuộn là hiện lại ngay. KHÔNG mờ khi đang đi bằng bàn phím hay trình đọc màn hình, hoặc đang mở sheet/thẻ.
import { S } from '../../kham-pha/engine/js/kp-state.js';

const WAIT = 4000;
export function initIdle(root) {
  let timer = 0, assist = false;
  const busy = () => assist || document.querySelector('.kp-scrim, dialog[open]') || document.documentElement.dataset.kpCard === '1'
    || root.querySelector(':focus-visible');
  const sleep = () => { if (busy()) return arm(); root.classList.add('dd-idle'); };
  const arm = () => { clearTimeout(timer); timer = setTimeout(sleep, WAIT); };
  const wake = () => { root.classList.toggle('dd-instant', !!S.reduceMotion); root.classList.remove('dd-idle'); arm(); };
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchstart']) addEventListener(type, wake, { capture: true, passive: true });
  addEventListener('keydown', wake, true);
  // bấm không kèm con trỏ (bàn phím, VoiceOver/TalkBack) hoặc focus không do chạm: từ đó giữ rõ luôn
  root.addEventListener('click', (e) => { if (e.detail === 0 && e.isTrusted) assist = true; wake(); }, true);
  root.addEventListener('focusin', wake);
  addEventListener('dd:cine', wake);
  arm();
}
