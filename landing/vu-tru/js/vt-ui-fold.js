// Thu / mở cột thông tin (thẻ thiên thể + thẻ quốc gia khi là cột bên), cùng kiểu với bảng cạnh bên của Titanic: nút "›" góc trên trái,
// đang thu thì còn tay cầm "‹" ở mép phải. Đang thu: html[data-vt-fold=1] và KHÔNG có data-vt-card (thanh tab, hành tinh, địa cầu về giữa);
// thẻ vẫn còn trong trang nhưng inert. Trạng thái nhớ trong cài đặt (panelCollapsed); màn dọc (sheet 3 nấc) không bị ảnh hưởng.
import { h, icon } from './vt-ui-dom.js';
import { S, t, setSetting, onLang } from './vt-ui-state.js';
import { SIDE } from './vt-ui-detent.js';

const root = document.documentElement, mq = matchMedia(SIDE);
let tab = null;
const card = () => document.querySelector('.vt-card:not([hidden])');

// ý định của người dùng, đúng cả khi thẻ chưa hiện (đang bay, vừa rời màn Hệ / 360° / đi bộ): 3D dùng để canh khung ngay từ lúc bay
export const sideLayout = () => mq.matches;
export const foldWanted = () => !!(S.panelCollapsed && mq.matches);

export function syncFold() {
  const c = card(), off = !!(S.panelCollapsed && c && mq.matches);
  if (off) { root.dataset.vtFold = '1'; delete root.dataset.vtCard; } else { delete root.dataset.vtFold; if (c) root.dataset.vtCard = '1'; }
  document.querySelectorAll('.vt-card').forEach((e) => { e.inert = off && !e.hidden; if (off) e.classList.remove('vt-in'); }); // vt-in: hoạt ảnh vào sẽ đè vị trí đã thu
  const name = (e, key) => { e.setAttribute('aria-label', t(key)); e.title = t(key); };
  document.querySelectorAll('.vt-fold-x').forEach((b) => name(b, 'card.fold'));
  if (!tab) return;
  tab.hidden = !off; name(tab, 'card.unfold');
}
function set(on) {
  const c = card(), had = !!(c && c.contains(document.activeElement)) || document.activeElement === tab;
  setSetting({ panelCollapsed: on }); syncFold();
  const to = on ? tab : c?.querySelector('.vt-fold-x');
  if (on || had) to?.focus({ preventScroll: true });
}
export const foldButton = () => h('button', { class: 'vt-fold-x', type: 'button', 'aria-label': t('card.fold'), title: t('card.fold'), onclick: () => set(true) }, icon('back'));
export const scrolledAt = () => (mq.matches ? 6 : 40); // cột bên: thanh tên hiện ngay khi cuộn, để nội dung không chui dưới nút thu

export function initFold(host) {
  tab = h('button', { class: 'vt-fold-tab', type: 'button', hidden: true, onclick: () => set(false) }, icon('back')); // không mờ khi đang kể: luôn phải thấy
  host.append(tab);
  mq.addEventListener('change', syncFold); addEventListener('resize', syncFold); onLang(syncFold);
  // Esc: hộp thoại / chụp ảnh đã chặn ở pha capture; còn lại thì thu cột trước
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !mq.matches || !card() || root.dataset.vtFold || document.querySelector('.vt-scrim')) return;
    if (root.dataset.vtShot || document.body.classList.contains('vt-cine-on')) return;
    e.preventDefault(); set(true);
  });
  syncFold();
}
