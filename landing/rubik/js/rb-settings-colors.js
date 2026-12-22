/* Sheet "Bộ màu khối" (kiểu iOS): thẻ lướt ngang, mỗi thẻ một khối thu nhỏ theo bộ màu + kiểu khối đang chọn. Chạm thẻ = đổi màu khối ngay.
 * createColorSheet(kit, host) -> { open(), close() }. Esc / chạm nền / nút Xong để đóng; trả tiêu điểm về nút mở. */
import { isoCube } from './rb-settings-preview.js';

export function createColorSheet(kit, host) {
  const { $ } = kit, RB = window.RB, wrap = $('div', 'rbst-sheet'); wrap.hidden = true;
  wrap.innerHTML = '<div class="rbst-scrim"></div><div class="rbst-panel" role="dialog" aria-modal="true" aria-labelledby="rbst-cs-t"><div class="rbst-grab" aria-hidden="true"></div>' +
    '<div class="rbst-ph"><h3 id="rbst-cs-t">Bộ màu khối</h3><button type="button" class="rbst-done">Xong</button></div><div class="rbst-cards" role="radiogroup" aria-labelledby="rbst-cs-t"></div>' +
    '<p class="rbst-foot">Lướt ngang để xem, chạm để đổi. Bộ Mù màu thêm hoa văn lên từng ô.</p></div>';
  host.appendChild(wrap);
  const box = wrap.querySelector('.rbst-cards'), panel = wrap.querySelector('.rbst-panel'); let back = null;
  const cards = RB.themes.list.map((t) => {
    const b = $('button', 'rbst-card', '<span class="rbst-cv"></span><span class="rbst-cn">' + t.label + '</span>'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = t.id;
    b.addEventListener('click', () => { RB.themes.set(t.id); kit.sync(); }); box.appendChild(b); return b;
  });
  function draw() {
    const st = RB.cubeStyle ? RB.cubeStyle.get() : {};
    cards.forEach((b, i) => { const t = RB.themes.list[i]; b.querySelector('.rbst-cv').innerHTML = isoCube(t.colors, st, { patterns: t.patterns }); b.setAttribute('aria-checked',
      String(t.id === RB.themes.get())); });
  }
  kit.syncs.push(draw); draw();
  function close() { if (wrap.hidden) return; wrap.hidden = true; document.removeEventListener('keydown', onKey, true); if (back && back.focus) back.focus(); }
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('button')], i = f.indexOf(document.activeElement);   // giữ tiêu điểm trong sheet
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  wrap.querySelector('.rbst-scrim').addEventListener('click', close); wrap.querySelector('.rbst-done').addEventListener('click', close);
  return {
    open() {
      back = document.activeElement; draw(); wrap.hidden = false; document.addEventListener('keydown', onKey, true);
      const on = cards.find((b) => b.getAttribute('aria-checked') === 'true') || cards[0]; on.focus({ preventScroll: true }); on.scrollIntoView({ inline: 'center', block: 'nearest' });
    },
    close
  };
}
