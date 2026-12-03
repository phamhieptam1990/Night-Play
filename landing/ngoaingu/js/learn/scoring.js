/* score(transcript, item, lang, mode) -> {fluency, grammar, pronunciation|null, tips[], best}. ĐIỂM LÀ ƯỚC LƯỢNG bằng luật so với câu mẫu,
   có thể thay bằng API AI sau: giữ nguyên chữ ký hàm. mode: "voice" | "type" (gõ chữ thì không chấm phát âm). */
import * as en from "./lang-rules/en.js";
import * as ja from "./lang-rules/ja.js";
import * as ko from "./lang-rules/ko.js";
const RULES = { en, ja, ko };
function lcs(a, b) {
  const m = a.length,
    n = b.length;
  if (!m || !n) return 0;
  let prev = new Array(n + 1).fill(0);
  for (let i = 1; i <= m; i++) {
    const cur = [0];
    for (let j = 1; j <= n; j++) cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[n];
}
function lev(a, b) {
  const m = a.length,
    n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
function bag(a, b) {
  const c = {};
  b.forEach((x) => {
    c[x] = (c[x] || 0) + 1;
  });
  let hit = 0;
  a.forEach((x) => {
    if (c[x] > 0) {
      c[x]--;
      hit++;
    }
  });
  return hit;
}
function against(R, lang, said, target) {
  const A = R.tokens(said),
    B = R.tokens(target);
  if (!B.length) return null;
  const cover = bag(B, A) / B.length,
    order = lcs(A, B) / Math.max(B.length, A.length * 0.8, 1);
  const edit = 1 - lev(A, B) / Math.max(A.length, B.length, 1);
  const fine = lang === "ko" ? 1 - lev(ko.jamo(said), ko.jamo(target)) / Math.max(ko.jamo(said).length, ko.jamo(target).length, 1) : edit;
  const missing = B.filter((x, i) => A.indexOf(x) < 0 && B.indexOf(x) === i);
  return { cover, order, edit, fine, missing, A, B };
}
const pct = (x) => Math.max(0, Math.min(100, Math.round(x * 100)));
export function accepted(item) {
  return [item.a, item.r].concat(item.alt || []).filter(Boolean);
}
export function score(transcript, item, lang, mode) {
  const R = RULES[lang] || en,
    said = String(transcript || "").trim();
  let best = null;
  accepted(item).forEach((t) => {
    const r = against(R, lang, said, t);
    if (r && (!best || r.fine + r.order > best.fine + best.order)) {
      best = r;
      best.text = t;
    }
  });
  if (!said || !best) return { fluency: 0, grammar: 0, pronunciation: mode === "voice" ? 0 : null, tips: [{ code: "empty" }], best: null };
  const lenOk = Math.min(1, best.A.length / Math.max(best.B.length * 0.7, 1));
  const fluency = pct(best.cover * 0.7 + lenOk * 0.3),
    grammar = pct(best.order * 0.6 + best.edit * 0.4);
  const pronunciation = mode === "voice" ? pct(best.fine) : null;
  const tips = [];
  if (best.edit >= 0.97) tips.push({ code: "perfect" });
  else {
    if (best.missing.length) tips.push({ code: "missing", w: best.missing.slice(0, 4).join(R.unit === "word" ? ", " : " ") });
    if (lenOk < 0.7) tips.push({ code: "short" });
    else if (best.cover > 0.8 && best.order < 0.75) tips.push({ code: "order" });
    if (!tips.length) tips.push({ code: "close" });
  }
  return {
    fluency,
    grammar,
    pronunciation,
    tips,
    target: best.text,
    best: Math.round((fluency + grammar + (pronunciation == null ? (fluency + grammar) / 2 : pronunciation)) / 3),
  };
}
