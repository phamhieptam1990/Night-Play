// Lớp giao diện phim: tối giản, chữ hệ thống. Thanh trên (Về đại dương, tiếng, Thông tin),
// khối dưới (tên, phụ đề, dữ kiện, điều khiển), màn mờ chuyển cảnh.
import { h } from '../../../kham-pha/engine/js/kp-dom.js';
import { t, tr } from '../../../kham-pha/engine/js/kp-state.js';
import { createTitle } from '../dd-title.js';

const P = {
  back: '<path d="m14.5 5-7 7 7 7"/>', next: '<path d="m9.500 5 7 7-7 7"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/>',
  on: '<path d="M4 9.500h3.5L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  off: '<path d="M4 9.500h3.5L12 5.500v13l-4.500-4H4z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',
  play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.500" fill="currentColor"/>',
  wave: '<path d="M3 12h2M8 7v10M12 4v16M16 8v8M20 11v2"/>'
};
const svg = (n) => { const s = h('span', { class: 'dd-cine-ic', 'aria-hidden': 'true' }); 
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
  return s;
};
const setIcon = (btn, n) => btn.querySelector('.dd-cine-ic').replaceWith(svg(n));

// viền focus chỉ hiện khi dùng bàn phím (mở phim bằng chạm thì trình duyệt vẫn coi focus() là "nhìn thấy")
const kb = (on) => document.documentElement.classList.toggle('dd-kb', on);
addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') kb(true); }, true);
addEventListener('pointerdown', () => kb(false), true);

