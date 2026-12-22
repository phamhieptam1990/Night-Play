/* Cỡ khối 2×2 / 3×3 / 4×4 / 5×5 (V21b): hàng chọn cỡ trong menu ⋯ của tab Chơi (+ Cài đặt > Khối), dựng lại khối khi RB.dim đổi, và
 * chặn tính năng chỉ có cho 3×3 (tab Giải nhập/quét màu) bằng thẻ báo; Giải giúp và giải ở Hẹn giờ chạy mọi cỡ. Khối 3D, hoạt hoạ, khối nổ, khung trong suốt, kiểu khối, lịch sử đều dựng lại theo N.
 * API: RB.size = { apply(n), pick(n), only3(tên) -> true nếu đang chặn }. Mở lại trang: dựng ngay cỡ đã nhớ (không hoạt hoạ). */
import { notice } from './rb-notice.js';

const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const tt = (a, b) => (window.RB.tt ? window.RB.tt(a, b) : a);

export function createSize({ scene, anim, input, controls, player }) {
  const RB = window.RB, root = document.documentElement;
  const mark = (n) => { root.dataset.rbDim = String(n); document.querySelectorAll('.rb-sz-b').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.n === n))); };
  function pop() {   // hiện khối mới: nở ra từ 0.7 trong ~0.25 s (giảm chuyển động: tức thì)
    if (scene.reduce) return; let t = 0; const g = scene.cube.group; g.scale.setScalar(0.7);
    scene.addTicker((dt) => {
      t = Math.min(1, t + dt / 0.25); g.scale.setScalar(0.7 + 0.3 * (1 - Math.pow(1 - t, 3)));
      if (t >= 1) { g.scale.setScalar(1); return false; } return true;
    });
  }
  function apply(n, quiet) {
    if (RB.explode && RB.explode.isOn()) RB.explode.set(false);
    if (player && player.isActive()) player.close();
    if (RB.xray && RB.xray.active()) RB.xray.hold(false);
    anim.rebuild(n);
    if (RB.cubeStyle) RB.cubeStyle.set({});
    if (RB.explode) RB.explode.refresh();
    if (RB.xray && RB.xray.frame) RB.xray.frame.rebuild();
    if (controls) controls.reset();
    if (RB.resume) RB.resume.set({ dim: n, cube: anim.getState(), hist: [] });
    mark(n); scene.hold(500); scene.frame(); if (!quiet) pop();
    dispatchEvent(new CustomEvent('rb:dim-built', { detail: n }));
  }
  function only3(what) {
    if (RB.dim.is3()) return false;
    notice({ id: 'rb-notice-dim', text: tt('Hiện chỉ hỗ trợ khối 3×3 cho ' + what + '.', 'Only the 3×3 cube supports ' + what + ' for now.'), action: '3×3', onAction: () => RB.dim.set(3), ms: 4500 });
    return true;
  }
  addEventListener('rb:dim', (e) => apply(e.detail, false));
  // khối 3×3-only bị gọi khi đang ở cỡ khác (bài học, công thức, quét...): anim.setState tự đổi về 3×3 và phát sự kiện này
  addEventListener('rb:dim-forced', () => notice({ id: 'rb-notice-dim', text: tt('Mục này dùng khối 3×3, đã đổi về 3×3.', 'This uses the 3×3 cube, switched back to 3×3.'), ms: 3500 }));
  document.addEventListener('click', (e) => {   // tab Giải (nhập/quét màu) chỉ cho 3×3; Giải giúp đã hỗ trợ mọi cỡ (V21c)
    if (!(e.target.closest && e.target.closest('#rb-tab-giai'))) return;
    if (only3(tt('giải từ ảnh/nhập màu', 'solving from colours'))) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  const menu = document.getElementById('rb-more');
  if (menu) {   // hàng chọn cỡ đầu menu ⋯
    const row = $('div', 'rb-sz'), lab = $('span', 'rb-sz-l', tt('Cỡ khối', 'Cube size')); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'Cỡ khối');
    const box = $('div', 'rb-sz-bs');
    RB.dim.SIZES.forEach((n) => {
      const b = $('button', 'rb-sz-b', RB.dim.label(n)); b.type = 'button'; b.dataset.n = String(n); b.setAttribute('role', 'radio'); b.setAttribute('aria-label', RB.dim.label(n));
      b.addEventListener('click', () => RB.dim.set(n)); box.appendChild(b);
    });
    row.append(lab, box); menu.insertBefore(row, menu.firstChild);
  }
  if (!RB.dim.is3()) apply(RB.dim.get(), true); else mark(3);
  const api = { apply, pick: (n) => RB.dim.set(n), only3 };
  RB.size = api; return api;
}
