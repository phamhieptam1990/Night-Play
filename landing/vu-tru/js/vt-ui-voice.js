// UI giọng đọc: nút loa trong sheet thiên thể/quốc gia, phụ đề lời kể (material, 2 dòng), hàng bật/tắt trong Cài đặt. Lõi phát ở vt-voice.js.
import { h } from './vt-ui-dom.js';
import { S } from './vt-ui-state.js';
import { prefs, setPref, play, stop, has, state, initVoice } from './vt-voice.js';
import { group, cells, switchRow } from './vt-ui-cells.js';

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
// Phụ đề: nằm ngay trên sheet đang mở; không có sheet (đi bộ, mở màn) thì dưới hàng nút trên cùng
function initSubs(root) {
  const el = h('div', { class: 'vt-vsub', role: 'status', 'aria-live': 'off', hidden: true }, h('span', {}, h('b'), h('i'))); root.append(el); let raf = 0;
  const next = () => { raf = el.hidden ? 0 : requestAnimationFrame(place); };
  const place = () => {
    el.classList.remove('vt-vsub-low');
    const sh = document.querySelector('.vt-card:not([hidden])'), r = sh && sh.getBoundingClientRect();
    const dk = document.querySelector('.vt-dock'), dr = dk && dk.getBoundingClientRect(), side = r && r.height > 0 && r.top <= 150 && r.left > innerWidth / 3 && dr && dr.width > 0;
    el.style.left = side ? Math.round(dr.left + dr.width / 2) + 'px' : ''; el.style.right = side ? 'auto' : ''; el.style.translate = side ? '-50% 0' : ''; el.style.maxWidth = side ? 'min(34rem, 56vw)' : '';
    if (side) { el.style.top = 'auto'; el.style.bottom = Math.round(innerHeight - dr.top + 10) + 'px'; } // thẻ nằm bên phải (máy tính): phụ đề dưới hành tinh, ngay trên thanh tab
    else if (r && r.height > 0 && r.top <= 150 && dr && dr.width > 0) { el.style.top = 'auto'; el.style.bottom = Math.round(innerHeight - dr.top + 8) + 'px'; el.classList.add('vt-vsub-low'); return next(); } // sheet cao gần kín màn: phụ đề xuống ngay trên tab bar (gọn 1 dòng), không che đầu sheet
    else if (r && r.height > 0 && r.top > 150) { el.style.top = 'auto'; el.style.bottom = Math.round(innerHeight - r.top + 10) + 'px'; }
    else { el.style.bottom = 'auto'; el.style.top = 'calc(76px + env(safe-area-inset-top, 0px))'; }
    next();
  };
  window.addEventListener('vt:voice-prefs', () => { const i = el.querySelector('i'); if (i && !prefs.sub2) { i.textContent = ''; i.hidden = true; } });
  window.addEventListener('vt:voice-sub', (e) => {
    const t = e.detail && e.detail.text; el.hidden = !t || !prefs.subs;
    if (t) { const sp = el.firstChild, tr = prefs.sub2 ? ((e.detail && e.detail.trans) || '') : ''; sp.firstChild.textContent = t; sp.lastChild.textContent = tr; sp.lastChild.hidden = !tr; sp.firstChild.lang = S.lang; sp.lastChild.lang = S.lang === 'vi' ? 'en' : 'vi'; if (!raf) place(); }
  });
}
export function initVoiceUi(root) { initVoice(); initSubs(root); }
