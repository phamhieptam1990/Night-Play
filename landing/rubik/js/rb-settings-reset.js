/* "Đặt lại mặc định" (V9): hàng chữ đỏ cuối Cài đặt + action sheet xác nhận kiểu iOS + toast "Đã đặt lại".
 * createReset(kit, { apply }) -> { row }. apply() do rb-settings.js cung cấp: đưa mọi cài đặt giao diện về RB.DEFAULTS rồi xoá khoá (không reload).
 * Chỉ khoá trong RB.DEFAULTS.KEYS (+ localStorage theme / rb-fs) bị xoá; tiến độ học, thời gian, huy hiệu nằm ở khoá khác nên được giữ. */
export function createReset(kit, { apply }) {
  const { $ } = kit, wrap = $('div', 'rbst-sheet'); wrap.hidden = true;
  wrap.innerHTML = '<div class="rbst-scrim"></div><div class="rbst-panel rbst-act" role="alertdialog" aria-modal="true" aria-labelledby="rbst-rs-t">' +
    '<div class="rbst-actbox"><p id="rbst-rs-t">Đặt lại mọi cài đặt giao diện? Tiến độ học, thời gian và huy hiệu được giữ nguyên.</p>' +
    '<button type="button" class="rbst-actbtn rbst-red" data-a="ok">Đặt lại mặc định</button></div>' +
    '<button type="button" class="rbst-actbtn rbst-cancel" data-a="no">Huỷ</button></div>';
  document.body.appendChild(wrap);
  const toast = $('div', 'rbst-toast', ''); toast.setAttribute('role', 'status'); toast.hidden = true; document.body.appendChild(toast);
  let back = null, tt = 0;
  function close() { if (wrap.hidden) return; wrap.hidden = true; document.removeEventListener('keydown', onKey, true); if (back && back.focus) back.focus(); }
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...wrap.querySelectorAll('button')], i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  function say(t) { toast.textContent = t; toast.hidden = false; clearTimeout(tt); tt = setTimeout(() => { toast.hidden = true; }, 2200); }
  wrap.querySelector('.rbst-scrim').addEventListener('click', close);
  wrap.querySelector('[data-a="no"]').addEventListener('click', close);
  wrap.querySelector('[data-a="ok"]').addEventListener('click', () => { close(); apply(); say('Đã đặt lại'); });
  const row = $('button', 'rbst-row rbst-reset', '<span class="rbst-lab">Đặt lại mặc định</span>'); row.type = 'button';
  row.addEventListener('click', () => { back = row; wrap.hidden = false; document.addEventListener('keydown', onKey, true); wrap.querySelector('[data-a="no"]').focus(); });
  return { row, close };
}
