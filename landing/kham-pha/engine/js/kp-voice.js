// Giọng kể cho 4 thế giới động vật, viết một chỗ: mỗi trang đăng ký trình kể (registerVoice) → Cài đặt (kp-settings) tự có mục "Giọng kể" + nghe thử.
// Kèm hàm phát thử từng địa chỉ (R2/cùng máy chủ, giọng này → giọng kia) dùng cho cả lời kể thật lẫn nghe thử.
import { S } from './kp-state.js';
import { group, cells, switchRow } from './kp-cells.js';
import { rerenderSheet } from './kp-sheet.js';
import { prefs, savePrefs } from './kp-subs.js';
import { hopGiong, chuGiong } from '../../../giong-ke/giong-ke-ui.js';

let reg = null;
// { nghe(giong, onHet) → 'phat'|'thieu'|'huy', dung(), subs: true nếu cần thêm công tắc phụ đề (Đại Dương đã có sẵn) }
export const registerVoice = (v) => { reg = v; };
export const stopPreview = () => reg?.dung();
const CHU = { vi: ['Phụ đề', 'Phụ đề hai ngôn ngữ'], en: ['Subtitles', 'Subtitles in two languages'] };

export function voiceGroup() {
  if (!reg) return null;
  const t = chuGiong(S.lang), c = CHU[S.lang] || CHU.vi;
  const list = hopGiong({ lang: S.lang === 'en' ? 'en' : 'vi', nghe: reg.nghe, dung: reg.dung, tat: S.sound === false });
  list.classList.add('kp-cells');
  const flip = (k) => () => { savePrefs({ [k]: !prefs[k] }); window.dispatchEvent(new CustomEvent('kp:subs')); rerenderSheet(); };
  const wrap = document.createElement('div');
  wrap.append(group(t.title, list, t.note));
  if (reg.subs) wrap.append(group(null, cells(switchRow(c[0], prefs.subs, flip('subs')), prefs.subs ? switchRow(c[1], prefs.sub2, flip('sub2')) : null)));
  return wrap;
}

// Phát địa chỉ đầu tiên dùng được trong list [{giong, url}] trên thẻ audio a. ok(giong) khi có tiếng, hong() khi hết địa chỉ, chan() khi trình duyệt chặn phát.
// alive() sai = đã bị thay/dừng: bỏ qua mọi sự kiện muộn.
export function playList(a, list, { alive, ok, hong, chan }) {
  let i = -1, sung = false;
  const next = () => {
    if (!alive()) return;
    const n = list[++i];
    if (!n) { a.onerror = a.onplaying = null; hong(); return; }
    // mp3 trên R2 (khác gốc) phải xin CORS, nếu không GainNode phát ra im lặng
    if (/^https?:/.test(n.url) && !n.url.startsWith(location.origin)) a.crossOrigin = 'anonymous'; else a.removeAttribute('crossorigin');
    a.src = n.url;
    a.play()?.catch((e) => { if (alive() && e?.name === 'NotAllowedError') chan?.(); });
  };
  a.onerror = () => next();
  a.onplaying = () => { if (alive() && !sung) { sung = true; ok?.(list[i].giong); } };
  next();
}

// Nghe thử một giọng (không lùi sang giọng kia). listFn(giong) → danh sách địa chỉ; route nối GainNode.
export function makePreview(listFn, route, before) {
  let el = null, done = null;
  const dung = () => { if (el) { el.pause(); el.removeAttribute('src'); el = null; } done?.('huy'); done = null; };
  const nghe = (giong, onHet) => new Promise((res) => {
    before(); dung();
    const a = new Audio(); el = a; done = res; route(a, 1);
    const xong = (kq) => { if (done === res) done = null; res(kq); };
    a.onended = () => { if (el === a) { el = null; onHet(); } };
    playList(a, listFn(giong), { alive: () => el === a, ok: () => xong('phat'), hong: () => { el = null; xong('thieu'); }, chan: () => { el = null; xong('huy'); } });
  });
  return { nghe, dung };
}
