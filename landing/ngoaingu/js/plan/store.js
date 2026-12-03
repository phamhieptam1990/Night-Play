/* Tiến độ lộ trình 7/30 ngày trong localStorage "ng-plan": {last:{plan,day}, en:{seven:{n:{st:{s,b,f,r,k},crit:[bool],done}}, thirty:{...}}} */
import * as Progress from "../learn/progress.js";
const KEY = "ng-plan";
const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch (e) {
    return {};
  }
};
const save = (d) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
};
export function getDay(lang, plan, n) {
  const d = load();
  return ((d[lang] || {})[plan] || {})[n] || { st: {}, crit: [], done: false };
}
export function patchDay(lang, plan, n, fn) {
  const d = load();
  d[lang] = d[lang] || {};
  d[lang][plan] = d[lang][plan] || {};
  const cur = d[lang][plan][n] || { st: {}, crit: [], done: false };
  fn(cur);
  d[lang][plan][n] = cur;
  save(d);
  return cur;
}
export const doneCount = (lang, plan) => Object.values(load()[lang]?.[plan] || {}).filter((x) => x.done).length;
export const stepsDone = (day) => ["s", "b", "f", "r", "k"].filter((k) => day.st[k]).length;
export function getLast() {
  return load().last || { plan: "seven", day: 1 };
}
export function setLast(plan, day) {
  const d = load();
  d.last = { plan, day };
  save(d);
}
/* +XP khi hoàn thành ngày lần đầu (dùng chung XP và chuỗi ngày với khu luyện tập) */
export const bonus = (n) => Progress.addXp(n);