export function createCineUI(root, on) {
  const btn = (cls, ic, fn, label) => h('button', { class: 'dd-cine-btn ' + cls, type: 'button', onclick: fn }, svg(ic), label ? h('span', { class: 'dd-cine-l' }, label) : null);
  const view = h('div', { class: 'dd-cine-view' }), photo = h('div', { class: 'dd-cine-photo', hidden: true });
  const veilText = h('span'), veil = h('div', { class: 'dd-cine-veil', 'aria-hidden': 'true' }, veilText);
  const back = btn('dd-cine-home', 'back', () => on.close(), ' '), mute = btn('dd-cine-mute', 'on', () => on.mute()), info = btn('dd-cine-info', 'info', () => on.info(), ' ');
  const top = h('div', { class: 'dd-cine-top' }, back, h('span', { class: 'dd-cine-gap' }), mute, info);
  const name = h('h2', { class: 'dd-cine-name' }), sci = h('p', { class: 'dd-cine-sci' }), sub = h('p', { class: 'dd-cine-sub', 'aria-live': 'polite' });
  const factK = h('span', { class: 'dd-cine-fk' }), factV = h('span', { class: 'dd-cine-fv' }), fact = h('p', { class: 'dd-cine-fact' }, factK, ' ', factV);
  const credit = h('p', { class: 'dd-cine-credit', hidden: true });
  const prev = btn('dd-cine-prev', 'back', () => on.step(-1)), next = btn('dd-cine-next', 'next', () => on.step(1));
  const say = btn('dd-cine-say', 'play', () => on.say(), ' '), real = btn('dd-cine-real', 'wave', () => on.sound(), ' ');
  const bar = h('div', { class: 'dd-cine-bar' }, prev, say, real, next);
  const text = h('div', { class: 'dd-cine-text' }, name, sci, sub, fact, credit);
  const bottom = h('div', { class: 'dd-cine-bottom' }, text, bar);
  const el = h('div', { class: 'dd-cine', role: 'dialog', tabindex: '-1', hidden: true }, view, photo, veil, top, bottom);
  root.append(el);
  const title = createTitle(el);

  // kéo = tự xoay, chụm/cuộn = lại gần
  const pts = new Map(); let span = 0;
  view.addEventListener('pointerdown', (e) => { view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); span = 0; on.grab(true); });
  view.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) on.drag(dx, dy);
    else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (span) on.zoom(span / Math.max(1, d)); span = d; }
  });
  const up = (e) => { pts.delete(e.pointerId); span = 0; if (!pts.size) on.grab(false); };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', (e) => { e.preventDefault(); on.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });

  let cur = {};
  const set = (node, key, value) => { if (cur[key] !== value) { cur[key] = value; node.textContent = value; } };
  const label = (b, s) => { b.setAttribute('aria-label', s); const l = b.querySelector('.dd-cine-l'); if (l) l.textContent = s; };
  return {
    el, view, photo, title,
    show() { el.hidden = false; }, hide() { title.hide(); el.classList.remove('dd-titled'); el.hidden = true; cur = {}; },
    focus() { back.focus({ preventScroll: true }); },
    species(sp, note) {
      cur = {}; el.setAttribute('aria-label', t('dd.cine.label', { name: tr(sp.name) }));
      name.textContent = tr(sp.name); sci.textContent = sp.sci || ''; sub.textContent = ''; factK.textContent = factV.textContent = '';
      this.credit(note || '');
      label(back, t('dd.cine.back')); label(info, t('dd.cine.info')); label(prev, t('dd.cine.prev')); label(next, t('dd.cine.next'));
      text.classList.remove('dd-in'); void text.offsetWidth; text.classList.add('dd-in');
    },
    credit(s) { credit.textContent = s; credit.hidden = !s; },
    subtitle(s) { set(sub, 'sub', s); },
    fact(f) { if (!f || cur.fact === f[1]) return; cur.fact = f[1]; factK.textContent = f[0]; factV.textContent = f[1];
      fact.classList.remove('dd-in'); void fact.offsetWidth; fact.classList.add('dd-in'); },
    state({ speaking, canSay, isMuted, hasReal, sounding }) {
      const key = [speaking, canSay, isMuted, hasReal, sounding].join();
      if (cur.state === key) return; cur.state = key;
      say.hidden = !canSay; setIcon(say, speaking ? 'stop' : 'play'); label(say, t(speaking ? 'dd.cine.stop' : cur.spoke ? 'dd.cine.again' : 'dd.cine.listen'));
      if (speaking) cur.spoke = true;
      real.hidden = !hasReal; setIcon(real, sounding ? 'stop' : 'wave'); label(real, t(sounding ? 'dd.soundStop' : 'dd.cine.real'));
      mute.hidden = !canSay; setIcon(mute, isMuted ? 'off' : 'on'); mute.setAttribute('aria-pressed', isMuted ? 'true' : 'false'); mute.setAttribute('aria-label', t('dd.cine.mute'));
    },
    veil(k, msg) { veil.style.opacity = k; if (msg != null) veilText.textContent = msg; },
    // phần màn còn trống cho con vật (giữa thanh trên và khối chữ, chừa thẻ thông tin nếu đang mở)
    frame(above = 0, beside = 0, open = 0) {
      const W = innerWidth, H = innerHeight, card = document.documentElement.dataset.kpCard ? document.querySelector('.kp-card') : null;
      let t0 = top.getBoundingClientRect().bottom, b0 = bottom.offsetHeight ? bottom.getBoundingClientRect().top + 6 : H - 16, l = beside, r = W;
      t0 = Math.max(t0, above);
      if (open > 0 && b0 < H - 16) b0 += (bar.getBoundingClientRect().top - b0) * open;   // chữ đang ẩn nhường chỗ cho con vật
      if (card) { const c = card.getBoundingClientRect(); if (c.width < W * 0.7) { r = c.left; b0 = bottom.offsetHeight ? b0 : H - 16; } else b0 = Math.min(b0, c.top); }
      const hh = Math.max(H * 0.3, b0 - t0);
      return { sx: Math.max(0.4, (r - l) / W) * 0.9, sy: (hh / H) * 0.94, ox: W / 2 - (l + r) / 2, oy: H / 2 - (t0 + hh / 2) };
    }
  };
}
