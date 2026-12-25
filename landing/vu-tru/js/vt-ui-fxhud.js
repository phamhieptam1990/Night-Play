// Lớp điều khiển khi đang xem một hiện tượng: tên + nhãn Thật/Mô phỏng, dòng trạng thái, chọn góc nhìn, chạy/dừng + thanh thời gian.
import { h } from './vt-ui-dom.js';
import { fx, clock } from './vt-fx.js'; // nạp sớm để đăng ký cảnh 'fx'
import { L, tx } from './vt-fx-i18n.js';
import { fmtT } from './vt-fx-i18n.js';
import { onLang } from './vt-ui-state.js';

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
  const info = h('div', { class: 'vt-fxh-info', hidden: true, tabindex: '0', role: 'group' });
  const bar = h('div', { class: 'vt-fxh', hidden: true }, info, status, views, line);
  // bảng số liệu (def.details) thay cho dòng trạng thái + thanh thời gian
  const drawInfo = () => {
    const def = cur && fx.get(cur.id),
      d = def && def.details ? def.details() : null;
    info.hidden = !d;
    status.hidden = !!d;
    bar.classList.toggle('vt-fxh-has', !!d);
    info.setAttribute('aria-label', tx('sk.info'));
    info.replaceChildren(
      ...(d ? d.lines.map((l) => h('p', { class: l.b ? 'vt-fxh-b' : null }, l.dot ? h('i', { class: 'vt-fxh-k vt-fxh-k-' + l.dot, 'aria-hidden': 'true' }) : null, L(l))) : [])
    );
    info.scrollTop = 0;
  };
  root.append(title, bar);
  let raf = 0,
    cur = null;
  const sync = () => {
    play.replaceChildren(ico(clock.playing));
    play.setAttribute('aria-label', tx(clock.playing ? 'pause' : 'play'));
    line.hidden = clock.min == null || !info.hidden;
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
              drawInfo();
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
    drawInfo();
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
  onLang(() => {
    if (!cur) return;
    drawViews(cur.views);
    drawInfo();
  });
  addEventListener('vt:fx-view', () => {
    if (cur) drawViews(cur.views);
  });
}
