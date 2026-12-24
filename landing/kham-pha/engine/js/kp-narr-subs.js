// Phụ đề lời kể (Rừng Xanh, Bầu Trời, Lòng Đất): hai dòng như Đại Dương (ngôn ngữ đang đọc + bản dịch), bám audio.currentTime và mốc câu của ĐÚNG giọng đang phát.
import { S } from './kp-state.js';
import { prefs } from './kp-subs.js';
import { cues, sentences } from '../../../dai-duong/js/cine/cine-subs.js';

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

// đặt phụ đề ngay dưới hàng nút/chip trên cùng đang hiện (mỗi trang, mỗi hướng màn hình một độ cao khác nhau)
const TOP = '.kp-back, .kp-navt [role=button], .rx-region, .bt-region, .ld-region';
function place(el) {
  let y = 0;
  for (const e of document.querySelectorAll(TOP)) { const r = e.getBoundingClientRect(); if (r.height && r.top < innerHeight / 2) y = Math.max(y, r.bottom); }
  el.style.top = y ? Math.round(y + 8) + 'px' : '';
  // màn thấp / chữ to: thẻ loài che mất dòng dịch thì chỉ giữ dòng đang đọc
  const trans = el.querySelector('i'), card = document.querySelector('.kp-card')?.getBoundingClientRect();
  const over = () => card?.height && card.width > innerWidth * 0.6 && el.firstElementChild.getBoundingClientRect().bottom > card.top - 4;
  if (trans) trans.hidden = false;
  el.classList.remove('kp-narr-tight');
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
