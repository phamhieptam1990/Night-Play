// Hàng "Quốc ca" trong sheet quốc gia. Gắn bằng cách quan sát #vt-country (không sửa vt-ui-country.js), như vt-ar-ui.js.
// Có tệp tự do: hàng nút phát + tên bài/người trình bày, hàng tiến độ rộng hết thẻ, hàng link nguồn · giấy phép. Không có: hàng "Xem quốc ca trên YouTube" (mở tab mới).
import { h } from './vt-ui-dom.js';
import { S, onLang } from './vt-ui-state.js';
import { initAnthem, play, stop, state, seek } from './vt-anthem.js';

const TX = {
  vi: { h: 'Quốc ca', play: 'Nghe quốc ca', stop: 'Dừng quốc ca', yt: 'Xem quốc ca trên YouTube', ytS: 'Mở YouTube trong tab mới', pos: 'Tiến độ quốc ca',
    fail: 'Không phát được. Thử lại sau.', off: 'Âm thanh đang tắt trong Cài đặt.', srcA: 'Nguồn', licA: 'giấy phép', tab: 'Mở trong tab mới' },
  en: { h: 'National anthem', play: 'Play anthem', stop: 'Stop anthem', yt: 'Watch the anthem on YouTube', ytS: 'Opens YouTube in a new tab', pos: 'Anthem progress',
    fail: 'Could not play. Try again later.', off: 'Sound is off in Settings.', srcA: 'Source', licA: 'license', tab: 'Opens in a new tab' }
};
const tx = (k) => (TX[S.lang] || TX.vi)[k];
const SVG = (d) => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const I_PLAY = SVG('<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>'), I_STOP = SVG('<rect x="6.500" y="6.500" width="11" height="11" rx="2.500" fill="currentColor"/>');
const I_OUT = SVG('<path d="M14 4h6v6M20 4l-9 9M18 14v4.500A1.500 1.500 0 0 1 16.500 20h-11A1.500 1.500 0 0 1 4 18.500v-11A1.500 1.500 0 0 1 5.500 6H10"/>');
const fmt = (s) => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const ic = (svg) => { const s = h('span', { class: 'vt-ic', 'aria-hidden': 'true' }); s.innerHTML = svg; return s; };
let data = null;
const load = () => (data || (data = fetch('data/anthems.json').then((r) => (r.ok ? r.json() : { items: {} })).catch(() => ({ items: {} }))));

function ytRow(it) {
  return h('a', { class: 'vt-anthem vt-anthem-yt', href: it.yt, target: '_blank', rel: 'noopener noreferrer', 'aria-label': tx('yt') + '. ' + tx('ytS') },
    h('span', { class: 'vt-anthem-ic' }, ic(I_OUT)), h('span', { class: 'vt-anthem-tx' }, h('b', null, tx('yt')), h('small', null, (it.title && (it.title[S.lang] || it.title.en)) || '')));
}
function playRow(id, it) {
  const btn = h('button', { class: 'vt-anthem-btn', type: 'button', 'aria-pressed': 'false' });
  const bar = h('input', { class: 'vt-anthem-bar', type: 'range', min: '0', max: '1000', value: '0', step: '1', 'aria-label': tx('pos'), disabled: true });
  const time = h('span', null, '0:00'), total = h('span');
  const note = h('small', { class: 'vt-anthem-note', role: 'status' });
  const title = (it.title && (it.title[S.lang] || it.title.en)) || tx('h');
  const by = it.performer ? h('small', { class: 'vt-anthem-by', title: it.performer }, it.performer) : null;
  const srcLabel = tx('srcA') + ': Wikimedia Commons' + (it.license ? ', ' + tx('licA') + ' ' + it.license : '') + '. ' + tx('tab');
  const src = h('a', { class: 'vt-anthem-src', href: it.src, target: '_blank', rel: 'noopener noreferrer', 'aria-label': srcLabel },
    h('span', { class: 'vt-anthem-cred' }, h('span', null, h('span', null, 'Wikimedia Commons'), it.license ? h('span', null, it.license) : null)), ic(I_OUT));
  const progress = (v) => { bar.value = String(v); bar.style.setProperty('--p', v / 10 + '%'); };
  const sync = (e) => {
    if (ready && !btn.isConnected) { window.removeEventListener('vt:anthem-state', sync); return; }
    const d = (e && e.detail) || {}, s = state(), on = s.playing && s.id === id;
    btn.setAttribute('aria-pressed', String(on)); btn.innerHTML = on ? I_STOP : I_PLAY; btn.setAttribute('aria-label', (on ? tx('stop') : tx('play')) + ': ' + title);
    bar.disabled = !on;
    if (!on) { progress(0); time.textContent = '0:00'; total.textContent = ''; }
    else if (d.id === id && d.d) { progress(Math.round(d.t / d.d * 1000)); time.textContent = fmt(d.t); total.textContent = fmt(d.d); }
    if (d.err && d.was === id) note.textContent = tx('fail');
  };
  btn.addEventListener('click', async () => {
    note.textContent = ''; const s = state();
    if (s.playing && s.id === id) { stop(); return; }
    if (S.sound === false) { note.textContent = tx('off'); return; }
    await play(id, it.file);
  });
  bar.addEventListener('input', () => { progress(+bar.value); seek(+bar.value / 1000); });
  let ready = false; window.addEventListener('vt:anthem-state', sync); sync(); ready = true;
  return h('div', { class: 'vt-anthem vt-anthem-player' },
    h('div', { class: 'vt-anthem-head' }, btn, h('div', { class: 'vt-anthem-tx' }, h('b', null, title), by)),
    h('div', { class: 'vt-anthem-prog' }, bar, h('div', { class: 'vt-anthem-time' }, time, total)), note, src);
}
export function initAnthemUi() {
  const el = document.getElementById('vt-country'); if (!el) return setTimeout(initAnthemUi, 300);
  initAnthem(); let cur = null;
  window.addEventListener('vt:scene', (e) => { const d = e.detail || {}; cur = d.scene === 'country' ? d.id : null; });
  const put = async () => {
    const tiles = el.querySelector('.vt-tiles-c'); if (!tiles || el.querySelector('.vt-anthem-sec') || !cur) return;
    const id = cur, sec = h('section', { class: 'vt-sec vt-anthem-sec' }); tiles.after(sec); // chỗ giữ ngay, tránh chèn hai lần
    const it = ((await load()).items || {})[id]; if (!sec.isConnected || cur !== id) return sec.remove();
    if (!it) return sec.remove();
    sec.append(h('h3', { class: 'vt-h3' }, tx('h')), h('div', { class: 'vt-cells-b' }, it.file ? playRow(id, it) : ytRow(it)));
  };
  new MutationObserver(put).observe(el, { childList: true, subtree: true }); onLang(() => { const s = el.querySelector('.vt-anthem-sec'); if (s) { s.remove(); put(); } }); put();
}
