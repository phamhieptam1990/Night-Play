"use strict";
/* Đấu Từ Đánh Quái — bảng 10 level HỮU HẠN (LEVELS) + sinh câu hỏi theo DẠNG (form). Mọi lựa chọn ngẫu nhiên đi qua RNG theo hạt giống → thách đấu/Hôm nay giống nhau.
   Level 0-2 = chip cấp 1-3; level 3-9 = mở dần qua thanh level cuối ván. Level 10 (idx 9) BẤT KHẢ với người thường: 0,7 giây/câu, 1 tim. */
const LEVELS = [   /* m quái, h máu mỗi quái, time giây/câu (0 = không giới hạn), hp tim của hero */
  { m: 3, h: 3, time: 0, hp: 5 }, { m: 3, h: 3, time: 12, hp: 5 }, { m: 4, h: 3, time: 10, hp: 5 }, { m: 4, h: 3, time: 9, hp: 4 }, { m: 4, h: 4, time: 8, hp: 4 },
  { m: 5, h: 4, time: 7, hp: 4 }, { m: 5, h: 4, time: 6, hp: 3 }, { m: 5, h: 4, time: 5, hp: 3 }, { m: 5, h: 4, time: 4, hp: 3 }, { m: 5, h: 4, time: 0.7, hp: 1 }
];
const levelIdx = (lv, up) => lv < 3 ? lv - 1 : Math.min(9, 2 + (up | 0));
const tierOf = idx => Math.min(3, idx + 1);
const ri = (a, b) => a + Math.floor(RNG() * (b - a + 1));
const WP = () => W.filter(w => w[2]);                                  /* từ có hình */
const lettersOnly = s => /^[a-z]+$/i.test(s);
/* độ giống chữ (để nhiễu "gần chữ"): cùng chữ đầu, cùng độ dài, chữ chung */
const sim = (a, b) => (a[0] === b[0] ? 3 : 0) + (Math.abs(a.length - b.length) <= 1 ? 2 : 0) + [...a].filter(c => b.includes(c)).length / Math.max(a.length, b.length);
function pickDist(w, pool, n, hard, key) {       /* n từ nhiễu cùng nhóm (khó: gần chữ), bỏ trùng đáp án */
  key = key || (x => x[0]); const ans = key(w);
  let c = pool.filter(x => key(x) !== ans && x[4] === w[4]); if (c.length < n) c = c.concat(pool.filter(x => key(x) !== ans && x[4] !== w[4]));
  if (hard) c.sort((a, b) => sim(key(b), ans) - sim(key(a), ans) + (RNG() - .5) * 2); else c = shuffle(c);
  const out = [], seen = new Set([ans]);
  for (const x of c) { if (out.length >= n) break; if (!seen.has(key(x))) { seen.add(key(x)); out.push(x); } } return out;
}
const mkOpts = (right, wrongs) => { const o = shuffle([right].concat(wrongs)); return { opts: o, ci: o.indexOf(right) }; };
const pickW = (pool, T3) => { const ex = pool.filter(w => w[3] === T3); return pick(ex.length && RNG() < .55 ? ex : pool); };
const F = {};   /* mỗi dạng: (tier, hard) -> câu hỏi {f, p (khoá chữ), pic, big, vi, opts, ci, key} */
F.pic = (T3, hard) => {
  if (RNG() < .14) { const n = ri(1, T3 > 1 ? 10 : 5), r = mkOpts(NUMS[n - 1][0], shuffle([n - 2, n - 1 + 1, n + 1,
    n - 3, n + 2].filter(x => x >= 0 && x < 10 && x !== n - 1)).slice(0, 2).map(x => NUMS[x][0]));
    return Object.assign({ f: "pic", p: "q.count", pic: { icon: pick(["apple", "star", "cookie", "balloon", "cake"]), n }, key: "n" + n }, r); }
  const pool = WP().filter(w => w[3] <= T3), w = pickW(pool, T3), d = pickDist(w, pool, 2, hard);
  return Object.assign({ f: "pic", p: "q.pic", pic: { icon: w[2] }, key: "p" + w[0] }, mkOpts(w[0], d.map(x => x[0])));
};
F.letter = (T3, hard) => {
  const pool = W.filter(w => w[3] <= T3 && lettersOnly(w[0]) && w[0].length >= 3), w = pickW(pool, T3), s = w[0], pos = ri(T3 === 1 ? 1 : 0, s.length - 1), ch = s[pos].toLowerCase();
  const V = "aeiou", cand = (V.includes(ch) ? V : "bcdfghklmnprstw" + V).split("").filter(c => c !== ch), wr = shuffle(cand).slice(0, 2);
  const big = [...s].map((c, i) => i === pos ? "_" : c).join(" "), r = mkOpts(ch, wr);
  return Object.assign({ f: "letter", p: "q.letter", pic: w[2] ? { icon: w[2] } : null, big, vi: w[1], key: "l" + s + pos }, r);
};
F.scramble = (T3, hard) => {
  const pool = W.filter(w => w[3] <= T3 && lettersOnly(w[0]) && w[0].length >= 3 && w[0].length <= 7), w = pickW(pool, T3); let s = w[0], t = s, g = 0;
  while (t === s && g++ < 9) t = shuffle([...s]).join("");
  const d = pickDist(w, pool.filter(x => x[0].length === s.length || hard), 2, true);
  return Object.assign({ f: "scramble", p: "q.scramble", pic: w[2] ? { icon: w[2] } : null, big: [...t.toUpperCase()].join(" "), vi: w[1], key: "s" + s }, mkOpts(s, d.map(x => x[0])));
};
F.ve = (T3, hard) => { const pool = W.filter(w => w[3] <= T3), w = pickW(pool, T3), d = pickDist(w, pool, 2, hard);
  return Object.assign({ f: "ve", p: "q.ve", big: w[1], key: "v" + w[0] }, mkOpts(w[0], d.map(x => x[0]))); };
