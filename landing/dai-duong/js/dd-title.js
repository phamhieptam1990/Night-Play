// Tiêu đề điện ảnh (phim tài liệu): tên chữ HOA mảnh giãn rộng, tên khoa học nghiêng, vạch mảnh, dòng phụ; hiện vài giây rồi tan. Không chặn chạm.
import { h } from '../../kham-pha/engine/js/kp-dom.js';
import { S, t } from '../../kham-pha/engine/js/kp-state.js';
import { zoneAt, ZONES } from './dd-zones.js';
import { ZONE_KEY } from './dd-narration.js';

export const meters = (n) => Math.round(n).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
export const zoneRange = (z) => `${meters(z.from)} – ${meters(z.to)} m`;
// home = vùng ghi trong dữ liệu loài (sang, chang-vang…): ưu tiên hơn độ sâu quay phim
export const zoneLine = (depth, home) => { const z = ZONES.find((x) => ZONE_KEY[x.id] === home) || zoneAt(depth); return `${t('zone.' + z.id)} · ${zoneRange(z)}`; };

export function createTitle(parent, cls = '') {
  const name = h('p', { class: 'dd-title-name' }), sci = h('p', { class: 'dd-title-sci' }), sub = h('p', { class: 'dd-title-sub' });
  const foot = h('p', { class: 'dd-title-note' });
  const box = h('div', { class: 'dd-title-box' }, name, sci, h('i', { class: 'dd-title-rule' }), sub, foot);
  // chỉ để nhìn: tên đã có ở nhãn hộp thoại / nhãn vùng cho trình đọc màn hình
  const el = h('div', { class: 'dd-title ' + cls, 'aria-hidden': 'true', hidden: true }, box);
  parent.append(el);
  let timer = 0, gone = null;
  function hide() {
    clearTimeout(timer); if (el.hidden) return;
    el.hidden = true; el.classList.remove('dd-title-in', 'dd-title-out'); const f = gone; gone = null; f?.();
  }
  // tên càng dài càng nhỏ và bớt giãn; vẫn còn từ nào tràn thì thu tiếp
  function fit(text) {
    const n = text.length;
    el.style.setProperty('--ls', (n <= 10 ? 0.3 : n <= 18 ? 0.22 : 0.14) + 'em');
    let k = n <= 10 ? 1 : n <= 18 ? 0.86 : 0.74;
    el.style.setProperty('--k', k);
    while (name.scrollWidth > name.clientWidth + 1 && k > 0.45) el.style.setProperty('--k', (k -= 0.06));
  }
  return {
    el, box, hide,
    get showing() { return !el.hidden && !el.classList.contains('dd-title-out'); },
    show({ title, latin = '', line = '', hold = 5800, note = '', onDone }) {
      hide(); gone = onDone || null;
      name.textContent = title; sci.textContent = latin; sci.hidden = !latin; sub.textContent = line; foot.textContent = note; foot.hidden = !note;
      el.hidden = false; fit(title); void el.offsetWidth; el.classList.add('dd-title-in');
      timer = setTimeout(() => { el.classList.add('dd-title-out'); timer = setTimeout(hide, 1100); }, hold);
    }
  };
}
