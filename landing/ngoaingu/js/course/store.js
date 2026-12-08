/* Tiến độ khoá học trong localStorage "ng-course-v1": {<lessonId>:{done:1,score,at}, <unitId>:{test:score,at}}. Điểm 0..100. */
import * as Progress from "../learn/progress.js";
import { pushSoon } from "./sync.js";
const KEY = "ng-course-v1";
const read = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d && typeof d === "object") return d;
  } catch (e) {}
  return {};
};
const write = (d) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch (e) {}
  pushSoon();
};
export const lessonOf = (id) => read()[id] || null;
export const testOf = (unitId) => {
  const u = read()[unitId];
  return u && typeof u.test === "number" ? u.test : null;
};
/* ghi bài xong; trả {first, gain}: XP chỉ lần đầu xong (10) + thưởng điểm cao (5) */
export function markLesson(id, score) {
  const d = read(),
    old = d[id],
    s = Math.max(0, Math.min(100, Math.round(score)));
  d[id] = { done: 1, score: Math.max(s, (old && old.score) || 0), at: Date.now() };
  write(d);
  const gain = old ? 0 : 10 + (s >= 90 ? 5 : 0);
  if (gain) Progress.addCourseXp(gain);
  return { first: !old, gain };
}
export function markTest(unitId, score, pass) {
  const d = read(),
    old = d[unitId] && typeof d[unitId].test === "number" ? d[unitId].test : null,
    s = Math.round(score);
  d[unitId] = { test: Math.max(s, old == null ? 0 : old), at: Date.now() };
  write(d);
  const gain = old == null && s >= pass ? 20 : 0;   // XP chỉ khi đạt lần đầu
  if (gain) Progress.addCourseXp(gain);
  return { first: old == null, gain };
}
/* bài hiển thị cho người học: trẻ em bỏ bài kidSkip */
export const visible = (unit, kid) => unit.lessons.filter((l) => !(kid && l.kidSkip));
export const passOf = (unit) => Math.round(((unit.test && unit.test.pass) || 0.7) * 100);
export function unitInfo(unit, kid) {
  const ls = visible(unit, kid),
    done = ls.filter((l) => lessonOf(l.id)).length,
    test = testOf(unit.id),
    pass = passOf(unit),
    total = ls.length + 1,
    n = done + (test != null && test >= pass ? 1 : 0);
  return { done, total: ls.length, test, passed: test != null && test >= pass, pct: Math.round((n / total) * 100), all: done === ls.length };
}
/* chương n+1 mở khi bài kiểm tra chương n đạt; chương đầu luôn mở; khoá luyện thi (course.prep) mở hết */
export const unlocked = (course, i, kid) => i === 0 || !!course.prep || unitInfo(course.units[i - 1], kid).passed;
/* việc kế tiếp: bài chưa xong đầu tiên của chương mở, rồi kiểm tra chương; hết thì null */
export function next(course, kid) {
  for (let i = 0; i < course.units.length; i++) {
    if (!unlocked(course, i, kid)) return null;
    const u = course.units[i],
      l = visible(u, kid).find((x) => !lessonOf(x.id));
    if (l) return { unit: u, lesson: l };
    if (!unitInfo(u, kid).passed) return { unit: u, test: true };
  }
  return null;
}
export const levelPct = (course, kid) => {
  const a = course.units.map((u) => unitInfo(u, kid).pct);
  return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : 0;
};
