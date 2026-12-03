"use strict";
/* Đấu Toán Đánh Quái — bảng 10 level HỮU HẠN (LEVELS) + dựng danh sách câu hỏi cho 1 ván (dạng đề ở 22-forms.js, hình SVG ở 23-draw.js).
   Level 0-2 = chip cấp 1-3 ở màn chọn; level 3-9 = "up" 1-7 của cấp 3 (mở dần qua thanh level cuối ván). Level 10 (idx 9) là BẤT KHẢ với người thường: 0,7 giây/câu, 1 tim. */
const LEVELS = [   /* m quái, h máu mỗi quái (đòn), time giây/câu (0 = không giới hạn), hp tim của sóc */
  { m: 3, h: 3, time: 0, hp: 5 }, { m: 3, h: 3, time: 12, hp: 5 }, { m: 4, h: 3, time: 10, hp: 5 }, { m: 4, h: 3, time: 8, hp: 4 }, { m: 4, h: 4, time: 7, hp: 4 },
  { m: 5, h: 4, time: 6, hp: 4 }, { m: 5, h: 4, time: 5, hp: 3 }, { m: 5, h: 4, time: 4, hp: 3 }, { m: 5, h: 4, time: 3, hp: 3 }, { m: 5, h: 4, time: 0.7, hp: 1 }
];
const levelIdx = (lv, up) => lv < 3 ? lv - 1 : Math.min(9, 2 + (up | 0));
const sig = q => q.q.vi + "|" + q.a;
function distract(p, t) {                /* 2 đáp án nhiễu: sai thường gặp của dạng đề (p.d) rồi các số gần đáp án đúng */
  const ans = p.a, set = new Set(), num = typeof ans === "number";
  if (p.opts) return p.opts.filter(x => x !== ans);
  for (const x of shuffle((p.d || []).filter(x => x !== ans && (!num || x >= 0)))) { if (set.size >= 2) break; set.add(x); }
  if (num) {
    const near = [ans + 1, ans - 1, ans + 2, ans - 2]; if (t >= 2) near.push(ans + 10, ans - 10);
    for (const x of shuffle(near)) { if (set.size >= 2) break; if (x >= 0 && x !== ans) set.add(x); }
    let k = 3; while (set.size < 2) { const x = ans + k++; if (x !== ans) set.add(x); }
  }
  return [...set];
}
function buildQuestions(t, idx, n, avoid) {   /* sinh TRƯỚC toàn bộ câu theo hạt giống; avoid = tập chữ ký câu ván trước (chỉ khi chơi tự do) */
  const list = [], seen = new Set(avoid || []); let tries = 0;
  while (list.length < n) {
    const p = genForm(t, idx / 9, idx); const sg = sig(p), bad = seen.has(sg) || (list.length && sig(list[list.length - 1]) === sg);
    if (bad && tries++ < 60) continue;
    seen.add(sg); const opts = shuffle([p.a].concat(distract(p, t)));
    list.push({ q: p.q, svg: p.svg || "", a: p.a, opts, ci: opts.indexOf(p.a) });
  }
  return list;
}
