"use strict";
/* Đấu Toán Đánh Quái — các DẠNG ĐỀ (mỗi dạng một hàm trả {q:{vi,en}, a, d:[sai thường gặp], svg?, opts?}). genForm(t, hard, idx) chọn dạng theo loại t
   (0 trong 10, 1 trong 20, 2 trong 100, 3 cửu chương) và độ khó; dạng mới mở dần theo level (min). Dùng RNG của ván → thách đấu/Hôm nay giống nhau. */
const rr = (a, b) => a + Math.floor(RNG() * (b - a + 1)), pk = a => a[Math.floor(RNG() * a.length)], N = (vi, en) => ({ vi, en });
const CMP = [">", "<", "="], cmpA = (x, y) => x > y ? ">" : x < y ? "<" : "=";
const mxOf = (t, h) => t === 0 ? 6 + Math.round(h * 4) : t === 1 ? 14 + Math.round(h * 6) : 40 + Math.round(h * 60);
const F = {};
F.add = (t, h) => { const m = mxOf(t, h), a = rr(1, m - 1), b = rr(1, m - a); return { q: N(a + " + " + b + " = ?", a + " + " + b + " = ?"), a: a + b, d: [a + b + 10, a + b - 10, a + b + 1,
  Math.abs(a - b)] }; };
F.sub = (t, h) => { const m = mxOf(t, h), a = rr(2, m), b = rr(1, a - 1); return { q: N(a + " − " + b + " = ?", a + " − " + b + " = ?"), a: a - b, d: [a + b, a - b + 10, a - b - 10,
  a - b + 1] }; };
F.miss = (t, h) => {                                   /* số bị che: □ + 5 = 12, 12 − □ = 5, □ − 3 = 5 */
  const m = mxOf(t, h), a = rr(1, m - 1), b = rr(1, m - a), k = rr(0, 2), box = "□";
  if (k === 0) return { q: N(box + " + " + b + " = " + (a + b), box + " + " + b + " = " + (a + b)), a, d: [a + b + b, a + 1, a - 1] };
  if (k === 1) return { q: N((a + b) + " − " + box + " = " + a, (a + b) + " − " + box + " = " + a), a: b, d: [a + b + a, b + 1, b - 1] };
  return { q: N(box + " − " + b + " = " + a, box + " − " + b + " = " + a), a: a + b, d: [a - b, a + b + 1, a + b - 1, a] };
};
F.cmp = (t, h) => {                                    /* so sánh số hoặc hai phép tính: ○ chọn > < = */
  const m = mxOf(t, h), ex = h > .25 && RNG() < .6; let x, y, s;
  if (!ex) { x = rr(1, m); y = RNG() < .2 ? x : rr(1, m); s = x + " ○ " + y; }
else { const a = rr(1, m / 2 | 0 || 1), b = rr(1, m / 2 | 0 || 1), c = rr(1, m); x = a + b; y = c; s = a + " + " + b + " ○ " + c; if (RNG() < .4) { const d = rr(1, m / 2 | 0 || 1),
    e = rr(1, m / 2 | 0 || 1); y = d + e; s = a + " + " + b + " ○ " + d + " + " + e; } }
  return { q: N(s, s), a: cmpA(x, y), opts: CMP.slice() };
};
F.seq = (t, h) => {                                    /* dãy số thiếu một số */
const st = t === 0 ? pk([1, 1, 2]) : t === 1 ? pk([1, 2, 5, 2]) : pk([2, 5, 10, 3, 5, 10]), down = h > .3 && RNG() < .35, len = 5, s0 = rr(down ? st * 5 : 0, down ? st * 8 + 5 : st * 4 +
    4), arr = [];
  for (let i = 0; i < len; i++) arr.push(down ? s0 - st * i : s0 + st * i); const b = rr(1, 3), a = arr[b], show = arr.map((v, i) => i === b ? "□" : v).join(", ");
  return { q: N(show, show), a, d: [a + 1, a - 1, a + st * 2, a - st], hint: 1 };
};
F.maxmin = (t, h) => {
const m = mxOf(t, h), set = new Set(); while (set.size < 3 + (h > .5 ? 1 : 0)) set.add(rr(1, m));
    const arr = [...set], big = RNG() < .5, a = big ? Math.max(...arr) : Math.min(...arr), s = arr.join(", ");
  return { q: N((big ? "Số lớn nhất: " : "Số bé nhất: ") + s, (big ? "Largest: " : "Smallest: ") + s), a, opts: shuffle([a].concat(shuffle(arr.filter(x => x !== a)).slice(0, 2))) };
};
F.near = (t, h) => { const m = mxOf(t, h), n = rr(2, m - 1), nx = RNG() < .5;
  return { q: N(nx ? "Số liền sau của " + n : "Số liền trước của " + n, nx ? "Number after " + n : "Number before " + n), a: nx ? n + 1 : n - 1, d: [n, nx ? n - 1 : n + 1,
  nx ? n + 2 : n - 2] }; };
