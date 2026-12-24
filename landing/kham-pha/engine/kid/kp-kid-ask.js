// Hộp hỏi lần đầu "Ai đang khám phá?" (hai nút lớn: bé / học sinh, người lớn). Nhớ lựa chọn; đổi lại trong Cài đặt (công tắc chế độ bé).
// Link thẳng tới một mục (#id) không bị chặn (hỏi ở lần vào trang chính sau). ?debug=1 (script kiểm) không hỏi, trừ khi thêm &ask=1.
import { h } from '../js/kp-dom.js';
import { S, setSetting } from '../js/kp-state.js';

// text() → { title, note, kid: [tên, phụ], adult: [tên, phụ] }; trả Promise xong khi hộp đã đóng (hoặc không cần hỏi)
export function askWho({ storeKey, text, image = '' }) {
  const q = new URLSearchParams(location.search);
  let seen = null;
  try { seen = localStorage.getItem(storeKey); } catch (e) { return Promise.resolve(false); }
  if (seen || location.hash || (q.get('debug') === '1' && q.get('ask') !== '1')) return Promise.resolve(false);
  return new Promise((done) => {
    const x = text(), back = document.activeElement;
    const pick = async (kid) => {
      try { localStorage.setItem(storeKey, kid ? 'kid' : 'adult'); } catch (e) { /* riêng tư */ }
      removeEventListener('keydown', trap, true); box.remove(); back?.focus?.();
      await setSetting({ kid }); done(true);
    };
    const btn = (kid, [name, sub]) => h('button', { class: 'kp-who-b', type: 'button', 'data-who': kid ? 'kid' : 'adult', onclick: () => pick(kid) }, h('b', null, name), h('small', null, sub));
    const card = h('div', { class: 'kp-who-card', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'kp-who-t' },
      image ? h('img', { src: image, alt: '', width: '72', height: '72' }) : null, h('h2', { id: 'kp-who-t' }, x.title),
      h('div', { class: 'kp-who-row' }, btn(true, x.kid), btn(false, x.adult)), h('p', null, x.note));
    const box = h('div', { class: 'kp-who' }, card);
    const trap = (e) => {
      if (e.key !== 'Tab') return;
      const f = [...card.querySelectorAll('button')], i = f.indexOf(document.activeElement);
      e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
    };
    document.body.append(box); addEventListener('keydown', trap, true);
    card.querySelector('button').focus({ preventScroll: true });
    if (S.reduceMotion) box.classList.add('kp-who-still');
  });
}
