// Lớp giao diện phim: tối giản, chữ hệ thống. Thanh trên (Về, tiếng, Thông tin),
// khối dưới (phụ đề + điều khiển), màn mờ chuyển cảnh. Tên loài chỉ ở tiêu đề giới thiệu và thẻ Thông tin.
import { h } from '../js/kp-dom.js';
import { S, t, tr } from '../js/kp-state.js';
import { createTitle } from './kp-cine-title.js';
import { prefs } from '../js/kp-subs.js';
import { createChrome } from './kp-cine-chrome.js';
import { classes } from './kp-cine-cls.js';

const P = {
  back: '<path d="m14.5 5-7 7 7 7"/>', next: '<path d="m9.500 5 7 7-7 7"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.1"/>',
  on: '<path d="M4 9.500h3.5L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  off: '<path d="M4 9.500h3.5L12 5.500v13l-4.500-4H4z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',
  play: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', stop: '<rect x="7" y="7" width="10" height="10" rx="1.500" fill="currentColor"/>',
  wave: '<path d="M3 12h2M8 7v10M12 4v16M16 8v8M20 11v2"/>'
};

// viền focus chỉ hiện khi dùng bàn phím (mở phim bằng chạm thì trình duyệt vẫn coi focus() là "nhìn thấy")
const kb = (on) => document.documentElement.classList.toggle('kp-kb', on);
addEventListener('keydown', (e) => { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') kb(true); }, true);
addEventListener('pointerdown', () => kb(false), true);

// strings: { cine: tiền tố khoá ('<cine>.back', '.info', …), hello?, soundStop }; ns: tiền tố lớp riêng của thế giới
export function createCineUI(root, on, { ns, strings }) {
  const c = classes(ns), tc = (k) => t(strings.cine + '.' + k);
  const svg = (n) => { const s = h('span', { class: c('cine-ic'), 'aria-hidden': 'true' });
    s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
    return s;
  };
  const setIcon = (btn, n) => btn.querySelector('.kp-cine-ic').replaceWith(svg(n));
  const btn = (cls, ic, fn, label) => h('button', { class: c('cine-btn', cls), type: 'button', onclick: fn }, svg(ic), label ? h('span', { class: c('cine-l') }, label) : null);
  const view = h('div', { class: c('cine-view') }), photo = h('div', { class: c('cine-photo'), hidden: true });
  const veilText = h('span'), veil = h('div', { class: c('cine-veil'), 'aria-hidden': 'true' }, veilText);
  const back = btn('cine-home', 'back', () => on.close(), ' '), mute = btn('cine-mute', 'on', () => on.mute()), info = btn('cine-info', 'info', () => on.info(), ' ');
  const top = h('div', { class: c('cine-top') }, back, h('span', { class: c('cine-gap') }), mute, info);
  const line = h('b'), trans = h('i'), pill = h('span', { class: c('cine-pill'), hidden: true }, line, trans);
  const sub = h('p', { class: c('cine-sub'), 'aria-live': 'polite' }, pill);
  const prev = btn('cine-prev', 'back', () => on.step(-1)), next = btn('cine-next', 'next', () => on.step(1));
  const say = btn('cine-say', 'play', () => on.say()), real = btn('cine-real', 'wave', () => on.sound());
  const bar = h('div', { class: c('cine-bar') }, prev, say, real, next);
  const bottom = h('div', { class: c('cine-bottom') }, sub, bar);
  const hello = strings.hello ? h('button', { class: 'kp-b kp-b-fill ' + c('cine-hello'), type: 'button', onclick: () => on.hello() }, t(strings.hello)) : null;
  const el = h('div', { class: c('cine'), role: 'dialog', tabindex: '-1', hidden: true }, view, photo, veil, top, hello, bottom);
  root.append(el);
  const title = createTitle(el, '', ns);
  const chrome = createChrome({ el, bar, bottom, view });

  // kéo = tự xoay, chụm/cuộn = lại gần
  // chạm gọn (không kéo, một ngón) = chào con vật
  const pts = new Map(); let span = 0, press = null;
  view.addEventListener('pointerdown', (e) => { view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); span = 0; on.grab(true);
    press = pts.size === 1 ? [e.clientX, e.clientY, performance.now()] : null; });
  view.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 1) on.drag(dx, dy);
    else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (span) on.zoom(span / Math.max(1, d)); span = d; }
  });
  const up = (e) => { pts.delete(e.pointerId); span = 0; if (!pts.size) on.grab(false); };
  view.addEventListener('pointerup', (e) => {
    if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 10 && performance.now() - press[2] < 500) { chrome.wake(); on.tap(e.clientX, e.clientY); }
    press = null;
  });
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', (e) => { e.preventDefault(); on.zoom(Math.exp(e.deltaY * 0.0012)); }, { passive: false });

  let cur = {};
  // đổi khung êm (hai tầng): nút ẩn/hiện, thẻ tiêu đề tan… đổi bố cục tức thì, khung máy quay không được nhảy theo; đổi cỡ màn thì theo ngay
  let s1 = null, s2 = null, size = '';
  // bám theo giây, không theo khung: màn 120 Hz không chạy nhanh gấp đôi (0,07 mỗi khung ở 60 Hz)
  function ease(to, now, dt) {
    if (!s1 || now !== size) { s1 = to.slice(); s2 = to.slice(); size = now; }
    else { const k = 1 - Math.pow(0.93, Math.min(0.1, dt) * 60); for (let i = 0; i < to.length; i++) { s1[i] += (to[i] - s1[i]) * k; s2[i] += (s1[i] - s2[i]) * k; } }
    const [sx, sy, ox, oy] = s2;
    return { sx, sy, ox, oy };
  }
  const set = (node, key, value) => { if (cur[key] !== value) { cur[key] = value; node.textContent = value; } };
  const label = (b, s) => { b.setAttribute('aria-label', s); const l = b.querySelector('.kp-cine-l'); if (l) l.textContent = s; };
  return {
    el, view, photo, title,
    show() { el.hidden = false; chrome.wake(); }, hide() { chrome.tell(false); title.hide(); el.classList.remove('kp-titled'); el.hidden = true; cur = {}; },
    focus() { back.focus({ preventScroll: true }); },
    say: () => on.say(),
    species(sp) {
      cur = {}; el.setAttribute('aria-label', t(strings.cine + '.label', { name: tr(sp.name) })); this.subtitle(null);
      if (hello) hello.textContent = t(strings.hello);
      label(back, tc('back')); label(info, tc('info')); label(prev, tc('prev')); label(next, tc('next'));
    },
    // s = { text, trans } (trên: ngôn ngữ đang đọc, dưới: bản dịch) hoặc null
    subtitle(s) {
      const key = s ? s.text + '|' + s.trans : '';
      if (cur.sub === key) return; cur.sub = key;
      pill.hidden = !s; if (!s) { line.textContent = trans.textContent = ''; return; }
      line.textContent = s.text; trans.textContent = s.trans; trans.hidden = !s.trans;
      line.lang = S.lang; trans.lang = S.lang === 'vi' ? 'en' : 'vi';
    },
    state({ speaking, telling, canSay, isMuted, hasReal, sounding }) {
      chrome.tell(telling);
      const key = [speaking, canSay, isMuted, hasReal, sounding].join();
      if (cur.state === key) return; cur.state = key;
      say.hidden = !canSay; setIcon(say, speaking ? 'stop' : 'play'); label(say, tc(speaking ? 'stop' : cur.spoke ? 'again' : 'listen'));
      if (speaking) cur.spoke = true;
      real.hidden = !hasReal; setIcon(real, sounding ? 'stop' : 'wave'); label(real, sounding ? t(strings.soundStop) : tc('real'));
      mute.hidden = !canSay; setIcon(mute, isMuted ? 'off' : 'on'); mute.setAttribute('aria-pressed', isMuted ? 'true' : 'false'); mute.setAttribute('aria-label', tc('mute'));
    },
    veil(k, msg) { veil.style.opacity = k; if (msg != null) veilText.textContent = msg; },
    // phần màn còn trống cho con vật (giữa thanh trên và khối chữ, chừa thẻ thông tin nếu đang mở)
    frame(above = 0, beside = 0, dt = 1 / 60) {
      const W = innerWidth, H = innerHeight, card = document.documentElement.dataset.kpCard ? document.querySelector('.kp-card') : null;
      // chừa sẵn chỗ phụ đề (kể cả lúc chưa hiện) để máy quay không giật khi phụ đề vào/ra; nút đã ẩn thì phụ đề sát đáy, cảnh được rộng thêm
      const room = prefs.subs ? (W > H && H <= 500 ? 36 : 96) : 0;
      const want = !bottom.offsetHeight ? H - 16 : (chrome.quiet ? H - 14 : bar.getBoundingClientRect().top) - room;
      let t0 = chrome.quiet ? 16 : top.getBoundingClientRect().bottom, b0 = want, l = beside, r = W;
      t0 = Math.max(t0, above);
      if (card) { const c = card.getBoundingClientRect(); if (c.width < W * 0.7) { r = c.left; b0 = bottom.offsetHeight ? b0 : H - 16;
        el.style.setProperty('--kp-side', Math.round(W - c.left) + 'px'); } else b0 = Math.min(b0, c.top); }
      const hh = Math.max(H * 0.3, b0 - t0);
      return ease([Math.max(0.4, (r - l) / W) * 0.9, (hh / H) * 0.94, W / 2 - (l + r) / 2, H / 2 - (t0 + hh / 2)], W + 'x' + H, dt);
    }
  };
}