F.count = (t, h) => { const n = rr(2, t === 0 ? 9 : 14), k = rr(0, 3), rows = n > 7 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n];
  return { q: N("Có mấy " + ITEMS[k][0] + "?", "How many " + ITEMS[k][1] + "?"), svg: drawItems(rows, ITEMS[k][2]), a: n, d: [n + 1, n - 1, n + 2] }; };
F.word = (t, h) => {                                   /* bài toán lời văn ngắn, có hình */
  const m = Math.min(mxOf(t, h), 20), k = rr(0, 3), it = ITEMS[k], add = RNG() < .55, a = rr(2, m - 2), b = rr(1, Math.min(a - (add ? 0 : 1), m - a > 0 && add ? m - a : 9));
if (add) { const bb = rr(1, Math.max(1, m - a));
    return { q: N("Sóc có " + a + " " + it[0] + ", nhặt thêm " + bb + ". Tất cả?", "Squirrel has " + a + " " + it[1] + ", finds " + bb + " more. Total?"),
    svg: drawItems([a + bb > 10 ? Math.ceil((a + bb) / 2) : a + bb, a + bb > 10 ? Math.floor((a + bb) / 2) : 0].filter(x => x), it[2]), a: a + bb, d: [a, Math.abs(a - bb), a + bb + 1] }; }
const bb = rr(1, a - 1); return { q: N("Sóc có " + a + " " + it[0] + ", ăn " + bb + ". Còn lại?", "Squirrel has " + a + " " + it[1] + ", eats " + bb + ". Left?"),
    svg: drawItems(a > 10 ? [Math.ceil(a / 2), Math.floor(a / 2)] : [a], it[2], bb), a: a - bb, d: [a, a + bb, a - bb + 1] };
};
F.two = (t, h) => {                                    /* hai bước: a + b − c, a + b + c */
  const m = mxOf(t, h), a = rr(2, m / 2 | 0 || 2), b = rr(1, m / 3 | 0 || 1), c = rr(1, a + b - 1 || 1), plus = RNG() < .4;
return plus ? { q: N(a + " + " + b + " + " + c + " = ?", a + " + " + b + " + " + c + " = ?"), a: a + b + c, d: [a + b + c - 1, a + b + c + 1,
    a + b - c] } : { q: N(a + " + " + b + " − " + c + " = ?", a + " + " + b + " − " + c + " = ?"), a: a + b - c, d: [a + b + c, a + b - c + 1, a + b - c - 1] };
};
F.ten = (t, h) => { const top = t === 2 ? pk([20, 50, 100]) : t === 1 ? 20 : 10, a = rr(1, top - 1); return { q: N(a + " + □ = " + top, a + " + □ = " + top), a: top - a, d: [top - a + 1,
  top - a - 1, top - a + 10, a] }; };
F.round = (t, h) => { const n = rr(11, 99), a = Math.round(n / 10) * 10; return { q: N("Làm tròn " + n + " đến hàng chục", "Round " + n + " to the nearest ten"), a,
  d: [Math.floor(n / 10) * 10, Math.ceil(n / 10) * 10, n % 10 * 10, a + 10, a - 10] }; };
F.clock = (t, h) => { const hh = rr(1, 12), mm = pk(h > .5 ? [0, 15, 30, 45] : [0, 30]), f = (H, M) => H + ":" + (M < 10 ? "0" : "") + M, a = f(hh, mm), d = [f(hh % 12 + 1, mm),
  f(hh, mm ? 0 : 30), f((hh + 10) % 12 + 1, mm), f(hh, mm === 15 ? 45 : mm === 45 ? 15 : 30)].filter(x => x !== a); return { q: N("Đồng hồ chỉ mấy giờ?", "What time is it?"),
  svg: drawClock(hh, mm), a, opts: [a, d[0], d[1] === d[0] ? d[2] : d[1]] }; };
F.money = (t, h) => { const price = rr(2, 9) * (t === 3 ? 1 : 5), pay = price + rr(1, 4) * 5 + (t === 3 ? 5 : 0), a = pay - price;
  return { q: N("Mua " + price + " nghìn, đưa " + pay + " nghìn. Trả lại?", "Cost " + price + "k, paid " + pay + "k. Change?"), a, d: [a + 5, a - 5 || a + 10, pay + price] }; };
F.mul = (t, h) => { const a = rr(2, 4 + Math.round(h * 5)), b = rr(1, 5 + Math.round(h * 5)); return { q: N(a + " × " + b + " = ?", a + " × " + b + " = ?"), a: a * b, d: [a * b + a,
  a * b - a, a * b + b, a * b - b, a + b] }; };
F.div = (t, h) => { const a = rr(2, 3 + Math.round(h * 6)), b = rr(1, 5 + Math.round(h * 5)); return { q: N((a * b) + " ÷ " + a + " = ?", (a * b) + " ÷ " + a + " = ?"), a: b, d: [b + 1,
  b - 1, a, a * b - a] }; };
