/* rb-lesson-tools.js - công cụ cho bài học (pha "Tới bạn" + pha xem): Bàn phím ký hiệu (RB.keypad) và nút con mắt xem mặt khuất (RB.xray.bindHold), CÙNG component nút tròn
 * .rb-cb.rb-round của tab Chơi (không bản sao). Bàn phím mở: thẻ bài + khối dồn lên trên bàn phím (css/rb-lesson-tools.css), hàng nút của bài ẩn như hàng nút tab Chơi,
 * nút con mắt nổi (#rb-xray-btn) hiện lại; nước từ bàn phím đi qua RB.input.userMove -> commit 'user' nên rb-lesson-run.js tính vào mục tiêu như nước kéo.
 * API: createLessonTools({ ctl, sheet }) -> { keysBtn, eyeBtn, eyePlayer, closeKeys(), keysOpen(), setHint(bool) }. ctl = #rb-lesson-ctl (đã có nút hoàn tác/làm lại/gợi ý). */
export const ICON = {
  keys: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
const lang = () => (window.RB.i18n && window.RB.i18n.lang) || document.documentElement.lang || 'vi';
const tr = (vi, en) => (lang() === 'en' ? en : vi);

function roundBtn(id, ic, label) {
  const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'rb-cb rb-round'; b.setAttribute('aria-label', label); b.title = label;
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg>'; return b;
}

export function createLessonTools({ ctl, sheet }) {
  const RB = window.RB, bar = ctl.querySelector('.rb-bar'), undo = ctl.querySelector('#rb-l-undo');
  const keysBtn = roundBtn('rb-l-keys', ICON.keys, tr('Bàn phím ký hiệu', 'Notation keypad')), eyeBtn = roundBtn('rb-l-eye', ICON.eye, tr('Giữ để xem phía sau', 'Hold to see the back'));
  const eyePlayer = roundBtn('rb-b-eye', ICON.eye, tr('Giữ để xem phía sau', 'Hold to see the back'));   // trong thanh player của pha xem
  keysBtn.setAttribute('aria-pressed', 'false');;
  undo.after(keysBtn); bar.appendChild(eyeBtn);
  const pb = document.getElementById('rb-bar-player'); if (pb) pb.appendChild(eyePlayer);
  const bind = () => { if (RB.xray && RB.xray.bindHold) { RB.xray.bindHold(eyeBtn); RB.xray.bindHold(eyePlayer); return true; } return false; };
  if (!bind()) addEventListener('load', bind, { once: true });   // RB.xray do rb-themes.js dựng; thường đã có sẵn
  const keysOpen = () => !!(RB.keypad && RB.keypad.isOpen());
  const sync = () => { keysBtn.setAttribute('aria-pressed', String(keysOpen())); keysBtn.classList.toggle('on', keysOpen()); };
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  keysBtn.addEventListener('click', () => {
    if (!RB.keypad) return;
    if (keysOpen()) RB.keypad.hide(); else { if (sheet && sheet.setDetent) sheet.setDetent('peek'); RB.keypad.show(); }
    sync();
  });
  function closeKeys() { if (keysOpen()) RB.keypad.hide(); sync(); }
  const setHint = (on) => { const h = ctl.querySelector('#rb-l-hint'); if (h) h.hidden = !on; };
  return { keysBtn, eyeBtn, eyePlayer, closeKeys, keysOpen, setHint, tr };
}
