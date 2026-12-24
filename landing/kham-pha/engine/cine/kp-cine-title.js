// Tiêu đề điện ảnh (phim tài liệu): tên chữ HOA mảnh giãn rộng, tên khoa học nghiêng, vạch mảnh, dòng phụ; hiện vài giây rồi tan. Không chặn chạm.
// Kiểu chữ: css/kp-cine-title.css. ns: tiền tố lớp riêng của thế giới.
import { h } from '../js/kp-dom.js';
import { classes } from './kp-cine-cls.js';

export function createTitle(parent, cls = '', ns) {
  const c = classes(ns);
  const name = h('p', { class: c('title-name') }), sci = h('p', { class: c('title-sci') }), sub = h('p', { class: c('title-sub') });
  const foot = h('p', { class: c('title-note') });
  const box = h('div', { class: c('title-box') }, name, sci, h('i', { class: c('title-rule') }), sub, foot);
  // chỉ để nhìn: tên đã có ở nhãn hộp thoại / nhãn vùng cho trình đọc màn hình
  const el = h('div', { class: c('title') + (cls ? ' ' + cls : ''), 'aria-hidden': 'true', hidden: true }, box);
  parent.append(el);
  let timer = 0, gone = null;
  function hide() {
    clearTimeout(timer); if (el.hidden) return;
    el.hidden = true; el.classList.remove('kp-title-in', 'kp-title-out'); const f = gone; gone = null; f?.();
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
    get showing() { return !el.hidden && !el.classList.contains('kp-title-out'); },
    show({ title, latin = '', line = '', hold = 5800, note = '', onDone }) {
      hide(); gone = onDone || null;
      name.textContent = title; sci.textContent = latin; sci.hidden = !latin; sub.textContent = line; foot.textContent = note; foot.hidden = !note;
      el.hidden = false; fit(title); void el.offsetWidth; el.classList.add('kp-title-in');
      timer = setTimeout(() => { el.classList.add('kp-title-out'); timer = setTimeout(hide, 1100); }, hold);
    }
  };
}
