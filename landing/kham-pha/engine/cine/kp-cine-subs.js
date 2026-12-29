// Phụ đề: tách câu (giống scripts/shared/giong_text.py), chia câu dài thành nhịp ≤2 dòng mỗi ngôn ngữ, xếp lên mốc thời gian thật của từng câu.
import { CPS } from '../js/kp-subs.js';

const ABBR = /(?:^|\s)(?:[A-ZĐ]|Mr|Mrs|Ms|Dr|St|Mt|Capt|No)\.$/;   // "J. Bruce": không phải hết câu
export function sentences(text) {
  const out = [];
  for (const s of String(text).trim().split(/(?<=[.!?…])\s+/)) {
    const head = s.replace(/^["'“‘]+/, '').charAt(0), starts = /[\p{Lu}\p{Nd}]/u.test(head);
    if (out.length && (ABBR.test(out[out.length - 1]) || !starts)) out[out.length - 1] += ' ' + s;
    else if (s) out.push(s);
  }
  return out;
}
// số ký tự tối đa 2 dòng ở 375 px theo cỡ chữ 1–4 (dòng dịch nhỏ hơn nên được dài hơn); màn rộng nhân thêm
const MAIN = [76, 76, 66, 52, 42], SECOND = [88, 88, 76, 60, 48];

// cắt câu thành n đoạn đều nhau, ưu tiên cắt sau dấu chấm rồi dấu phẩy; không để câu mới ló một hai chữ ở cuối đoạn
const STOP = /[.!?…]["'”’)]*$/;
function split(s, n) {
  if (n < 2) return [s];
  const words = s.split(/\s+/), out = []; let i = 0, rest = s.length;
  for (let k = n; k > 1 && i < words.length - 1; k--) {
    let len = -1, best = i + 1, low = Infinity;
    for (let j = i; j <= words.length - k; j++) {
      len += words[j].length + 1;
      const score = Math.abs(len - rest / k) - (STOP.test(words[j]) ? 24 : /[,;:]$/.test(words[j]) ? 14 : 0);
      if (score < low) { low = score; best = j + 1; }
    }
    for (const back of [1, 2]) if (best - back > i && STOP.test(words[best - back - 1])) { best -= back; break; }
    const part = words.slice(i, best).join(' '); out.push(part); rest -= part.length + 1; i = best;
  }
  out.push(words.slice(i).join(' '));
  return out;
}
// Mốc ước lượng khi không có manifest (dữ kiện của loài không có lời kể)
const estimate = (lines) => { let t = 0; return { m: lines.map((s) => { const d = Math.max(1.6, s.length / CPS), m = [t, t + d]; t += d + 0.4; return m; }) }; };

// → [{ at (giây bắt đầu), text, trans }]; timing = { m: [[đầu, cuối] mỗi câu], p: [[khoảng lặng trong câu]] } hoặc null
export function cues(main, other, timing, fs, wide) {
  const limA = MAIN[fs] * wide, limB = SECOND[fs] * wide, out = [];
  const tm = timing && timing.m.length === main.length ? timing : estimate(main);
  main.forEach((a, i) => {
    // số câu lệch: ghép theo tỉ lệ vị trí
    const j = main.length === other.length ? i : Math.round((i * (other.length - 1)) / Math.max(1, main.length - 1));
    const b = other[j] || '', [from, to] = tm.m[i];
    let n = Math.max(1, Math.ceil(a.length / limA), Math.ceil(b.length / limB)), x, y;
    for (;; n++) { x = split(a, n); y = b ? split(b, n) : []; if (n > 6 || (x.every((p) => p.length <= limA) && y.every((p) => p.length <= limB))) break; }
    let done = 0, last = from;
    x.forEach((text, k) => {
      let at = from + (to - from) * (done / a.length);
      if (k) {   // nhịp sau trong cùng câu: bám khoảng lặng ở dấu phẩy gần nhất nếu có
        const near = (tm.p?.[i] || []).filter((p) => p > last + 0.5 && Math.abs(p - at) < 0.9).sort((u, v) => Math.abs(u - at) - Math.abs(v - at))[0];
        if (near != null) at = near;
      }
      last = at; done += text.length + 1;
      out.push({ at, text, trans: y[k] || '' });
    });
  });
  return out;
}
