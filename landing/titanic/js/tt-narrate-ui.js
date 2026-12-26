// Phụ đề tường thuật: chữ nằm thẳng trên cảnh (không hộp), nút "Bỏ qua" tròn 44px. Chỉ hiện chữ (đọc bằng mp3 do tt-narrate.js phát).
import { h } from './tt-dom.js';
import { ta } from './tt-audio-i18n.js';
import { TTHud } from './tt-hud.js';

export function createCaption(root, onSkip) {
  const txt = h('span', { class: 'tt-sub-t pd-chu' }), x = h('button', { class: 'tt-sub-x', type: 'button', onclick: onSkip }, ta('skip'));
  const el = h('div', { class: 'tt-sub', role: 'status', 'aria-live': 'polite', 'aria-label': ta('caption'), hidden: true }, txt, x); root.append(el); TTHud.slot('BC', el, 4); let hideT = 0;
  x.textContent = '×'; x.classList.add('tt-glass'); x.setAttribute('aria-label', ta('skip'));
  return {
show(text) {   // đổi chữ ngay (đúng nhịp giọng), chỉ mờ-hiện 0,12 s
      clearTimeout(hideT);
      if (txt.textContent !== text) { txt.classList.add('tt-sw'); txt.textContent = text; void txt.offsetWidth; txt.classList.remove('tt-sw'); }
      el.hidden = false; requestAnimationFrame(() => el.classList.add('tt-on')); },
    hide(delay = 0) { clearTimeout(hideT); hideT = setTimeout(() => { el.classList.remove('tt-on'); hideT = setTimeout(() => { el.hidden = true; }, 350); }, delay); },
    relabel() { el.setAttribute('aria-label', ta('caption')); x.setAttribute('aria-label', ta('skip')); },
    text: () => txt.textContent, el,
  };
}
