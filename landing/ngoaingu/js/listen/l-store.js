/* Tiến độ luyện nghe/đọc: localStorage "ng-practice-v1" = { <id bài>: { score (0-100), at (ms), dict? (0-100) } }. Dùng chung với trang Luyện đọc. */
const KEY = "ng-practice-v1";
export function all() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
}
export const get = (id) => all()[id] || null;
export function put(id, patch) {
  const o = all(), cur = o[id] || {};
  o[id] = { ...cur, ...patch, at: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  return o[id];
}
