// Thẻ sự kiện ở màn đầu: "Tối nay: Siêu trăng" (hoặc "Còn N ngày: …" khi ≤ 3 ngày). Một thẻ, nút Xem + đóng (nhớ theo từng sự kiện).
// Tính sau khi cảnh đã hiện, lúc trình duyệt rảnh; module hiện tượng chỉ được nạp ở đây, không chặn lúc mở trang.
import { h, icon } from './vt-ui-dom.js';
import { onLang } from './vt-ui-state.js';
import { L, tx } from './vt-fx-i18n.js';

const KEY = 'vt-sk-x';
let mods = null,
  markFn = null;
const closed = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch (e) {
    return [];
  }
};
const close = (key) => {
  try {
    localStorage.setItem(KEY, JSON.stringify([...closed().filter((k) => k !== key), key].slice(-30)));
  } catch (e) {
    /* riêng tư */
  }
};
export const markRow = (row) => (markFn ? markFn(row) : row);
const load = () =>
  mods ||
  (mods = Promise.all([import('./vt-ui-fxmenu.js'), import('./vt-events.js'), import('./vt-events-time.js')]).then(async ([menu, ev, time]) => {
    await menu.ensureFx();
    markFn = menu.dotRow;
    return { menu, ev, time };
  }));

export function initToday(root) {
  const box = h('aside', { class: 'vt-today', id: 'vt-today', hidden: true, 'data-wait': '1' }); // wait: chưa biết có thẻ không
  const settled = () => {
    delete box.dataset.wait;
    window.dispatchEvent(new CustomEvent('vt:today', { detail: { on: !box.hidden } }));
  };
  root.append(box);
  let ready = false;
  const draw = async () => {
    if (!ready) return;
    const { menu, ev, time } = await load();
    const off = closed(),
      pick = ev.notable(new Date()).find((x) => !off.includes(x.ev.key) && (time.isToday(x.st) || x.st.days <= 3));
    box.hidden = !pick;
    if (!pick) return box.replaceChildren(), settled();
    const e = pick.ev,
      title = time.stateLabel(pick.st) + ': ' + L(e.name);
    box.setAttribute('aria-label', tx('sk.region'));
    const had = box.contains(document.activeElement);
    box.dataset.key = e.key;
    box.replaceChildren(
      h('span', { class: 'vt-today-ic vt-today-' + e.icon, 'aria-hidden': 'true' }),
      h('p', { class: 'vt-today-t' }, h('b', null, title), h('small', null, L(e.sub))),
      h('button', { class: 'vt-b vt-b-fill vt-today-go', type: 'button', 'aria-label': tx('sk.view') + ': ' + L(e.name), onclick: () => menu.startFx(e.fx, e.opts) }, tx('sk.view')),
      h(
        'button',
        {
          class: 'vt-today-x',
          type: 'button',
          'aria-label': tx('sk.close'),
          onclick: () => {
            close(e.key);
            draw();
            document.getElementById('vt-canvas')?.focus({ preventScroll: true });
          }
        },
        icon('close')
      )
    );
    if (had) box.querySelector('button')?.focus();
    settled();
  };
  const start = () => {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    idle(
      () => {
        ready = true;
        draw().catch((e) => {
          console.warn('vt-today', e);
          settled();
        });
        setInterval(draw, 5 * 60000);
        document.addEventListener('visibilitychange', () => !document.hidden && draw());
      },
      { timeout: 4000 }
    );
  };
  onLang(() => draw());
  setTimeout(() => box.dataset.wait && settled(), 20000); // mạng hỏng: không giữ lời chào mãi
  const ld = document.getElementById('vt-load'),
    wait = () => (window.Astronomy ? start() : setTimeout(wait, 500));
  if (!ld || ld.classList.contains('vt-done')) wait();
  else {
    const mo = new MutationObserver(() => {
      if (!ld.classList.contains('vt-done')) return;
      mo.disconnect();
      wait();
    });
    mo.observe(ld, { attributes: true, attributeFilter: ['class'] });
  }
}
