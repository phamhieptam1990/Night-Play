// "Nấp sau tán lá": màn lá ngoài tiêu cự trước máy. Đóng kín lúc đang leo tới, rồi vén ra hai bên để lộ con vật; ở mép khung lá còn lay nhẹ.
// Ban đêm thêm màn tối tan dần và đôi mắt sáng. Dùng chung cho phim 3D và phim ảnh thật (lớp DOM, không chặn chạm).
import { h } from '../../../kham-pha/engine/js/kp-dom.js';

// [x đóng, y đóng, x mở, y mở (% khung), cỡ (vmax), góc, ô atlas]
const PLAN = [
  [28, 30, -6, 12, 62, 128, 0], [70, 26, 106, 8, 58, 232, 1], [24, 72, -9, 82, 66, 52, 2], [74, 74, 108, 86, 64, 306, 5], [50, 14, 38, -22, 56, 176, 4],
  [50, 88, 66, 122, 60, -8, 0], [8, 50, -22, 46, 58, 96, 1], [93, 50, 122, 44, 58, 262, 2], [50, 50, -30, 64, 62, 74, 4], [42, 44, 130, 66, 54, 286, 5],
  [60, 58, 14, 112, 52, 24, 5], [34, 12, 10, -14, 46, 150, 2], [68, 90, 92, 114, 48, -38, 1], [88, 14, 104, -8, 44, 214, 0]
];

// cắt một ô của atlas lá đã làm mờ (4×2 ô) thành canvas riêng, nhuộm tối
function cell(atlas, i, tint) {
  const w = atlas.width / 4, ht = atlas.height / 2, c = document.createElement('canvas'); c.width = c.height = 144;
  // thu nhỏ vừa phải rồi để CSS phóng lên: lá mềm ngoài tiêu cự mà vẫn rõ hình lá
  const x = c.getContext('2d'); x.drawImage(atlas, (i % 4) * w, Math.floor(i / 4) * ht, w, ht, 0, 0, 144, 144);
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = tint; x.fillRect(0, 0, 144, 144);
  return c;
}

export function createLeaves(host, before, src) {
  const atlas = new Image(); atlas.src = src;
  const leaves = PLAN.map(([x, y, ox, oy, s, r, k], i) => {
    const art = h('span', { class: 'rx-leaf-art' }), el = h('span', { class: 'rx-leaf' }, art);
    atlas.addEventListener('load', () => art.append(cell(atlas, k, `rgba(4, 18, 8, ${0.18 + (i % 4) * 0.16})`)), { once: true });
    el.style.cssText = `--x:${x}%;--y:${y}%;--dx:${ox - x};--dy:${oy - y};--s:${s}vmax;--r:${r}deg;--i:${i}`;
    return el;
  });
  const night = h('span', { class: 'rx-night' }), eyes = [0, 1].map(() => h('span', { class: 'rx-eye', hidden: true }));
  const el = h('div', { class: 'rx-veilleaf', 'aria-hidden': 'true' }, night, ...eyes, ...leaves);
  host.insertBefore(el, before);
  let timer = 0;
  return {
    el,
    close(dark, photo) {
      clearTimeout(timer); el.classList.remove('rx-open'); el.classList.toggle('rx-onphoto', !!photo); el.classList.toggle('rx-dark', !!dark);
      night.style.opacity = dark ? '0.93' : '0'; this.eyes(null);
    },
    open() { clearTimeout(timer); timer = setTimeout(() => el.classList.add('rx-open'), 250); },
    // độ tối 0..1 (ban đêm): con vật bước ra khỏi bóng tối
    dark(k) { night.style.opacity = String(k); },
    // hai điểm mắt trên màn hình [[x, y], [x, y]] + cỡ px + độ sáng; null = tắt
    eyes(pts, size = 6, op = 1) {
      eyes.forEach((e, i) => {
        const p = pts?.[i]; e.hidden = !p || op <= 0.02; if (e.hidden) return;
        e.style.cssText = `transform:translate(${p[0]}px,${p[1]}px);width:${size}px;height:${size}px;opacity:${op}`;
      });
    }
  };
}
