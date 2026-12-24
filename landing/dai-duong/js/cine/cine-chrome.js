// Nút của phim tự mờ khi đang kể và không ai chạm ~2,5 giây (lớp .dd-quiet); chạm chỗ trống / rê chuột / phím / focus thì hiện lại.
// Người dùng bàn phím hay trình đọc màn hình (focus thấy được, hoặc bấm không kèm con trỏ) thì giữ nút luôn hiện.
const WAIT = 2500;
export function createChrome({ el, bar, bottom, view }) {
  let telling = false, timer = 0, assist = false, hover = false;
  // nút nằm dưới phụ đề (cột) thì phụ đề hạ đúng bằng chỗ nút bỏ lại; nút đứng riêng (điện thoại ngang) thì không
  const drop = () => el.style.setProperty('--dd-drop', (getComputedStyle(bar).position === 'absolute' ? 0 : bar.offsetHeight + parseFloat(getComputedStyle(bottom).rowGap || 0)) + 'px');
  const quiet = (on) => {
    if (on) drop();
    el.classList.toggle('dd-quiet', on);
  };
  const busy = () => assist || hover || el.querySelector('button:focus-visible') && document.documentElement.classList.contains('dd-kb')
    || document.documentElement.dataset.kpCard === '1' || document.querySelector('.kp-scrim');
  const arm = () => { clearTimeout(timer); if (telling) timer = setTimeout(() => (busy() ? arm() : quiet(true)), WAIT); };
  const wake = () => { quiet(false); arm(); };
  el.addEventListener('focusin', (e) => { if (e.target.matches('button')) wake(); });
  el.addEventListener('click', (e) => { if (e.isTrusted && e.detail === 0) assist = true; if (e.target.closest('button')) wake(); }, true);
  addEventListener('keydown', () => { if (!el.hidden) wake(); }, true);
  // chuột thật (pointerType), không đoán theo bề rộng: rê thì hiện, đứng trên nút thì không mờ, mờ rồi thì ẩn luôn con trỏ
  el.addEventListener('pointermove', (e) => {
    const mouse = e.pointerType === 'mouse'; el.classList.toggle('dd-mouse', mouse);
    hover = mouse && !!e.target.closest('button');
    if (mouse && !e.buttons && (e.movementX || e.movementY)) wake();
  });
  el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { hover = false; el.classList.remove('dd-mouse'); } }, true);
  addEventListener('resize', () => { if (el.classList.contains('dd-quiet')) requestAnimationFrame(drop); });
  return {
    wake,
    tell(on) { on = !!on; if (on === telling) return; telling = on; wake(); },
    get quiet() { return el.classList.contains('dd-quiet'); }
  };
}
