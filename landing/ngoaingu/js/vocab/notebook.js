/* "Sổ từ của tôi" trong localStorage. Lịch ôn SRS (1-3-7-14-30 ngày) ở srs.js; trường box cũ vẫn được giữ. */
import { review } from "./srs.js";
import { listDue } from "../retention/due.js";
const K = "ng-notebook",
  M = "ng-missing";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(K) || "[]");
  } catch (e) {
    return [];
  }
};
const save = (a) => {
  try {
    localStorage.setItem(K, JSON.stringify(a));
  } catch (e) {}
};
/* bia mộ: {id, t} khi xoá từ, để đồng bộ không làm từ đã xoá hiện lại; tự dọn sau 60 ngày */
const D = "ng-notebook-del",
  TTL = 60 * 86400000;
const loadDel = () => {
  try {
    const a = JSON.parse(localStorage.getItem(D) || "[]");
    return Array.isArray(a) ? a.filter((x) => x && x.id && Date.now() - x.t < TTL) : [];
  } catch (e) {
    return [];
  }
};
const saveDel = (a) => {
  try {
    localStorage.setItem(D, JSON.stringify(a));
  } catch (e) {}
};
const id = (e) => e.lang + "|" + e.w;
export const list = () => load();
export const has = (e) => load().some((x) => x.id === id(e));
export function toggle(e) {
  const a = load(),
    i = a.findIndex((x) => x.id === id(e));
  if (i >= 0) {
    a.splice(i, 1);
    save(a);
    saveDel(loadDel().filter((x) => x.id !== id(e)).concat({ id: id(e), t: Date.now() }));
    return false;
  }
  a.push({
    id: id(e),
    lang: e.lang,
    w: e.w,
    r: e.r || "",
    pos: e.pos || "",
    gloss: e.gloss || "",
    vi: e.vi || "",
    ex: e.ex || "",
    tr: e.tr || null,
    topic: e.topic || "",
    box: 0,
    ivl: 0,
    due: Date.now(),
    t: Date.now(),
  });
  save(a);
  saveDel(loadDel().filter((x) => x.id !== id(e)));
  return true;
}
export const due = (lang) => listDue(lang);
export function grade(e, ok, relearn) {
  const a = load(),
    x = a.find((y) => y.id === id(e));
  if (x) {
    review(x, ok, relearn);
    save(a);
  }
}
export function reportMissing(q) {
  try {
    const a = JSON.parse(localStorage.getItem(M) || "[]");
    if (a.indexOf(q) < 0) a.push(q);
    localStorage.setItem(M, JSON.stringify(a.slice(-100)));
  } catch (e) {}
}
/* --- bộ thẻ tự tạo (deck-store.js): thêm thẻ thô / xoá theo id (ghi bia mộ) / sửa tại chỗ. Bản ghi tự tạo có thêm: deck, note, from, exl. --- */
export const get = (id) => load().find((x) => x.id === id) || null;
export const bytes = () => {
  try {
    return (localStorage.getItem(K) || "").length;
  } catch (e) {
    return 0;
  }
};
export function addRaw(items) {
  const a = load(),
    have = new Set(a.map((x) => x.id));
  let n = 0;
  items.forEach((e) => have.has(e.id) || (have.add(e.id), a.push(e), n++));
  if (n) {
    save(a);
    const ids = new Set(items.map((e) => e.id));
    saveDel(loadDel().filter((x) => !ids.has(x.id)));
  }
  return n;
}
export function removeIds(ids) {
  const s = new Set(ids),
    a = load(),
    keep = a.filter((x) => !s.has(x.id)),
    gone = a.filter((x) => s.has(x.id)).map((x) => x.id);
  if (!gone.length) return 0;
  save(keep);
  saveDel(loadDel().filter((x) => !s.has(x.id)).concat(gone.map((i) => ({ id: i, t: Date.now() }))));
  return gone.length;
}
export function patch(id, fn) {
  const a = load(),
    x = a.find((y) => y.id === id);
  if (!x) return false;
  fn(x);
  x.last = Math.max(x.last || 0, Date.now()); // mốc mới để đồng bộ giữ bản sửa
  save(a);
  return true;
}
export const markDeleted = (id) => saveDel(loadDel().filter((x) => x.id !== id).concat({ id, t: Date.now() }));
