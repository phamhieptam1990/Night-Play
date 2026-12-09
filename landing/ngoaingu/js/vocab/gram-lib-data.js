/* Bộ tra ngữ pháp EN (A1–C2): tải dữ liệu theo cấp, tìm kiếm không dấu, lưu tiến độ bài kiểm trong localStorage "ng-grammar-progress".
   Dữ liệu sinh bởi scripts/ngoaingu/build-grammar-lib.js → data/grammar/en/. Điểm: {id,l,n:[en,vi],f,u:[vi,en],ex,m:[vi,en],e,v,h}. */
const D = "/ngoaingu/data/grammar/en/",
  KEY = "ng-grammar-progress";
export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const MODES = ["e", "v", "h"]; /* Dễ / Vừa / Khó */
const cache = {};
const get = (f) => cache[f] || (cache[f] = fetch(D + f).then((r) => (r.ok ? r.json() : Promise.reject(r.status))));
export const loadIndex = () => get("index.json");
export const loadPoint = async (id, l) => (await get(l.toLowerCase() + ".json")).find((p) => p.id === id);
/* bỏ dấu + chữ thường để tìm "hien tai" ra "hiện tại" */
export const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
export function search(items, q, lvl) {
  const k = fold(q).trim().split(/\s+/).filter(Boolean);
  return items.filter((i) => {
    if (lvl && lvl !== "all" && i.l !== lvl) return false;
    const hay = fold([i.n[0], i.n[1], i.f, i.k, i.id.replace(/-/g, " ")].join(" "));
    return k.every((w) => hay.indexOf(w) >= 0);
  });
}
/* tiến độ: { id: { e: {a,b}, v: {a,b}, h: {a,b} } } (a = số câu đúng cao nhất, b = tổng câu) */
export function progress() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "{}");
    return p && typeof p === "object" ? p : {};
  } catch (e) {
    return {};
  }
}
export function saveScore(id, mode, a, b) {
  const p = progress(),
    cur = (p[id] = p[id] || {}),
    old = cur[mode];
  if (!old || a > old.a || (a === old.a && b > old.b)) cur[mode] = { a, b };
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch (e) {}
  return cur[mode];
}
export const doneModes = (p, id) => MODES.filter((m) => p[id] && p[id][m]);
