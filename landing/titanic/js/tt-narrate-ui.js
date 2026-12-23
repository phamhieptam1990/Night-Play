// Chip phụ đề tường thuật: mảnh, nằm dưới nhãn cảnh, không che khung nhìn; nút "Bỏ qua" 44px. Chỉ hiện chữ (đọc bằng mp3 do tt-narrate.js phát).
import { h } from './tt-dom.js';
import { ta } from './tt-audio-i18n.js';
import { TTHud } from './tt-hud.js';

export function createCaption(root, onSkip) {
  const txt = h('span', { class: 'tt-sub-t' }), x = h('button', { class: 'tt-sub-x', type: 'button', onclick: onSkip }, ta('skip'));
  const el = h('div', { class: 'tt-sub', role: 'status', 'aria-live': 'polite', 'aria-label': ta('caption'), hidden: true }, txt, x); root.append(el); TTHud.slot('BC', el, 4); let hideT = 0;
  x.textContent = '×'; x.setAttribute('aria-label', ta('skip'));
  return {
show(text) { clearTimeout(hideT); if (!el.hidden && txt.textContent && txt.textContent !== text) { txt.classList.add('tt-sw');
      setTimeout(() => { txt.textContent = text; txt.classList.remove('tt-sw'); }, 150); } else txt.textContent = text; el.hidden = false;
      requestAnimationFrame(() => el.classList.add('tt-on')); },
    hide(delay = 0) { clearTimeout(hideT); hideT = setTimeout(() => { el.classList.remove('tt-on'); hideT = setTimeout(() => { el.hidden = true; }, 350); }, delay); },
    relabel() { el.setAttribute('aria-label', ta('caption')); x.setAttribute('aria-label', ta('skip')); },
    text: () => txt.textContent, el,
  };
}
