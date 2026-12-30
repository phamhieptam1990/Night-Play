/* rb-srs.js - ôn ngắt quãng kiểu SM-2 đơn giản cho công thức (localStorage 'rb-srs'). Thẻ = { ef, reps, int, due (số ngày), last }.
 * API: RB.srs = { add(id), review(id, q 0..5), due() -> [id] (đến hạn, ca khó/chậm trước), has(id), card(id), quality({ok,tps,target,mistakes}) -> q, today() }.
 * q<3 (sai/chậm nhiều) = hạn ngay hôm nay + ef giảm -> lặp lại thường hơn; q>=3 = khoảng cách 1 -> 3 -> int*ef ngày. */
const KEY = 'rb-srs', DAY = 864e5;
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / DAY);
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* bỏ qua */ } };
export function add(id) {
  const d = read(); if (!d[id]) { d[id] = { ef: 2.5, reps: 0, int: 0, due: today(), last: 0 }; write(d); }
}
export function review(id, q) {
  const d = read(), c = d[id] || { ef: 2.5, reps: 0, int: 0, due: today(), last: 0 };
  if (q < 3) { c.reps = 0; c.int = 0; c.due = today(); c.ef = Math.max(1.3, c.ef - 0.2); }
  else {
    c.reps += 1; c.int = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.max(c.int + 1, Math.round(c.int * c.ef));
    c.ef = Math.max(1.3, c.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)); c.due = today() + c.int;
  }
  c.last = today(); d[id] = c; write(d); dispatchEvent(new CustomEvent('rb:srs')); return c;
}
export function due(kind) {   // due() = công thức; due('step') = thẻ tầng của khoá Cơ bản ('step:<k>', buổi 3 phút)
  const d = read(), t = today();
  return Object.keys(d).filter((k) => (k.indexOf('step:') === 0) === (kind === 'step') && d[k].due <= t).sort((a, b) => (d[a].due - d[b].due) || (d[a].ef - d[b].ef));
}
export function quality({ ok, tps, target, mistakes }) {
  if (!ok || mistakes >= 3) return 1;
  if (mistakes >= 1) return 2;
  const r = target ? tps / target : 1; return r < 0.6 ? 3 : r < 1 ? 4 : 5;
}
window.RB = window.RB || {};
window.RB.srs = { add, review, due, quality, today, has: (id) => !!read()[id], card: (id) => read()[id] || null };
const FKEY = 'rb-alg-fav', fread = () => { try { return JSON.parse(localStorage.getItem(FKEY)) || []; } catch (e) { return []; } };
window.RB.algFav = {   // ★ yêu thích: bật là tự vào danh sách ôn
  has: (id) => fread().indexOf(id) >= 0, list: fread,
  toggle(id) {
    const l = fread(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else { l.push(id); add(id); }
    try { localStorage.setItem(FKEY, JSON.stringify(l)); } catch (e) { /* bỏ qua */ }
    dispatchEvent(new CustomEvent('rb:srs')); return i < 0;
  }
};
