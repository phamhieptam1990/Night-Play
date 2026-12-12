/* Nối bài "giáo viên AI" với hoc-cung-ai/?lesson=<id>: nhớ lúc rời trang, khi quay lại đọc ng-course-v1 (hoc-cung-ai tự ghi điểm) và cộng XP lần đầu. */
import * as Store from "./store.js";
import * as Progress from "../learn/progress.js";
const KEY = "ng-course-ai-open";
export function rememberOpen(id) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ id, t: Date.now(), had: !!Store.lessonOf(id) }));
  } catch (e) {}
}
/* id: chỉ bài này; bỏ trống = bài vừa mở. Trả điểm nếu hoc-cung-ai đã ghi điểm MỚI sau lúc mở, ngược lại null. Mỗi lần mở chỉ tính một lần. */
export function settle(id) {
  let r = null;
  try {
    r = JSON.parse(sessionStorage.getItem(KEY) || "null");
  } catch (e) {}
  if (!r || (id && r.id !== id)) return null;
  const p = Store.lessonOf(r.id);
  if (!p || !(p.at >= r.t)) return null;
  try {
    sessionStorage.removeItem(KEY);
  } catch (e) {}
  if (!r.had) Progress.addCourseXp(10 + (p.score >= 90 ? 5 : 0));
  return { id: r.id, score: p.score };
}
