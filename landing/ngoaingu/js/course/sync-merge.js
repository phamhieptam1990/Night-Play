/* Gộp tiến độ khoá học (thuần, không DOM): bài {done,score,at}, kiểm tra chương {test,at}. Quy tắc = máy chủ: điểm cao nhất thắng, at lớn nhất. */
const val = (e) => (e && typeof e === "object" ? (e.done ? +e.score || 0 : e.test != null ? +e.test || 0 : -1) : -1);
const valid = (e) => val(e) >= 0;
const one = (a, b) => {
  if (!valid(a)) return valid(b) ? b : null;
  if (!valid(b)) return a;
  const lesson = !!(a.done || b.done),
    best = Math.max(val(a), val(b)),
    at = Math.max(+a.at || 0, +b.at || 0);
  return lesson ? { done: 1, score: best, at } : { test: best, at };
};
/* local/server: {id: entry}. Trả {merged (cả hai), toPush (mục máy chủ thiếu hoặc thấp điểm hơn), changed (merged khác local)} */
export function mergeProgress(local, server) {
  const L = local && typeof local === "object" ? local : {},
    S = server && typeof server === "object" ? server : {},
    merged = {},
    toPush = {};
  let changed = false;
  for (const id of new Set([...Object.keys(L), ...Object.keys(S)])) {
    const m = one(L[id], S[id]);
    if (!m) continue;
    merged[id] = m;
    if (val(m) !== val(L[id]) || !!m.done !== !!(L[id] && L[id].done)) changed = true;
    if (valid(L[id]) && (val(L[id]) > val(S[id]) || !valid(S[id]))) toPush[id] = L[id];
  }
  return { merged, toPush, changed };
}
