// Nút tròn đổi tốc độ đi (Chậm → Vừa → Nhanh, icon 1–3 mũi tên); cùng giá trị S.walkSpeed với bảng Cài đặt.
import { h } from './tt-dom.js';
import { S, setSetting, onChange } from './tt-state.js';
import { t } from './tt-i18n.js';
import { TTHud } from './tt-hud.js';

const ICON = ['m6 15 6-6 6 6', 'm6 12 6-6 6 6M6 19l6-6 6 6', 'm6 9.500 6-6 6 6M6 15.500l6-6 6 6M6 21.500l6-6 6 6'];
export function speedButton(root, toast) {
  const b = h('button', { class: 'tt-wspd tt-glass', type: 'button', hidden: true });
  const paint = () => {
    const label = t('set.walk') + ': ' + t('walk.' + S.walkSpeed);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[S.walkSpeed]}"/></svg>`;
    b.setAttribute('aria-label', label); b.title = label;
  };
  b.addEventListener('click', () => { setSetting({ walkSpeed: (S.walkSpeed + 1) % 3 }); toast(b.title); });
  onChange((p) => { if ('walkSpeed' in p || 'lang' in p) paint(); });
  paint(); root.append(b); TTHud.slot('BR3', b, 3);
  return { show(on) { b.hidden = !on; } };
}
