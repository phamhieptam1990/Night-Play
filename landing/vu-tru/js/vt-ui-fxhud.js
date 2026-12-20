// Lớp điều khiển khi đang xem một hiện tượng: tên + nhãn Thật/Mô phỏng, dòng trạng thái, chọn góc nhìn, chạy/dừng + thanh thời gian.
import { h } from './vt-ui-dom.js';
import { fx, clock } from './vt-fx.js'; // nạp sớm để đăng ký cảnh 'fx'
import { L, tx } from './vt-fx-i18n.js';
import { fmtT } from './vt-fx-i18n.js';

const ico = (on) => {
  const s = h('span', { class: 'vt-ic', 'aria-hidden': 'true' });
  s.innerHTML =
    '<svg viewBox="0 0 24 24" fill="currentColor">' +
    (on
      ? '<rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/>'
      : '<path d="M8 5.2v13.6a1 1 0 0 0 1.5.9l10.6-6.8a1 1 0 0 0 0-1.7L9.500 4.300A1 1 0 0 0 8 5.200z"/>') +
    '</svg>';
  return s;
};
export function initFxUi(root) {
  initFxHud(root);
}
function initFxHud(root) {
  const title = h('div', { class: 'vt-fxh-title', hidden: true }),
    status = h('p', { class: 'vt-fxh-s', 'aria-live': 'polite' }),
    views = h('div', { class: 'vt-seg vt-fxh-v', role: 'group', 'aria-label': tx('view') });
  const play = h('button', {
    class: 'vt-circ vt-fxh-play',
    type: 'button',
    'aria-label': tx('play'),
    onclick: () => {
      clock.playing = !clock.playing;
      sync();
    }
  });
  const range = h('input', {
    class: 'vt-fxh-r',
    type: 'range',
    'aria-label': tx('time'),
    step: '60000',
    oninput: () => {
      clock.playing = false;
      fx.seek(+range.value);
      sync();
    }
  });
  const tl = h('span', { class: 'vt-fxh-tl' }),
    line = h('div', { class: 'vt-fxh-line' }, play, h('div', { class: 'vt-fxh-rg' }, range, tl));
  const bar = h('div', { class: 'vt-fxh', hidden: true }, status, views, line);
  root.append(title, bar);
  let raf = 0,
    cur = null;
  const sync = () => {
    play.replaceChildren(ico(clock.playing));
    play.setAttribute('aria-label', tx(clock.playing ? 'pause' : 'play'));
    line.hidden = clock.min == null;
    if (clock.min != null) {
      range.min = clock.min;
      range.max = clock.max;
      range.value = clock.date.getTime();
      tl.textContent = fmtT(clock.date);
    }
  };
  const drawViews = (vs) => {
    views.hidden = !vs || vs.length < 2;
    views.replaceChildren(
      ...(vs || []).map((v) =>
        h(
          'button',
          {
            class: 'vt-segb',
            type: 'button',
            'aria-pressed': String(fx.active && fx.active.view === v.id),
            onclick: () => {
              fx.setView(v.id);
              drawViews(vs);
              sync();
            }
          },
          L(v.label)
        )
      )
    );
  };
  const tick = () => {
    if (!cur) return;
    sync();
    raf = requestAnimationFrame(tick);
  };
  addEventListener('vt:fx-start', (e) => {
    const d = e.detail;
    cur = d;
    const def = fx.get(d.id);
    title.hidden = bar.hidden = false;
    document.documentElement.dataset.vtFx = d.id;
    title.replaceChildren(
      h('span', null, L(d.title)),
      h('i', { class: 'vt-fxb' + (d.real ? ' vt-fxb-real' : '') }, tx(d.real ? 'real' : 'sim'))
    );
    status.textContent = def && def.status ? def.status() : L(d.blurb);
    drawViews(d.views);
    sync();
    cancelAnimationFrame(raf);
    tick();
  });
  addEventListener('vt:fx-stop', () => {
    cur = null;
    title.hidden = bar.hidden = true;
    delete document.documentElement.dataset.vtFx;
    cancelAnimationFrame(raf);
  });
  addEventListener('vt:fx-status', (e) => {
    if (cur && e.detail.text) status.textContent = e.detail.text;
  });
  addEventListener('vt:fx-view', () => {
    if (cur) drawViews(cur.views);
  });
}
