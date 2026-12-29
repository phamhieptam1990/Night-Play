// Phụ đề lời kể (Rừng Xanh, Bầu Trời, Lòng Đất): hai dòng như Đại Dương (ngôn ngữ đang đọc + bản dịch), bám audio.currentTime và mốc câu của ĐÚNG giọng đang phát.
import { S } from './kp-state.js';
import { prefs } from './kp-subs.js';
import { cues, sentences } from '../cine/kp-cine-subs.js';

const LEAD = 0.1;   // phụ đề hiện sớm hơn tiếng 0,1 s
let box = null, run = 0;
function node() {
  if (box) return box;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/kp-narr.css', import.meta.url).href; document.head.append(l);
  box = document.createElement('div'); box.className = 'kp-narr-sub'; box.hidden = true; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  return box;
}
export function hideSubs() { clearInterval(run); run = 0; if (box) box.hidden = true; }

// Không có manifest: chia thời lượng theo số chữ
const guess = (lines, d) => { const tot = lines.reduce((n, s) => n + s.length + 1, 0); let acc = 0;
  return { d, m: lines.map((s) => { const a = (acc / tot) * d; acc += s.length + 1; return [a, (acc / tot) * d]; }) }; };

// Rừng Xanh, Bầu Trời, Lòng Đất: phụ đề đặt THẤP, ngay trên hàng nút/linh vật đáy, né thanh độ sâu và thẻ bên cạnh.
// Trang khác (Đại Dương): giữ chỗ cũ ngay dưới hàng nút trên cùng.
const TOP = '.kp-back, .kp-navt [role=button], .rx-region, .bt-region, .ld-region';
const HUD = TOP + ', .bt-hud, .ld-hud, .rx-tod, .bt-tod';
const LOW = '.kp-dock, .kp-mascot, .rx-empty, .rx-photo-pill, .bt-flybtn, .bt-empty, .kp-card';
const SIDE = '.rx-depth, .bt-depth, .ld-depth, .kp-card';
const boxes = (sel) => [...document.querySelectorAll(sel)].filter((e) => getComputedStyle(e).visibility !== 'hidden')
  .map((e) => e.getBoundingClientRect()).filter((r) => r.height && r.width);
function fit(el, trans, tight) {
  if (trans) trans.hidden = false;
  el.classList.toggle('kp-narr-tight', tight);
}
function place(el) {
  const trans = el.querySelector('i');
  if (!document.querySelector('.rx-region, .bt-region, .ld-region')) return placeTop(el, trans);
  el.style.left = el.style.right = el.style.top = ''; fit(el, trans, false);
  // thẻ/thanh đứng sát một mép → thu hẹp hai bên; khối rộng gần hết màn → tính là vật cản đáy
  let left = 16, right = 16;
  for (const r of boxes(SIDE)) {
    if (r.width > innerWidth * 0.6 || r.bottom < innerHeight * 0.4) continue;
    if (r.left > innerWidth / 2) right = Math.max(right, innerWidth - r.left + 4); else left = Math.max(left, r.right + 4);
  }
  const h = () => el.firstElementChild.getBoundingClientRect().height;
  let floor, ceil;
  const room = () => {
    el.style.left = left + 'px'; el.style.right = right + 'px'; floor = innerHeight - 8; ceil = 0;
    const under = (r) => r.right > left && r.left < innerWidth - right;
    for (const r of boxes(LOW)) if (under(r) && r.bottom > innerHeight * 0.6) floor = Math.min(floor, r.top - 6);
    for (const r of boxes(HUD)) if (under(r) && r.top < innerHeight / 2) ceil = Math.max(ceil, r.bottom + 6);
    return floor - ceil;
  };
  if (h() > room() && innerWidth > innerHeight) {   // máy ngang: bảng số liệu bên trái thì đứng cạnh nó
    for (const r of boxes('.bt-hud, .ld-hud')) if (r.right < innerWidth * 0.4) left = right = Math.max(left, right, r.right + 4);
    room();
  }
  if (h() > floor - ceil) fit(el, trans, true);                  // chỗ hẹp: chữ nhỏ lại, vẫn đủ hai dòng
  if (h() > room() && trans) trans.hidden = true;                // vẫn không đủ: chỉ giữ câu đang đọc
  el.style.top = Math.max(ceil, Math.round(floor - h())) + 'px';
}
function placeTop(el, trans) {
  let y = 0;
  for (const e of document.querySelectorAll(TOP)) { const r = e.getBoundingClientRect(); if (r.height && r.top < innerHeight / 2) y = Math.max(y, r.bottom); }
  el.style.top = y ? Math.round(y + 8) + 'px' : '';
  // màn thấp / chữ to: thẻ loài che mất dòng dịch thì chỉ giữ dòng đang đọc
  const card = document.querySelector('.kp-card')?.getBoundingClientRect();
  const over = () => card?.height && card.width > innerWidth * 0.6 && el.firstElementChild.getBoundingClientRect().bottom > card.top - 4;
  fit(el, trans, false);
  if (trans && over()) trans.hidden = true;
  if (over()) el.classList.add('kp-narr-tight');
}
// clock() = giây đã phát; moc = mốc manifest hoặc null; d = thời lượng tiếng
export function showSubs({ text, other, moc, d, clock }) {
  hideSubs();
  const main = sentences(text), sec = other ? sentences(other) : [];
  const timing = moc?.m?.length === main.length ? moc : guess(main, d);
  const el = node(); let list = null, key = '', shown = '';
  const tick = () => {
    const fs = +document.documentElement.dataset.kpFs || 1, wide = innerWidth >= 600 ? 1.4 : 1;
    if (key !== fs + ':' + wide) { key = fs + ':' + wide; list = cues(main, sec, timing, fs, wide); shown = ''; }
    const t = clock(); let cue = null;
    if (prefs.subs && S.sound !== false && t > 0) for (const c of list) if (c.at <= t + LEAD) cue = c; else break;
    el.hidden = !cue; if (!cue) { shown = ''; return; }
    const trans = prefs.sub2 ? cue.trans : '', k = cue.text + '|' + trans;
    if (k === shown) { place(el); return; }
    shown = k;
    const pill = document.createElement('span'), b = document.createElement('b'); b.textContent = cue.text; pill.append(b);
    if (trans) { const i = document.createElement('i'); i.textContent = trans; pill.append(i); }
    el.replaceChildren(pill); place(el);
  };
  run = setInterval(tick, 50); tick();
}
