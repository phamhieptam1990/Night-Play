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