F.ev = (T3, hard) => { const pool = W.filter(w => w[3] <= T3), w = pickW(pool, T3), d = pickDist(w, pool, 2, hard,
  x => x[1]); return Object.assign({ f: "ev", p: "q.ev", big: w[0], key: "e" + w[0] }, mkOpts(w[1], d.map(x => x[1])));
  };
const BAD = ["th|sc", "we|pl", "th|tr", "ac|ad", "an|bo", "an|fo", "fo|th"];
F.odd = (T3, hard) => {
  const pool = W.filter(w => w[3] <= T3 && lettersOnly(w[0])), cats = [...new Set(pool.map(w => w[4]))].filter(c => pool.filter(w => w[4] === c).length >= 3);
  const c1 = pick(cats), c2 = pick(cats.filter(c => c !== c1 && !BAD.includes(c1 + "|" + c) && !BAD.includes(c + "|" + c1)));
  const a = shuffle(pool.filter(w => w[4] === c1)).slice(0, 2), b = pick(pool.filter(w => w[4] === c2));
  return Object.assign({ f: "odd", p: "q.odd", key: "o" + b[0] + a[0][0] }, mkOpts(b[0], a.map(x => x[0])));
};
F.opp = (T3, hard) => {
  const L = OPP.filter(o => o[2] <= T3), o = pick(L), flip = RNG() < .5, q = flip ? o[1] : o[0], a = flip ? o[0] : o[1], all = [...new Set(L.flat().filter(x => typeof x === "string"))];
  const d = shuffle(all.filter(x => x !== a && x !== q)).slice(0, 2); return Object.assign({ f: "opp", p: "q.opp", big: q, key: "p" + q + a }, mkOpts(a, d));
};
F.plural = (T3) => {
  const L = PLU.filter(o => o[2] <= T3), o = pick(L), s = o[0], a = o[1], icon = (W.find(w => w[0] === s) || [])[2];
  const cand = [s + "s", s + "es", /y$/.test(s) ? s.slice(0, -1) + "ies" : s + "en", /fe?$/.test(s) ? s.replace(/fe?$/, "ves") : s + "ed", s].filter((x, i, A) => x !== a && A.indexOf(x) === i);
  return Object.assign({ f: "plural", p: "q.plural", pic: icon ? { icon, n: 2 } : null, big: "1 " + s + " → 2 ___", key: "u" + s }, mkOpts(a, shuffle(cand).slice(0, 2)));
};
F.past = (T3) => {
  const L = PAST.filter(o => o[2] <= T3), o = pick(L), b = o[0], a = o[1];
  const cand = [/e$/.test(b) ? b + "d" : b + "ed", b + "s", b + "ing", b].filter((x, i, A) => x !== a && A.indexOf(x) === i);
  return Object.assign({ f: "past", p: "q.past", big: "Yesterday I ___ (" + b + ")", key: "t" + b }, mkOpts(a, shuffle(cand).slice(0, 2)));
};
F.sent = (T3, hard, idx) => {
  const L = SENT.filter(s => s[5] <= T3), s = pickW(L.map(x => [x[0], x[4], "", x[5], "s", x]), T3)[5], r = mkOpts(s[1], [s[2], s[3]]);
  return Object.assign({ f: "sent", p: "q.sent", big: s[0], vi: idx < 5 ? s[4] : "", key: "c" + s[0] }, r);
};
/* dạng theo loại chơi (0 hình, 1 chữ cái, 2 nghĩa, 3 câu) + trộn dạng khác khi level cao */
const MIX = [[["pic", 1]], [["letter", 1.3], ["scramble", 1]], [["ve", 1.4], ["ev", 1], ["odd", .6], ["opp", .7]], [["sent", 2.2], ["plural", .6], ["past", .6]]];
const ALLF = ["pic", "letter", "scramble", "ve", "ev", "odd", "opp", "sent", "plural", "past"];
function chooseForm(t, T3, idx) {
  if (RNG() < Math.min(.5, .1 + idx * .05)) return pick(ALLF.filter(f => !(T3 < 2 && (f === "scramble" || f === "past"))));
  const L = MIX[t].filter(x => !(T3 < 2 && (x[0] === "scramble" || x[0] === "past" || x[0] === "ev"))), sum = L.reduce((s, x) => s + x[1], 0); let r = RNG() * sum;
  for (const x of L) { r -= x[1]; if (r <= 0) return x[0]; } return L[0][0];
}
function buildQuestions(t, idx, n, avoid) {     /* sinh TRƯỚC toàn bộ câu; avoid = tập khoá cần tránh (bộ nhớ) */
  const T3 = tierOf(idx), hard = idx >= 3, list = [], seen = new Set();
  for (let i = 0; i < n; i++) {
    let q, g = 0;
    do { q = F[chooseForm(t, T3, idx)](T3, hard, idx); g++; } while ((seen.has(q.key) || (avoid && avoid.has(q.key) && g < 7)) && g < 14);
    seen.add(q.key); list.push(q);
  }
  return list;
}
