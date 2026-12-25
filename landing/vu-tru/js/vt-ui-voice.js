// UI giọng đọc: nút loa trong sheet thiên thể/quốc gia, phụ đề lời kể (material, 2 dòng), hàng bật/tắt trong Cài đặt. Lõi phát ở vt-voice.js.
import { h } from './vt-ui-dom.js';
import { S } from './vt-ui-state.js';
import { prefs, setPref, play, stop, has, state, initVoice } from './vt-voice.js';
import { group, cells, switchRow } from './vt-ui-cells.js';
import { initTranMan } from './vt-tran-man.js';

const TX = {
  vi: { listen: 'Nghe lời kể', stop: 'Dừng lời kể', auto: 'Tự đọc lời kể', subs: 'Phụ đề lời kể', sub2: 'Dòng phụ đề thứ 2 (bản dịch)', note: 'Lời kể tự đọc khi bạn tới nơi. Cần bật Âm thanh.' },
  en: { listen: 'Listen to the story', stop: 'Stop narration', auto: 'Auto-play narration', subs: 'Narration subtitles', sub2: 'Second subtitle line (translation)', note: 'Narration plays when you arrive. Sound must be on.' }
};
const tx = (k) => (TX[S.lang] || TX.vi)[k];
const SVG = (inner) => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
const SPEAKER = SVG('<path d="M4 9.5v5h3.4L12 18.5v-13L7.4 9.5H4z" fill="currentColor"/><path d="M15.5 9c1.2 1 1.2 5 0 6M18.2 6.600c2.600 2.600 2.600 8.200 0 10.800"/>');
const STOP = SVG('<rect x="6.5" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>');