F.missmul = (t, h) => { const a = rr(2, 3 + Math.round(h * 6)), b = rr(2, 5 + Math.round(h * 5)), k = rr(0, 2); return k === 0 ? { q: N(a + " × □ = " + a * b, a + " × □ = " + a * b), a: b,
  d: [b + 1, b - 1, a] } : k === 1 ? { q: N("□ × " + b + " = " + a * b, "□ × " + b + " = " + a * b), a, d: [a + 1, a - 1, b] } : { q: N("□ ÷ " + a + " = " + b, "□ ÷ " + a + " = " + b),
  a: a * b, d: [a * b + a, a * b - a, a + b] }; };
F.skip = (t, h) => { const st = pk([2, 3, 4, 5, 6, 7].slice(0, 3 + Math.round(h * 3))), b = rr(1, 3), arr = [1, 2, 3, 4, 5].map(i => st * i), a = arr[b],
  s = arr.map((v, i) => i === b ? "□" : v).join(", "); return { q: N(s, s), a, d: [a + st, a - st, a + 1, a - 1] }; };
F.groups = (t, h) => { const k = rr(0, 3), a = rr(2, 4), b = rr(2, 5);
  return { q: N(a + " hàng, mỗi hàng " + b + " " + ITEMS[k][0] + ". Tất cả?", a + " rows of " + b + " " + ITEMS[k][1] + ". Total?"), svg: drawItems(Array(a).fill(b), ITEMS[k][2]), a: a * b,
  d: [a + b, a * b + b, a * b - a] }; };
F.share = (t, h) => { const k = rr(0, 3), a = rr(2, 5), b = rr(2, 5);
  return { q: N(a * b + " " + ITEMS[k][0] + " chia đều cho " + a + " bạn. Mỗi bạn?", a * b + " " + ITEMS[k][1] + " shared by " + a + " friends. Each?"), a: b, d: [b + 1, b - 1, a * b - a] };
  };
F.cmpmul = (t, h) => { const a = rr(2, 6), b = rr(2, 6), c = rr(2, 6), d = rr(2, 6), s = a + " × " + b + " ○ " + c + " × " + d; return { q: N(s, s), a: cmpA(a * b, c * d),
  opts: CMP.slice() }; };
F.twomul = (t, h) => { const a = rr(2, 5), b = rr(2, 5), c = rr(1, 9), pl = RNG() < .6;
  return { q: N(a + " × " + b + (pl ? " + " : " − ") + Math.min(c, a * b - 1) + " = ?", a + " × " + b + (pl ? " + " : " − ") + Math.min(c, a * b - 1) + " = ?"),
  a: pl ? a * b + Math.min(c, a * b - 1) : a * b - Math.min(c, a * b - 1), d: [a * b, a + b + c, a * b + c + 1, a * b - c - 1] }; };
F.dbl = (t, h) => { const n = rr(2, t === 3 ? 12 : 9), half = RNG() < .4; return half ? { q: N("Một nửa của " + n * 2, "Half of " + n * 2), a: n, d: [n + 1, n - 1,
  n * 2] } : { q: N("Gấp đôi " + n, "Double " + n), a: n * 2, d: [n * 2 + 1, n * 2 - 1, n + 2, n * 3] }; };
/* bảng dạng đề theo loại: [tên, level nhỏ nhất (0-9), trọng số] */
const FORMS = [
  [["add", 0, 3], ["sub", 0, 3], ["count", 0, 2], ["cmp", 0, 2], ["near", 0, 1], ["miss", 1, 2], ["seq", 1, 2], ["maxmin", 1, 1], ["word", 2, 2], ["two", 3, 2], ["ten", 0, 1]],
[["add", 0, 3], ["sub", 0, 3], ["ten", 0, 2], ["cmp", 0, 2], ["miss", 1, 2], ["seq", 1, 2], ["near", 1, 1], ["maxmin", 2, 1], ["word", 1, 2], ["two", 3, 2], ["clock", 2, 1], ["dbl", 3,
    1]],
[["add", 0, 3], ["sub", 0, 3], ["ten", 0, 1], ["cmp", 1, 2], ["miss", 1, 2], ["seq", 1, 2], ["round", 2, 2], ["word", 2, 1], ["two", 3, 2], ["clock", 2, 2], ["money", 3, 2], ["maxmin", 2,
    1], ["dbl", 4, 1]],
  [["mul", 0, 4], ["dbl", 0, 1], ["div", 1, 3], ["missmul", 2, 2], ["skip", 1, 2], ["groups", 1, 2], ["share", 2, 2], ["cmpmul", 3, 1], ["twomul", 4, 2], ["dbl", 3, 1], ["money", 5, 1]]
];
function genForm(t, h, idx) {
  const pool = FORMS[t].filter(f => idx >= f[1]), tot = pool.reduce((s, f) => s + f[2], 0); let r = RNG() * tot, f = pool[0];
  for (const x of pool) { if ((r -= x[2]) < 0) { f = x; break; } }
  const p = F[f[0]](t, h); p.form = f[0]; if (p.opts && !p.opts.includes(p.a)) p.opts = null; return p;
}
