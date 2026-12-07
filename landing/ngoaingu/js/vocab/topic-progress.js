/* Tiến độ theo chủ đề từ vựng: số từ đã lưu vào Sổ từ / tổng, số từ đã nhớ lâu (khoảng ôn ≥ 7 ngày); bộ 10 từ ôn nhanh (từ đến hạn trước, rồi từ đã lưu, rồi từ mới). Không DOM. */
import * as NB from "./notebook.js";
import * as Dict from "./dict.js";
const idOf = (e) => e.lang + "|" + e.w;
export function topicProgress(tp) {
  const rec = {};
  NB.list().forEach((x) => (rec[x.id] = x));
  let saved = 0,
    mastered = 0;
  tp.concepts.forEach((c) => {
    const e = Dict.entryOf(c, "en"),
      r = e && rec[idOf(e)];
    if (r) {
      saved++;
      if ((r.ivl || 0) >= 7) mastered++;
    }
  });
  return { saved, mastered, total: tp.concepts.length };
}
export function quickDeck(words, n = 10) {
  const rec = {},
    now = Date.now();
  NB.list().forEach((x) => (rec[x.id] = x));
  const rank = (e) => {
    const r = rec[idOf(e)];
    return r ? ((r.due || 0) <= now ? 0 : 1) : 2;
  };
  return words
    .map((e) => ({ e, k: rank(e) + Math.random() * 0.9 }))
    .sort((a, b) => a.k - b.k)
    .slice(0, n)
    .map((x) => x.e);
}