// Nút loa đặt cuối hàng nút của sheet; chỉ hiện khi có lời kể cho id (b-<thiên thể> / c-<ISO3>)
export function voiceBtn(id) {
  const b = h('button', { class: 'vt-voice-btn', type: 'button', hidden: true, 'aria-pressed': 'false' });
  const sync = () => { const on = state().playing && state().id === id; b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? STOP : SPEAKER; b.setAttribute('aria-label', on ? tx('stop') : tx('listen')); b.title = b.getAttribute('aria-label'); };
  b.addEventListener('click', () => { if (state().playing && state().id === id) stop(); else play(id, true); });
  const on = () => { if (b.isConnected) sync(); else window.removeEventListener('vt:voice-state', on); };
  window.addEventListener('vt:voice-state', on); sync();
  has(id).then((ok) => { b.hidden = !ok; });
  return b;
}
// Hai hàng công tắc cho Cài đặt (đặt sau nhóm Âm thanh)
export function voiceSettings(rerender) {
  return group(null, cells(
    switchRow(tx('auto'), prefs.auto, () => { setPref({ auto: !prefs.auto }); rerender(); }),
    switchRow(tx('subs'), prefs.subs, () => { setPref({ subs: !prefs.subs }); rerender(); }),
    ...(prefs.subs ? [switchRow(tx('sub2'), prefs.sub2, () => { setPref({ sub2: !prefs.sub2 }); rerender(); })] : [])), tx('note'));
}
// Trong phim (vt-cine-on): nút/sheet đã ẩn, chỉ còn né thanh đen letterbox và chữ của phim (tiêu đề, dòng nhắc, HUD mũ). Lấy chỗ thấp nhất còn trống, chật quá thì bỏ dòng dịch.
const CHU_PHIM = '.vt-lb.vt-on, .vt-ttl, .vt-cine-hint.vt-on, .vt-helm.vt-on:not(.vt-slim) .vt-helm-hud, .vt-helm-msg.vt-on';
function datTrongPhim(el) {
  const chu = el.firstChild, s = el.style;
  s.transition = 'none'; s.left = s.right = ''; // tắt trượt để đo được ngay
  const cam = [...document.querySelectorAll(CHU_PHIM)].map((e) => e.getBoundingClientRect()).filter((b) => b.height);
  for (const gon of [false, true]) {
    el.classList.toggle('vt-vsub-gon', gon);
    s.bottom = 'auto'; s.top = 'calc(env(safe-area-inset-top, 0px) + 8px)';
    const tran = chu.getBoundingClientRect().top;
    s.top = 'auto'; s.bottom = 'calc(env(safe-area-inset-bottom, 0px) + 16px)';
    const { top: day, height: cao } = chu.getBoundingClientRect();
    const trong = (y) => y >= tran && y <= day && cam.every((b) => y + cao + 7.5 <= b.top || y >= b.bottom + 7.5);
    if (trong(day)) return;
    const y = cam.flatMap((b) => [b.top - 8 - cao, b.bottom + 8]).filter(trong).sort((a, b) => b - a)[0];
    if (y != null) { s.bottom = 'auto'; s.top = y + 'px'; return; }
  }
  el.classList.add('vt-vsub-low');
}
// Phụ đề: nằm ngay trên sheet đang mở; không có sheet (đi bộ, mở màn) thì dưới hàng nút trên cùng
function initSubs(root) {
  const el = h('div', { class: 'vt-vsub', role: 'status', 'aria-live': 'off', hidden: true }, h('span', {}, h('b', { class: 'pd-chu' }), h('i', { class: 'pd-chu' }))); root.append(el); let raf = 0;
  const next = () => { raf = el.hidden ? 0 : requestAnimationFrame(place); };
  // chỉ né nút/nhãn thật sự nằm cùng cột với chữ; có bảng điều khiển hiện tượng ở dưới thì chen vào giữa, chật quá thì bỏ dòng dịch rồi mới ẩn
  const duoiNut = () => {
    const chu = el.firstChild; el.style.bottom = 'auto'; el.style.top = '76px';
    const c = chu.getBoundingClientRect();
    const tren = [...document.querySelectorAll('.vt-wk-lab, .vt-navt:not([hidden]), .vt-shotbtn')].reduce((y, e) => {
      const b = e.getBoundingClientRect(); return b.height && b.left < c.right && b.right > c.left ? Math.max(y, b.bottom) : y; }, 0);
    let top = tren ? Math.round(tren + 12) : null;
    el.style.top = top ? top + 'px' : 'calc(76px + env(safe-area-inset-top, 0px))';
    const fx = document.querySelector('.vt-fxh'), f = fx && fx.getBoundingClientRect();
    if (!f || !f.height) return;
    for (const gon of [false, true]) {
      el.classList.toggle('vt-vsub-gon', gon);
      const r = chu.getBoundingClientRect(); if (r.bottom <= f.top - 6) return;
      top = Math.floor(f.top - 6 - r.height);
      if (top >= (tren ? tren + 2 : 8)) { el.style.top = top + 'px'; return; }
    }
    el.classList.add('vt-vsub-low');
  };
  const place = () => {
    el.classList.remove('vt-vsub-low', 'vt-vsub-gon');
    if (document.body.classList.contains('vt-cine-on')) { datTrongPhim(el); next(); return; }
    el.style.transition = '';
    const an = document.documentElement.classList.contains('pd-an'), sh = !an && document.querySelector('.vt-card:not([hidden]):not([inert])'), r = sh && sh.getBoundingClientRect();
    const dk = document.querySelector('.vt-dock'), dr = dk && dk.getBoundingClientRect(), mo = r && r.height > 0;
    const side = mo && r.width < innerWidth * 0.7 && r.left > innerWidth * 0.3, cao = mo && !side && r.top <= 150;
    el.style.left = side ? 'max(16px, env(safe-area-inset-left, 0px))' : ''; el.style.right = side ? Math.round(innerWidth - r.left + 16) + 'px' : ''; el.style.top = 'auto';
    if (an) el.style.bottom = 'calc(env(safe-area-inset-bottom, 0px) + 16px)'; // nút đang mờ: phụ đề hạ sát mép dưới
    else if (side || cao || 'vtFold' in document.documentElement.dataset) { el.style.bottom = dr && dr.width > 0 ? Math.round(innerHeight - dr.top + 8) + 'px' : '16px'; if (cao) el.classList.add('vt-vsub-low'); } // cao: sheet gần kín màn
    else if (mo) el.style.bottom = Math.round(innerHeight - r.top + 10) + 'px';
    else duoiNut(); // đi bộ / mở màn / hiện tượng: dưới hàng nút và nhãn địa điểm
    next();
  };
  window.addEventListener('vt:voice-prefs', () => { const i = el.querySelector('i'); if (i && !prefs.sub2) { i.textContent = ''; i.hidden = true; } });
  window.addEventListener('vt:voice-sub', (e) => {
    const t = e.detail && e.detail.text; el.hidden = !t || !prefs.subs;
    if (t) { const sp = el.firstChild, tr = prefs.sub2 ? ((e.detail && e.detail.trans) || '') : ''; sp.firstChild.textContent = t; sp.lastChild.textContent = tr; sp.lastChild.hidden = !tr; sp.firstChild.lang = S.lang; sp.lastChild.lang = S.lang === 'vi' ? 'en' : 'vi'; if (!raf) place(); }
  });
}
export function initVoiceUi(root) { initVoice(); initSubs(root); initTranMan(root); }
