// Giao diện phản ứng: gợn nước ở chỗ chạm, thẻ nhỏ (tên + câu về tập tính + "Xem phim"), lời nhắc của linh vật (một lần mỗi phiên),
// và nút "Chào bạn ấy" cho bàn phím.
import { h, icon } from '../../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../../kham-pha/engine/js/kp-state.js';

const NOTE = 'dd-react-note';
export function createReactUI(root, on) {
  const name = h('b'), text = h('p', { 'aria-live': 'polite' }), met = h('small', { hidden: true }), label = h('span', null, t('dd.react.watch'));
  const go = h('button', { class: 'kp-b kp-b-fill dd-rc-go', type: 'button' }, icon('play'), label);
  const card = h('div', { class: 'dd-rc', hidden: true }, h('div', { class: 'dd-rc-t' }, name, text, met), go);
  const noteText = h('span', null, t('dd.react.note'));
  const note = h('div', { class: 'dd-rc-note', role: 'status', hidden: true }, h('img', { src: 'img/mascot.svg', alt: '', width: '34', height: '34' }), noteText);
  const hello = h('div', { class: 'dd-hi' });
  root.append(card, hello); document.body.append(note);
  let cur = null, noteTimer = 0, keyList = '', since = 0;
  // trình duyệt sinh 'click' SAU pointerup: thẻ vừa hiện dưới ngón tay sẽ nhận nhầm cú chạm, nên bỏ qua 0,45 s đầu
  go.addEventListener('click', () => { if (cur?.sp && performance.now() - since > 450) on.film(cur.sp); });
  const paint = () => { if (!cur) return; name.textContent = cur.name(); text.textContent = cur.text(); text.hidden = !text.textContent; go.hidden = !cur.sp;
    met.textContent = cur.met || ''; met.hidden = !met.textContent; };
  return {
    get open() { return !card.hidden; },
    card(c) {
      cur = c; since = performance.now(); paint(); card.hidden = false;
      card.classList.toggle('dd-left', c.x > innerWidth * 0.5);    // màn ngang thấp: đứng bên đối diện chỗ chạm
      card.classList.toggle('dd-top', c.y > innerHeight * 0.38);   // thẻ ở nửa màn không có con vật
      card.classList.remove('dd-in'); void card.offsetWidth; card.classList.add('dd-in');
    },
    hide() { card.hidden = true; },
    ripple(x, y) {
      const r = h('i', { class: 'dd-rc-ripple', 'aria-hidden': 'true', style: `left:${x}px;top:${y}px` });
      document.body.append(r); setTimeout(() => r.remove(), 700);
    },
    note() {
      try { if (sessionStorage.getItem(NOTE)) return; sessionStorage.setItem(NOTE, '1'); } catch (e) { if (noteTimer) return; }
      // có thẻ thì lời nhắc nằm trong thẻ (khỏi đè con vật và thông báo Sổ tay); trong phim thì nổi ở trên
      if (!card.hidden) card.append(note); else document.body.append(note);
      note.classList.toggle('dd-in-card', !card.hidden); note.hidden = false; noteTimer = setTimeout(() => { note.hidden = true; }, 6500);
    },
    keys(list, pick) {
      const key = list.map((s) => s.id).join();
      if (key === keyList) return; keyList = key;
      hello.replaceChildren(...list.map((sp) => h('button', { class: 'kp-b kp-b-fill', type: 'button', onclick: () => pick(sp) }, t('dd.react.helloName', { name: tr(sp.name) }))));
    },
    relabel() { label.textContent = t('dd.react.watch'); noteText.textContent = t('dd.react.note'); keyList = ''; paint(); }
  };
}
