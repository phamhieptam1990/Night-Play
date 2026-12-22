/* Menu ⋯ của dải nút tab Chơi (kiểu menu ngữ cảnh iOS): gom nút ít dùng ra khỏi vùng khối và hàng nút chật: Làm lại (#rb-b-redo) và Bóc khối (#rb-peel).
 * Thêm mục Luyện tập & huy hiệu (RB.hub.open) và Thử thách hôm nay (RB.daily.open nếu có). Hai nút gốc được DỜI NGUYÊN (giữ id, trình nghe, trạng thái disabled/aria-
 * pressed) vào menu và thêm nhãn chữ. Đóng khi chạm ngoài, Esc hoặc chọn mục.
 * API: RB.more = { open(), close(), isOpen() }. Chuỗi EN nằm trong rb-keypad-i18n.js. */
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
const DOTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/></svg>';

export function createMore() {
  const bar = document.getElementById('rb-bar-play'), redo = document.getElementById('rb-b-redo'), peel = document.getElementById('rb-peel'); if (!bar || !redo || !peel) return null;
  const btn = $('button', 'rb-cb rb-round', DOTS), menu = $('div', 'rb-more'); let open = false;
  btn.type = 'button'; btn.id = 'rb-b-more'; btn.setAttribute('aria-label', 'Thêm: làm lại, bóc khối'); btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
    btn.title = 'Thêm';
  menu.id = 'rb-more'; menu.hidden = true; menu.setAttribute('role', 'menu'); menu.setAttribute('aria-label', 'Thêm');
  [[redo, 'Làm lại'], [peel, 'Bóc khối']].forEach(([b, t]) => { b.appendChild($('span', 'rb-ml', t)); b.setAttribute('role', 'menuitem'); b.removeAttribute('data-label'); menu.appendChild(b); });
  const item = (label, ico, fn) => {
    const b = $('button', 'rb-mi', '<svg viewBox="0 0 24 24" aria-hidden="true">' + ico + '</svg><span class="rb-ml">' + label + '</span>');
    b.type = 'button'; b.setAttribute('role', 'menuitem'); b.addEventListener('click', () => fn(window.RB)); return b;
  };
  const CUP = '<path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H5v1a3 3 0 003 3M16 6h3v1a3 3 0 01-3 3M12 13v4M8.5 20h7"/>';
  const CAL = '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/>';
  menu.insertBefore(item('Luyện tập & huy hiệu', CUP, (R) => { if (R.hub && R.hub.open) R.hub.open(); }), menu.firstChild);
  menu.insertBefore(item('Thử thách hôm nay', CAL, (R) => { if (R.daily && R.daily.open) R.daily.open(); }), menu.children[1]);
  bar.appendChild(btn); document.body.appendChild(menu);
  const set = (v) => { open = v; menu.hidden = !v; btn.setAttribute('aria-expanded', String(v)); btn.classList.toggle('on', v); };
  btn.addEventListener('click', () => set(!open));
  menu.addEventListener('click', () => setTimeout(() => set(false), 0));
  addEventListener('pointerdown', (e) => { if (open && !e.target.closest('#rb-more, #rb-b-more')) set(false); }, true);
  addEventListener('keydown', (e) => { if (open && e.key === 'Escape') { set(false); btn.focus(); } });
  new MutationObserver(() => { if (open && document.body.dataset.tab !== 'choi') set(false); }).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  const api = { open: () => set(true), close: () => set(false), isOpen: () => open };
  window.RB.more = api; return api;
}
