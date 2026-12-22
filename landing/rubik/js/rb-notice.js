/* Thẻ thông báo nhỏ có nút hành động, dùng chung (V20: hạ chất lượng, mời cài PWA). Nằm trên hàng nút điều khiển, chỉ ở tab Chơi.
 * notice({ id, text, action, onAction, onClose, ms }) -> { close() }. Một lúc chỉ một thẻ; thẻ mới thay thẻ cũ. */
let cur = null;
export function notice(o) {
  if (cur) cur.close();
  const el = document.createElement('div'); el.className = 'rb-notice'; el.id = o.id || 'rb-notice'; el.setAttribute('role', 'status');
  const p = document.createElement('p'); p.textContent = o.text; el.appendChild(p);
  const mk = (cls, label, fn, aria) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label;
    if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); el.appendChild(b); return b;
  };
  let timer = 0, done = false;
  const api = { close(user) { if (done) return; done = true; clearTimeout(timer); el.remove(); if (cur === api) cur = null; if (user && o.onClose) o.onClose(); } };
  if (o.action) mk('rb-notice-act', o.action, () => { if (o.onAction) o.onAction(); api.close(false); });
  mk('rb-notice-x', '×', () => api.close(true), 'Đóng');
  document.body.appendChild(el); cur = api;
  if (o.ms) timer = setTimeout(() => api.close(false), o.ms);
  return api;
}
