// Hiệu ứng nhận dấu: con dấu gỗ rơi xuống, mực loang, rung nhẹ, tiếng "cộp" (Web Audio), haptic. Tôn trọng Giảm chuyển động + Âm thanh.
import { mascotImg } from './vt-mascot.js';
import { h } from './vt-ui-dom.js';
import { S, t, tr } from './vt-ui-state.js';
import { stampSvg } from './vt-passport-stamps.js';
import { loadCountries } from './vt-countries-data.js';

let actx = null;
function thud() {
  if (!S.sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
    const t0 = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(170, t0); o.frequency.exponentialRampToValueAtTime(48, t0 + 0.14);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2);
    o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + 0.22);
    const n = actx.createBuffer(1, 2400, actx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
    const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g2 = actx.createGain(); f.type = 'lowpass'; f.frequency.value = 1400; g2.gain.value = 0.25; s.buffer = n; s.connect(f).connect(g2).connect(actx.destination); s.start(t0);
  } catch (e) { /* không có âm thanh */ }
}
const haptic = () => { try { if (!S.reduceMotion) navigator.vibrate && navigator.vibrate([18, 30, 10]); } catch (e) { /* iOS không có */ } };
const TOOL = '<svg viewBox="0 0 120 130" aria-hidden="true"><rect x="40" y="4" width="40" height="64" rx="18" fill="#7a4b27"/><rect x="40" y="4" width="40" height="64" rx="18" fill="none" stroke="#4a2a12" stroke-width="2"/>'
  + '<rect x="14" y="68" width="92" height="16" rx="6" fill="#3a2a1a"/><rect x="20" y="84" width="80" height="22" rx="5" fill="#222"/><rect x="20" y="102" width="80" height="6" fill="#111"/></svg>';

async function nameOf(d) {
  if (d.kind === 'body') { const b = window.vtUi && window.vtUi.data.byId[d.id]; return b ? tr(b.name) : d.id; }
  if (d.kind === 'country') { const c = (await loadCountries()).byId[d.id]; return c ? tr(c.name) : d.id; }
  if (d.kind === 'place') return t('pp.' + d.id) || d.id;
  if (d.kind === 'event') return tr(d.meta && d.meta.name) || d.id;
  return t('pp.mlyLabel');
}
let unseen = null, bigBox = null, shot = false, rootEl = null;
addEventListener('vt:shot-hide', (e) => { shot = !!(e.detail && e.detail.on); if (shot) document.querySelectorAll('.vt-pp-toast').forEach((n) => n.remove()); });
// Hiệu ứng đóng dấu lớn: chỉ phát khi mở sổ hộ chiếu và còn dấu mới chưa xem
export function playUnseen() {
  const d = unseen; if (!d || !rootEl) return; unseen = null; if (bigBox) bigBox.remove();
  const reduce = S.reduceMotion, imprint = h('div', { class: 'vt-pp-fx-imp' }); imprint.innerHTML = d.svg;
  const box = bigBox = h('div', { class: 'vt-pp-fx vt-pp-big' + (reduce ? ' is-calm' : ''), 'aria-hidden': 'true' },
    h('div', { class: 'vt-pp-fx-card' }, h('div', { class: 'vt-pp-fx-ink', style: 'color:' + imprint.firstChild.style.color }), imprint, reduce ? null : h('div', { class: 'vt-pp-fx-tool' }, h('div'))));
  const tool = box.querySelector('.vt-pp-fx-tool > div'); if (tool) tool.innerHTML = TOOL; document.body.append(box);
  setTimeout(() => { thud(); haptic(); box.classList.add('hit'); }, reduce ? 0 : 430);
  setTimeout(() => { box.classList.add('out'); setTimeout(() => { box.remove(); if (bigBox === box) bigBox = null; }, 380); }, 1900);
}
export function initStampFx(root, openBook, ensure) {
  rootEl = root; let box = null, timer = 0; const queue = []; let busy = false;
  const next = async () => {
    if (busy || !queue.length) return; busy = true; const d = queue.shift(); await ensure().catch(() => 0);
    if (shot) { busy = false; return; }
    const name = await nameOf(d); let flag, cont; const dt = new Date().toLocaleDateString(S.lang === 'vi' ? 'vi-VN' : 'en-GB');
    if (d.kind === 'country') { const c = (await loadCountries()).byId[d.id]; flag = c && c.flag && c.flag.emoji; cont = c && c.continent; }
    const bn = d.badges.map((id) => t('pp.badge.' + id)[0]);
    const svg = stampSvg({ kind: d.kind, id: d.id, name, date: dt, flag, cont }); unseen = { svg };
    const mini = h('div', { class: 'vt-pp-toast-stamp', 'aria-hidden': 'true' }); mini.innerHTML = svg;
    const page = bn.length ? 'badges' : d.kind === 'body' ? 'sys' : d.kind === 'country' ? cont : 'places';
    box = h('div', { class: 'vt-pp-toast', role: 'status', 'aria-live': 'polite' }, mascotImg('vui', 'vt-mc-peek'), mini,
      h('div', { class: 'vt-pp-toast-txt' }, h('b', null, t('pp.newStamp') + ' · ' + name), bn.length ? h('span', null, t('pp.newBadge') + ': ' + bn.join(', ')) : null),
      h('button', { class: 'vt-pp-toast-btn', type: 'button', onclick: () => { clear(); openBook(page); } }, t('pp.viewShort')));
    root.append(box); timer = setTimeout(clear, 3500);
  };
  const clear = () => { clearTimeout(timer); if (box) { const b = box; box = null; b.classList.add('out'); setTimeout(() => { b.remove(); busy = false; next(); }, S.reduceMotion ? 0 : 300); } else { busy = false; next(); } };
  // gom các dấu đến cùng lúc (vd. nước + Trái Đất): chỉ diễn MỘT hiệu ứng, ưu tiên nơi cụ thể, gộp huy hiệu
  const RANK = { event: 0, place: 1, country: 2, body: 3, mly: 4 }; let pend = [], tm = 0;
  const flush = () => {
    tm = 0; const all = pend; pend = []; const badges = [...new Set(all.flatMap((x) => x.badges))];
    const pool = all.filter((x) => !(x.kind === 'body' && x.id === 'trai-dat' && all.length > 1) && (x.kind !== 'mly' || badges.length));
    if (!pool.length) return; pool.sort((a, b) => RANK[a.kind] - RANK[b.kind]); queue.push({ ...pool[0], badges }); next();
  };
  window.addEventListener('vt:passport-stamp', (e) => { const d = e.detail; if (!d || !d.first) return; pend.push(d); if (!tm) tm = setTimeout(flush, 1100); });
}
